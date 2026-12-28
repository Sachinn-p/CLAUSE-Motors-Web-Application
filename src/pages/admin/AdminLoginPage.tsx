import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useStore } from '../../context/StoreContext.js';

export function AdminLoginPage() {
  const { adminUser, adminChecked, setAdminUser } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (adminChecked && adminUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { user } = await api.login(email, password);
      setAdminUser(user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src="/brand/logo-mark-transparent.png"
              alt="CLAUSE logo"
              width={44}
              height={44}
              className="h-11 w-11 object-contain"
            />
            <div className="text-left leading-none">
              <div className="font-[var(--font-display)] text-[20px] font-bold text-[#0D2B52]">CLAUSE</div>
              <div className="text-[12px] text-[#526071]">Dealer Admin Console</div>
            </div>
          </Link>
        </div>

        <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-7 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#0D2B52]/5 text-[#0D2B52]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[20px] font-bold text-[#0D2B52]">Sign in to manage catalogue</h1>
              <p className="text-[13px] text-[#526071]">Update prices, photos, specs, and showroom details.</p>
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-[6px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Admin email</span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@clausemotors.local"
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] text-[#0D2B52]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-[#0D2B52]">Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-[6px] border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] text-[#0D2B52]"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-[6px] bg-[#0D2B52] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1456A0] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="border-t border-[#E2E8F0] pt-4 text-[12px] leading-relaxed text-[#526071]">
            Protected dealer workspace. Changes made here are saved immediately to the shared catalogue store and reflected across all customer pages.
          </p>
        </div>

        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#526071] hover:text-[#0D2B52]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to customer showroom</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
