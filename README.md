<div align="center">

# ⚡ TaskFlow

### Enterprise-Grade Full-Stack Task Management & Workflow Intelligence Platform

[![React 18](https://img.shields.io/badge/Frontend-React_18_%7C_Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_%7C_Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/Database-MySQL_8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JWT Auth](https://img.shields.io/badge/Security-JWT_%2B_Bcrypt-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Design](https://img.shields.io/badge/UI_Design-Linear_%2F_Vercel_Monochrome-09090b?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)

<p align="center">
  <b>TaskFlow</b> is a high-performance productivity platform engineered with a strict <b>Layered Architecture (Controller-Service-Repository)</b>, dual-mode productivity views (<b>Interactive Kanban Board</b> & <b>Responsive List</b>), mathematical <b>SVG progress telemetry</b>, and a refined <b>zinc monochrome design system</b>.
</p>

[Key Features](#-key-features) • [System Architecture](#-system-architecture) • [Database Schema](#-database-schema) • [API Reference](#-api-reference) • [Design System](#-design-system) • [Quick Start](#-quick-start)

---

</div>

## 💡 Why TaskFlow?

Most task managers are built as basic CRUD tutorials with plain forms and flat tables. **TaskFlow** is engineered like real enterprise SaaS software:
- **Zero Heavy Graph Dependencies:** Progress telemetry is rendered via a custom mathematical **SVG circle algorithm** (`2πr` geometry calculations) with dynamic hardware-accelerated transitions.
- **Enterprise Design Hierarchy:** Built with a curated matte zinc dark & light theme inspired by **Linear**, **Vercel**, and **Raycast** — free from distracting neon or purple gradients.
- **Strict Layered Separation of Concerns:** Business logic, HTTP routing, and database queries are strictly isolated into distinct architectural tiers.

---

## ⚡ Key Features

<table>
  <tr>
    <td width="50%">
      <h3>▦ Interactive Kanban Board</h3>
      <ul>
        <li>Three dedicated pipeline states: <b>To Do</b>, <b>In Progress</b>, and <b>Done</b>.</li>
        <li>1-click workflow state transitions (<code>→ In Progress</code>, <code>← To Do</code>, <code>✓ Done</code>, <code>↺ Reopen</code>).</li>
        <li>Contextual task cards with due dates, priority badges, and category tags.</li>
      </ul>
    </td>
    <td width="50%">
      <h3>≡ High-Density List View</h3>
      <ul>
        <li>Custom circular checkbox toggling with instantaneous completion animations.</li>
        <li>Dynamic priority pills (<code>🔥 High</code>, <code>⚡ Medium</code>, <code>🌱 Low</code>).</li>
        <li>Category tag classification (Work, Personal, Feature, Bug, Design).</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>📊 Mathematical Progress Telemetry</h3>
      <ul>
        <li>Real-time dynamic SVG circular indicator calculating progress via <code>stroke-dashoffset = C - (P/100) * C</code>.</li>
        <li>Automated metric cards: <b>Open Tasks</b>, <b>Due Today</b>, <b>Completed</b>, and <b>Overdue</b>.</li>
        <li>Multi-segment proportional progress bar.</li>
      </ul>
    </td>
    <td width="50%">
      <h3>🛡️ Robust Security & Filtering</h3>
      <ul>
        <li>Stateless <b>JWT Bearer Token</b> authentication with secure password hashing via <code>bcryptjs</code>.</li>
      <li>Login accepts bcrypt password hashes only; legacy plaintext-password accounts need an out-of-band password reset before upgrading.</li>
        <li>Row-level user tenant isolation — users strictly interact with their own dataset.</li>
        <li>Live instant search, priority filtering, category filtering, and sorting.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🏛️ System Architecture

TaskFlow adopts an enterprise **Layered Controller-Service-Repository Pattern** to ensure testability, scalability, and loose coupling.

```mermaid
graph TD
    Client["🖥️ React 18 (Vite Client)"]
    AuthMiddleware["🛡️ JWT Auth Middleware"]
    Controller["🎮 Controller Layer (HTTP & Request Parsing)"]
    Service["⚙️ Service Layer (Business Logic & Validation)"]
    Repo["📦 Repository Layer (SQL Queries)"]
    MySQL[("🗄️ MySQL Database (Connection Pool)")]

    Client -->|HTTP Requests + Bearer Token| AuthMiddleware
    AuthMiddleware -->|Validated req.user| Controller
    Controller -->|DTO / Param Extraction| Service
    Service -->|Sanitized & Validated Input| Repo
    Repo -->|Parameterized SQL Queries| MySQL
    MySQL -->|Result Set / Rows| Repo
    Repo -->|Domain Entities| Service
    Service -->|Processed Result| Controller
    Controller -->|JSON Response| Client
```

### Directory Structure

```bash
task-manager/
├── backend/
│   ├── schema.sql          # Initial MySQL schema
│   ├── migrations/         # Existing database migrations
│   └── src/
│       ├── Config/          # MySQL2 connection pooling configuration
│       ├── Controller/      # Request orchestration & HTTP response formatting
│       ├── Middleware/      # JWT authentication & route security guards
│       ├── Repository/      # Parameterized SQL query abstractions
│       ├── Routes/          # REST route declarations (/api/auth, /api/tasks)
│       ├── Services/        # Business rule validation & status constraints
│       └── app.js           # Server bootstrap & CORS/JSON middleware
├── frontend/
│   ├── src/
│   │   ├── components/      # Dashboard, task, and modal components
│   │   ├── App.jsx          # Application state and screen composition
│   │   ├── main.jsx         # React application root entry point
│   │   └── index.css        # Typography & global CSS reset
│   ├── index.html           # HTML5 shell with Google Inter font
│   └── vite.config.js       # Vite build & bundler configuration
├── package.json             # Root workspace orchestration
├── README.md                # Technical documentation
└── .env.example              # Local configuration template
```

---

## 🗄️ Database Schema & Relational Integrity

The canonical MySQL schema is in [`backend/schema.sql`](./backend/schema.sql). It defines a unique email constraint, user-scoped tasks with cascading deletes, and database-managed `updated_at` timestamps. For an existing database, back it up and apply [`backend/migrations/001_users_email_unique.sql`](./backend/migrations/001_users_email_unique.sql) to enforce unique emails; resolve any duplicate emails first.

---

## 🔌 API Reference

### 🔐 Authentication Module (`/api/auth`)

| Endpoint | Method | Request Payload | Response | Description |
| :--- | :---: | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | `{ name, email, password }` | `{ message, token, user }` | Register a new tenant account |
| `/api/auth/login` | `POST` | `{ email, password }` | `{ token, user }` | Authenticate & issue signed JWT |

---

### 📋 Task Management Module (`/api/tasks`)
*All task endpoints require `Authorization: Bearer <JWT_TOKEN>` header.*

| Endpoint | Method | Request Payload / Params | Status Codes | Description |
| :--- | :---: | :--- | :---: | :--- |
| `/api/tasks` | `GET` | *None* | `200` | Fetch all tasks belonging to current user |
| `/api/tasks/summary` | `GET` | Optional `today=YYYY-MM-DD` | `200` | Fetch unfiltered task counts by status and due date for the current user |
| `/api/tasks` | `POST` | `{ title, description, status, priority, category, dueDate }` | `201`, `400` | Create a new task with validation |
| `/api/tasks/:id` | `GET` | Route param `:id` | `200`, `404` | Fetch a single task by ID |
| `/api/tasks/:id` | `PUT` | Partial or full task updates | `200`, `400`, `404` | Update task details or move status |
| `/api/tasks/:id` | `DELETE`| Route param `:id` | `200`, `404` | Delete task with confirmation |

---

## 🎨 Design System & Palette

TaskFlow implements a custom **monochrome palette** crafted for developer tools:

```
Dark Theme  : Deep Obsidian (#09090b) ── Slate Card (#121316) ── Zinc Border (#27272a)
Light Theme : Crisp Snow   (#ffffff) ── Slate Shell (#f8fafc) ── Platinum Border (#e2e8f0)
Accents     : Emerald (#10b981 - Complete) ── Crimson (#ef4444 - High) ── Sky (#38bdf8 - Medium)
```

- **Typography:** Modern variable font `Inter` via Google Fonts.
- **Glassmorphism & Modals:** Backdrop blur (`backdrop-filter: blur(6px)`) with keyboard-accessible modals for task editing and confirmation.
- **Micro-Animations:** Fluid CSS transitions on card hover, badge pills, and tab switching.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v18+ & **npm**
- **MySQL Server** (running on `localhost:3306`)

### 2. Database Initialization
Create the local database, then apply the canonical schema:
```sql
CREATE DATABASE IF NOT EXISTS task_manager;
```
```bash
mysql -u root -p task_manager < backend/schema.sql
```

### 3. Environment Variables
Copy [`.env.example`](./.env.example) to `.env` in the repository root and set your local database credentials:
```bash
cp .env.example .env
```
Generate a random secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and set it as `JWT_SECRET`; the backend requires at least 32 characters. Never commit `.env`.
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=task_manager
JWT_SECRET=
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
```

### 4. Installation & Launch

```bash
# 1. Install root & backend dependencies
npm install

# 2. Start the backend server (Port 3000)
npm run dev
```

In a second terminal:
```bash
# 3. Enter frontend directory
cd frontend

# 4. Install frontend dependencies
npm install

# 5. Start Vite development server (Port 5173)
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

---

## 🧪 Production Verification

To verify production builds:
```bash
npm run build:frontend
npm run lint:frontend
```
The lint command reports existing issues separately from the production build.

---

## 🚂 Railway Deployment

Deploy TaskFlow as two Railway services plus a MySQL database:

1. Add a MySQL database to your Railway project.
2. Create a backend service from this repository. In its Settings, set the **root directory** to `/`, the build command to `npm ci`, the start command to `npm start`, and the health check path to `/health` (which checks database connectivity).
3. Create a frontend service from the same repository. Set its **root directory** to `/frontend`, build command to `npm ci && npm run build`, start command to `npm start`, and health check path to `/`.
4. Generate a public domain for each app service.
5. In the backend service, set these variables using Railway references to your MySQL service (replace `MySQL` with its service name):
   - `DB_HOST` = `${{MySQL.MYSQLHOST}}`
   - `DB_PORT` = `${{MySQL.MYSQLPORT}}`
   - `DB_USER` = `${{MySQL.MYSQLUSER}}`
   - `DB_PASSWORD` = `${{MySQL.MYSQLPASSWORD}}`
   - `DB_NAME` = `${{MySQL.MYSQLDATABASE}}`
   - `JWT_SECRET` = a strong, randomly generated secret
   - `JWT_EXPIRES_IN` = `7d` (or your preferred token lifetime)
   - `FRONTEND_URL` = `https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}` (replace `frontend` with the frontend service name)
6. In the frontend service, set `VITE_API_URL` to `https://${{backend.RAILWAY_PUBLIC_DOMAIN}}` (replace `backend` with the backend service name). This variable is available during the frontend build.
7. Initialize the database by running [`backend/schema.sql`](./backend/schema.sql) against the Railway MySQL database. The tables are not created automatically by the API.
8. Open the frontend domain to verify the app.

Keep secrets in Railway's Variables settings; do not commit them to the repository. For local development, the Vite proxy continues to forward `/api` requests to `localhost:3000`.

---

## 👨‍💻 Author & Contributions
Engineered as a modern showcase of full-stack engineering, clean code architecture, and high-performance UI engineering.
Contributions, issues, and feature requests are welcome!
# Task-Flow
