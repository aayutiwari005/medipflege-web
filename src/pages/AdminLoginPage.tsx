import { FormEvent, useState } from 'react';
import { useStore } from '../context/StoreContext';

export function AdminLoginPage() {
  const { apiConfigured, apiError, authLoading, loginAdmin } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginAdmin(email.trim(), password);
      setPassword('');
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-light-surface-container-low px-4 py-12 text-light-on-surface">
      <section className="mx-auto w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm sm:p-8">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined" aria-hidden="true">admin_panel_settings</span>
          </div>
          <div>
            <p className="font-headline text-title-lg text-light-primary">MEDIKART</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Administrator portal</p>
          </div>
        </div>

        <h1 className="mb-2 font-headline text-headline-sm">Admin sign in</h1>
        <p className="mb-6 font-body text-body-sm text-light-on-surface-variant">
          Use an administrator account created on the PHP backend.
        </p>

        {!apiConfigured ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
            Configure <code>VITE_API_BASE_URL</code> in the storefront <code>.env.local</code>, then restart Vite.
            Admin access stays disabled until the authenticated API is configured.
          </div>
        ) : authLoading ? (
          <p role="status" className="rounded-lg bg-light-surface-container-low p-4 text-sm">
            Checking the administrator session…
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 font-label text-label-sm">
              Email
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="rounded-md border border-light-outline-variant bg-white px-3 py-2.5 font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1 font-label text-label-sm">
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-md border border-light-outline-variant bg-white px-3 py-2.5 font-body text-body-md"
              />
            </label>
            {(error || apiError) && (
              <p className="rounded-md bg-light-error-container px-3 py-2 text-sm text-light-on-error-container" role="alert">
                {error ?? apiError}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-light-primary px-4 py-3 font-label text-label-md text-light-on-primary disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
