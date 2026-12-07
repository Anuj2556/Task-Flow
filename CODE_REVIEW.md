# TaskFlow — Code Review

**Reviewed commit:** `d37315b` (`main`)
**Review date:** 2026-12-07
**Scope:** `backend/src/**`, `frontend/src/**`, build/lint/audit health, README accuracy.
**Method:** static review + local verification (`npm ci`, `npm run build`, `npm run lint`, `npm audit`, focused Node reproductions). No database credentials were available, so no live end-to-end run was performed.

---

## Summary

The architecture is sound: HTTP handling is separated from business rules and SQL, every task query is scoped by `user_id`, and all SQL is parameterized. The main risks are **operational/security hardening** and **one data-correctness bug around due dates**, not the layering.

| Area | Result |
| :--- | :--- |
| Production build | ✅ passes (`vite build`, 1.25 s) |
| ESLint (`npm run lint`) | ❌ **5 errors**, 1 warning |
| Dependency audit (prod) | ❌ **1 high, 3 moderate** |
| Server-side input validation | ❌ missing |
| Auth hardening (rate limit, headers, CORS) | ❌ missing |
| Automated tests / CI | ❌ none |
| SQL injection / IDOR | ✅ parameterized queries + per-user scoping |

### Findings at a glance

| # | Severity | Finding |
| :- | :--- | :--- |
| 1 | **High** | Missing `JWT_EXPIRES_IN` in the documented `.env` makes every register/login return 500 |
| 2 | **High** | `DATE` due dates are serialized as UTC and render **one day early** for positive UTC offsets (e.g. IST) |
| 3 | **High** | No server-side input validation → 500s, DB truncation errors, and over-permissive auth input |
| 4 | **High** | `body-parser` DoS advisory (transitive via Express); `qs` and `nodemon`/`minimatch` advisories |
| 5 | **High** | No rate limiting on `/auth/login` / `/auth/register` (brute force) |
| 6 | **Medium** | `cors()` allows any origin; no `helmet`; JWT in `localStorage` with no CSP |
| 7 | **Medium** | `handleMoveStatus` declared twice (ESLint `no-redeclare`); second copy silently wins |
| 8 | **Medium** | Status filter is applied server-side, so dashboard metrics and tab counts are computed from a subset |
| 9 | **Medium** | "Today"/overdue uses UTC instead of the user's local date |
| 10 | **Medium** | Central error handler turns malformed JSON (400) and payload-too-large (413) into 500 |
| 11 | **Medium** | Register race condition returns 500 instead of 409 on duplicate email |
| 12 | **Medium** | No schema file/migrations; README-only SQL; DB failure does not stop the server |
| 13 | **Medium** | No pagination on `GET /api/tasks`; client loads the full dataset |
| 14 | **Medium** | Legacy plaintext-password login path remains enabled |
| 15 | **Medium** | Silent task-load failures show a misleading empty workspace |
| 16 | **Low** | No focus styles on buttons (`outline: none`); modal has no `role="dialog"`, focus trap, or Escape handling |
| 17 | **Low** | Favicon points to a missing `/vite.svg` |
| 18 | **Low** | README has stale paths, wrong response shape, wrong font, and references a file that does not exist |
| 19 | **Low** | `package.json` hygiene (`main`, `description`, `nodemon` as a prod dependency, no `start`/`engines`) |
| 20 | **Low** | No backend lint/format config; duplicate CSS resets/tokens; 1,038-line `App.jsx` |
| 21 | **Low** | No health endpoint, graceful shutdown, or request logging |

---

## High severity

### 1. A missing `JWT_EXPIRES_IN` breaks all authentication

**Where:** `backend/src/utils/jwt.js:3-9`, `README.md:213-221`

`generateToken` always passes `expiresIn: JWT_EXPIRES_IN`. If the variable is unset, `jsonwebtoken` does **not** default to a non-expiring token — it throws:

```text
Error: "expiresIn" should be a number of seconds or string representing a timespan
```

The README's `.env` example only lists `PORT`, `DB_*`, and `JWT_SECRET`, so following the setup guide exactly produces:

- `POST /api/v1/auth/register` → `500 Internal server error`
- `POST /api/v1/auth/login` → `500 Internal server error`

**Fix:** give a sane default and validate env at boot:

```js
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
```

Also add `JWT_EXPIRES_IN=7d` to the README and an `.env.example`, and fail fast if `JWT_SECRET` is missing (currently `jwt.sign` throws `secretOrPrivateKey must have a value`, also surfacing as a 500).

### 2. Due dates render one day early in positive UTC offsets

**Where:** `backend/src/Config/db.js:3-11`, `backend/src/Repository/task.repository.js:13-18`, `frontend/src/App.jsx:130, 179, 197, 236-240, 656, 756-757, 802`

The `tasks.due_date` column is `DATE`, but `mysql2` inflates `DATE` into a JavaScript `Date` at **local** midnight (verified in `node_modules/mysql2/lib/packets/packet.js:731-747`). Express then serializes it with `toJSON()`, which converts to UTC. For any positive UTC offset the calendar day moves backwards.

Reproduction (server timezone `Asia/Kolkata`):

```text
local DATE object: Wed Jan 01 2025 00:00:00 GMT+0530 (India Standard Time)
JSON sent by Express: {"due_date":"2024-12-31T18:30:00.000Z"}
frontend due_date.split('T')[0]: 2024-12-31
```

The frontend consistently derives the date with `split('T')[0]`, so the UI shows and re-saves the previous day. Author timezone is IST, so this is very likely visible today.

**Fix (pick one):**

- Set `dateStrings: true` on the pool (or `dateStrings: ['DATE']`) so `due_date` is returned as `YYYY-MM-DD`; **recommended**.
- Or select `DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date`.
- Also normalize `due_date` to `YYYY-MM-DD` before returning it from the service layer.

### 3. No server-side input validation

**Where:** `backend/src/Controller/auth.controller.js:7-14, 40-47`, `backend/src/Services/task.service.js:16-32, 84-104`

Only presence checks exist. Consequences:

- Non-string `title`/`description`/`category` reach `.trim()` → `TypeError` → 500.
- `title` > 255 chars and `category` > 50 chars hit MySQL `ER_DATA_TOO_LONG` → 500.
- `email` is never format-checked; `password` has no minimum length (and bcrypt silently truncates at 72 bytes).
- `dueDate` accepts ambiguous strings such as `01/02/2025`.

**Fix:** add Zod/Joi schemas at the route boundary (or a `validator` module per feature), enforce `title: 1..255`, `category: ≤50`, `email` format, `password: ≥8`, and string types. Map validation errors to `400` with field details. Add `description` length limits too.

### 4. Vulnerable production dependencies

`npm audit --omit=dev`:

| Package | Severity | Advisory |
| :--- | :--- | :--- |
| `body-parser@2.3.0` (via `express@5.2.1`) | **high** | [GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828) — DoS via trailing bytes after a compressed body |
| `qs@6.16.0` | moderate | [GHSA-6pq8-jhm2-2vcw](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) — uncaught `TypeError` in `qs.stringify` |
| `minimatch` (via `nodemon`) | moderate | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |

`nodemon` is listed under `dependencies`, so its dev-only toolchain is installed in production and counted by `--omit=dev`.

**Fix:**

1. `npm audit fix` to pull patched `express`/`body-parser`/`qs`.
2. Move `nodemon` to `devDependencies`.
3. Add `npm audit --omit=dev` to CI to prevent regressions.

### 5. No rate limiting on authentication

**Where:** `backend/src/app.js:8-16`

`/api/auth/login` and `/api/auth/register` accept unlimited requests. Passwords are bcrypt-protected, but online guessing and account-enumeration via timing/409 remain practical.

**Fix:** `express-rate-limit` — e.g. 5 login attempts per 15 min per IP+email, 20 registrations per hour per IP. Consider `bcrypt` timing equalization for unknown users.

---

## Medium severity

### 6. Permissive CORS, missing security headers, token stored in `localStorage`

**Where:** `backend/src/app.js:11`, `frontend/src/App.jsx:10, 82-89`

- `app.use(cors())` reflects every origin.
- No `helmet`, so no CSP, `X-Content-Type-Options`, `Referrer-Policy`, HSTS, etc.; `X-Powered-By: Express` is still sent.
- Bearer token is persisted in `localStorage`, which any XSS can read. With no CSP, an injected script exfiltrates the session.

**Fix:** restrict CORS to `CLIENT_URL`, add `helmet()` (+ CSP that allows the Google Fonts origin), disable `x-powered-by`, and consider `HttpOnly` cookies or short-lived access tokens with refresh for the token strategy.

### 7. `handleMoveStatus` is defined twice

**Where:** `frontend/src/App.jsx:171-185` and `288-300` (`npm run lint` → `no-redeclare`)

The second declaration wins. It omits `priority` and `category`; this happens to work only because the backend treats `undefined` as "keep existing". It is dead code and a future footgun.

**Fix:** delete the first copy, keep one function that sends the full payload (or rely on partial update semantics consistently).

### 8. Status filtering changes the metric denominator

**Where:** `frontend/src/App.jsx:50-55, 232-244`; `frontend/src/api.js:58-69`

Selecting a status tab refetches with `?status=...`, so `tasks` contains only that subset. Every dashboard metric is then recomputed from the subset:

- Selecting **Done** makes `openCount = 0` and the gauge `100%`.
- Selecting **Pending** shows `Done (0)`.
- Board column badges also disagree with visible cards when search/priority/category filters are active (badges use global counts, columns use `filteredTasks`).

**Fix:** fetch the full set once and filter client-side (as priority/category already are), or add a separate `/tasks/stats` endpoint. If server filtering is intentional for scale, fetch metrics independently.

### 9. "Today"/overdue uses UTC, not the user's date

**Where:** `frontend/src/App.jsx:228-230, 236-240, 755-757`

```js
const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
```

For IST, between 00:00 and 05:30 local the UTC date is still yesterday, so today's tasks are not counted and overdue checks shift. Negative offsets break in the evening. Combined with finding 2, date logic is off in both layers.

**Fix:** compute the local calendar date (`new Date().toLocaleDateString('en-CA')`, or build from `getFullYear/getMonth/getDate`) and keep all comparisons on `YYYY-MM-DD` strings.

### 10. Error handler overrides legitimate 4xx statuses

**Where:** `backend/src/app.js:25-29`

```js
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);
  res.status(500).json({ message: 'An unexpected internal error occurred' });
});
```

Express's JSON parser raises errors with `err.status = 400` (malformed JSON) or `413` (too large), and `express.json()` body-parse failures all become 500. Clients cannot distinguish a bad request from a server fault.

**Fix:**

```js
const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
```

### 11. Duplicate-email race returns 500

**Where:** `backend/src/Services/auth.service.js:6-14`, `backend/src/Controller/auth.controller.js:24-31`

`findUserByEmail` followed by `createUser` is check-then-act. Two concurrent registrations can both pass the check; the unique constraint then throws `ER_DUP_ENTRY`, which the controller does not map (it only matches the literal `EMAIL ALREADY EXISTS`).

**Fix:** catch `err.code === 'ER_DUP_ENTRY'` in the service/controller and return `409`. Keep the pre-check only as a friendlier fast path.

### 12. No schema/migrations; startup does not fail fast on DB errors

**Where:** `backend/src/Config/db.js:14-22`, `README.md:131-156`

- The only schema definition is in the README; there is no `database/schema.sql` or migration tooling, so a fresh clone cannot be provisioned reproducibly.
- On connection failure the pool only logs and the HTTP server still starts, so health checks pass while all requests fail with 500.

**Fix:** commit `database/schema.sql` + optional seed script, add `.env.example`, and exit non-zero on initial connection failure (or expose a readiness endpoint that reflects DB state). A migration tool (e.g. `db-migrate`, `knex`, or plain numbered SQL files) is worth adding before schema changes grow.

### 13. No pagination on task listing

**Where:** `backend/src/Repository/task.repository.js:12-33`, `backend/src/Controller/task.controller.js:33-45`

`GET /api/tasks` returns every row for the user; the frontend then filters in memory. This is fine for a demo but degrades with history and makes the "search" feature client-only.

**Fix:** support `?page`/`?limit` (bounded, default 50), return `{ tasks, total, page, limit }`, and move `q`, `priority`, and `category` filters into SQL. Keep the existing `idx_user_status` index and add `idx_user_due_date` if due-date sorting is common.

### 14. Legacy plaintext-password path is still active

**Where:** `backend/src/Services/auth.service.js:31-54`

If a stored password does not start with `$2`, the code compares it **in plaintext** and upgrades it after a successful match. This silently accepts plaintext credentials if such a row exists (e.g. imported or created by an older build) and weakens the invariant that the column only holds bcrypt hashes.

**Fix:** remove the fallback. If legacy rows must be supported, run a one-off migration that forces a reset (e.g. random hash + password-reset email) instead of authenticating plaintext.

### 15. Task-load failures look like an empty workspace

**Where:** `frontend/src/App.jsx:57-70`

`loadTasks` only logs non-auth errors. A 500, DB outage, or network failure leaves `tasks = []`, so the UI says "Your workspace is clear!" while also showing the previous counts. Auth detection by substring (`err.message.includes('token')`) is also brittle.

**Fix:** distinguish status codes in `api.js` (attach `err.status`), surface a persistent error banner with retry, and clear auth only on `401`. Consider an `ErrorBoundary` for render failures and `AbortController` to prevent stale responses overwriting newer filter results.

---

## Low severity / polish

### 16. Accessibility gaps

- `frontend/src/index.css:35-41` sets `button { outline: none }`, and no `:focus-visible` rule replaces it → keyboard focus is invisible on every button.
- The task modal (`App.jsx:924-1011`) lacks `role="dialog"`, `aria-modal`, a focus trap, and Escape-to-close.
- Emoji icon buttons rely on `title` instead of `aria-label`.
- No `autoComplete` attributes on the auth inputs.

### 17. Missing favicon

`frontend/index.html:6` points at `/vite.svg`, but only `public/logo.svg` exists → 404 on every load. Point to `/logo.svg`.

### 18. README inaccuracies

- `README.md:107` says `Middlewares/`; actual directory is `backend/src/Middleware/`.
- `README.md:122` references `RESUME_WRITEUP.md`, which is not in the repo.
- `README.md:166` says register returns `{ message, userId }`; the code returns `{ message, token, user }`.
- `README.md:194` says the typography is `Inter`; the app loads and uses `Plus Jakarta Sans`.
- The `.env` example omits `JWT_EXPIRES_IN` (see finding 1).
- "Zero warnings" refers to the Vite build; lint currently fails (finding 7).

### 19. `package.json` hygiene

`package.json:4-7, 18-21`: `main` points to a non-existent `index.js`, `description` is empty, there is no `start`/`engines`, and `nodemon` is a runtime dependency. Add `start: "node backend/src/app.js"`, `engines.node: ">=18"`, and move `nodemon` to `devDependencies`.

### 20. Maintainability

- No ESLint/Prettier config for `backend/`; mixed semicolons, quotes, and spacing.
- `frontend/src/index.css` and `App.css` both define a reset and the same CSS custom properties; only `App.css` wins. Consolidate tokens in one place.
- `frontend/src/App.jsx` is 1,038 lines and mixes auth, dashboard, board, list, modals, and metrics. Split into `features/auth`, `features/tasks`, and shared UI components before adding features.
- `frontend/src/App.jsx:1022` uses unescaped quotes (`react/no-unescaped-entities`); `api.js:38,52` has unused `err` bindings.
- The `useEffect` at `App.jsx:51-55` violates `exhaustive-deps`; wrap `loadTasks` in `useCallback` or inline it.

### 21. Operational gaps

- No `/health` (or `/ready`) endpoint.
- No graceful shutdown (`pool.end()` on `SIGTERM`/`SIGINT`).
- No structured request logging or request IDs; only `console.*`.
- No `helmet`/HSTS in production (see finding 6).

---

## Recommended remediation order

1. **Unblock auth:** default `JWT_EXPIRES_IN` + validate `JWT_SECRET`; add `.env.example`.
2. **Fix date correctness:** `dateStrings` for `DATE` + local-date helpers on the frontend.
3. **Add validation:** route-boundary schemas for auth and tasks; map errors to 400.
4. **Harden transport:** `helmet`, restricted CORS, rate limiting, dependency upgrades, `nodemon` → dev.
5. **Make failure visible:** correct status passthrough in the error handler; surface load errors; handle `ER_DUP_ENTRY`.
6. **Reproducible setup:** commit `schema.sql`, fail fast on DB errors, add health endpoint.
7. **Cleanup:** remove duplicate `handleMoveStatus`, fix filtering/metrics, fix lint, consolidate CSS, split `App.jsx`.
8. **Prevent regressions:** add Vitest/Jest + Supertest (export the Express app from a separate `server.js`), React Testing Library, and a GitHub Actions workflow running lint + build + audit + tests.

---

## What is already good

- **Layered architecture** (controller → service → repository) with clear responsibilities.
- **No SQL injection:** every query is parameterized; dynamic clauses are limited to whitelisted values.
- **No IDOR:** every task read/update/delete is scoped by `user_id`; JWT payload is not trusted for anything but identity.
- **Input whitelists** for task status and priority, and whitelisted sort behavior.
- **Passwords hashed with bcrypt** (cost 10); secrets and `.env` are gitignored.
- **Build is clean and fast**, and the UI code is well structured for a single-file dashboard.

---

## Verification notes

Environment: Node `v24.12.0`, npm `11.21.3`.

```text
$ npm run lint
✖ 6 problems (5 errors, 1 warning)

$ npm run build
✓ built in 1.25s
dist/assets/index-*.js   170.43 kB │ gzip: 52.05 kB

$ npm audit --omit=dev
1 high, 3 moderate
```

No live server/database run was performed because the repository has no `.env` and no database credentials were provided. Findings 1, 2, and the JWT behaviour were reproduced with isolated Node scripts; the rest are static analysis backed by file/line references.
