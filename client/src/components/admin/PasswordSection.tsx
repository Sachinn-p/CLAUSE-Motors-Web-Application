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
    <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-xs sm:p-6">
      <div className="border-b border-border-subtle pb-4">
        <h2 className="text-lg font-bold tracking-tight text-navy">Change owner password</h2>
        <p className="mt-1 text-sm text-muted">
          Updating your password signs out all active admin sessions immediately.
        </p>
      </div>

      <form className="mt-5 grid max-w-2xl gap-4" onSubmit={handleSubmit}>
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
            className="form-input !py-2.5 !text-sm"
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
              className="form-input !py-2.5 !text-sm"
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
              className="form-input !py-2.5 !text-sm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
        </div>
        <div className="border-t border-border-subtle pt-4">
          <button
            className="btn-primary w-full !rounded-xl sm:w-fit"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save password & sign out"}
          </button>
        </div>
      </form>
    </div>
  );
}
