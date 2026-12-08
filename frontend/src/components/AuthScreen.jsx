export default function AuthScreen({
  isRegister,
  toggleAuthMode,
  authError,
  handleAuthSubmit,
  authName,
  setAuthName,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authLoading,
  theme,
  setTheme,
}) {
  const inputClasses = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:[color-scheme:dark] dark:bg-slate-950 dark:text-slate-100">
      <button
        type="button"
        className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg shadow-sm transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white shadow-lg shadow-emerald-600/20">
            TF
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isRegister ? 'Create your account' : 'Welcome to TaskFlow'}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isRegister ? 'Set up your workspace and get organized.' : 'Sign in to pick up where you left off.'}
          </p>
        </div>

        {authError && (
          <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {authError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-5">
          {isRegister && (
            <label className="block space-y-2 text-sm font-medium">
              <span>Full name</span>
              <input
                type="text"
                autoComplete="name"
                placeholder="e.g. Alex Morgan"
                value={authName}
                onChange={(event) => setAuthName(event.target.value)}
                className={inputClasses}
                required
              />
            </label>
          )}

          <label className="block space-y-2 text-sm font-medium">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={authEmail}
              onChange={(event) => setAuthEmail(event.target.value)}
              className={inputClasses}
              required
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Password</span>
            <input
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="Enter your password"
              value={authPassword}
              onChange={(event) => setAuthPassword(event.target.value)}
              className={inputClasses}
              required
            />
          </label>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={authLoading}
          >
            {authLoading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-slate-500 dark:text-slate-400">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            onClick={toggleAuthMode}
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </p>
      </section>
    </main>
  );
}
