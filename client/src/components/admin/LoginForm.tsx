import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";

interface LoginFormProps {
  onLogin: (password: string) => Promise<void>;
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onLogin(password);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto my-8 w-[calc(100%-2rem)] max-w-[440px] rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:my-16 sm:p-8">
      <Link
        className="flex items-center gap-0.5 text-2xl font-black tracking-[-1.2px] text-navy italic"
        to="/"
      >
        <img src="/logo.webp" alt="" className="h-12 w-12 object-contain" />
        CLAUSE
      </Link>
      <h2 className="mt-5 text-3xl font-bold tracking-[-0.04em] text-navy">
        Owner sign in
      </h2>
      <p className="mt-2 text-muted">Enter your owner password to manage the catalogue.</p>

      {error && (
        <div
          className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-1.5 text-sm font-semibold text-navy" htmlFor="admin-password">
          Password
          <input
            id="admin-password"
            type="password"
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <button className="btn-primary w-full" type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
