import { type FormEvent, useState } from "react";
import type { PasswordChangePayload, ToastType } from "../../types/index.js";

interface PasswordSectionProps {
  onChangePassword: (payload: PasswordChangePayload) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

export function PasswordSection({ onChangePassword, onNotify }: PasswordSectionProps) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onChangePassword({ current, next, confirm });
      setCurrent("");
      setNext("");
      setConfirm("");
      onNotify("Password updated. Sign in again with your new password.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <details className="group panel-card">
      <summary className="panel-summary">Change password</summary>
      <form className="mt-4 grid max-w-2xl gap-4" onSubmit={handleSubmit}>
        <p className="text-sm text-muted">
          After saving, you will be signed out and must sign in with the new password.
        </p>
        {error && (
          <div
            className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
            role="alert"
          >
            {error}
          </div>
        )}
        <label className="grid gap-1.5 text-sm font-semibold text-navy" htmlFor="pw-current">
          Current password
          <input
            id="pw-current"
            type="password"
            className="form-input"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-navy" htmlFor="pw-next">
            New password (14–256 chars)
            <input
              id="pw-next"
              type="password"
              className="form-input"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              minLength={14}
              maxLength={256}
              autoComplete="new-password"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-navy" htmlFor="pw-confirm">
            Confirm new password
            <input
              id="pw-confirm"
              type="password"
              className="form-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
        </div>
        <button className="btn-primary w-full sm:w-fit" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save password & sign out"}
        </button>
      </form>
    </details>
  );
}
