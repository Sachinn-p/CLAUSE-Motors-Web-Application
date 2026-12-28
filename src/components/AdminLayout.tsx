import { useState } from 'react';
import { Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CarFront,
  Images,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import { api } from '../lib/api.js';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/models', label: 'Models Catalogue', icon: CarFront },
  { to: '/admin/media', label: 'Asset Library', icon: Images },
  { to: '/admin/settings', label: 'Business Settings', icon: Settings },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { adminUser, adminChecked, setAdminUser } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  if (!adminChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FA] text-[14px] text-[#526071]">
        Checking admin session…
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSignOut = async () => {
    await api.logout().catch(() => {});
    setAdminUser(null);
    navigate('/admin/login', { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-8">
        <Link to="/admin" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[7px] bg-white p-1">
            <img
              src="/brand/logo-mark-transparent.png"
              alt="CLAUSE logo"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
          </span>
          <div className="leading-tight">
            <div className="font-[var(--font-display)] text-[16px] font-bold text-white">CLAUSE</div>
            <div className="text-[11px] text-slate-300">Dealer Admin</div>
          </div>
        </Link>

        <nav aria-label="Admin navigation" className="space-y-1">
          {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[6px] px-3.5 py-2.5 text-[14px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1456A0] text-white'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/15 pt-4">
        <div className="px-2 pb-1 text-[12px] text-slate-300 truncate">{adminUser.name}</div>
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-[6px] px-3 py-2 text-[13px] font-medium text-slate-200 hover:bg-white/10 hover:text-white"
        >
          <span>View Live Showroom</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-[13px] font-medium text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7FA] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col bg-[#0D2B52]">
        {navContent}
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0D2B52]/20 bg-[#0D2B52] px-4 text-white lg:hidden">
        <Link to="/admin" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-white p-0.5">
            <img src="/brand/logo-mark-transparent.png" alt="CLAUSE" className="h-6 w-6 object-contain" />
          </span>
          <span className="font-[var(--font-display)] text-[15px] font-bold">CLAUSE Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-label="Toggle admin menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] bg-white/10"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-64 bg-[#0D2B52] shadow-xl">{navContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      <main className="flex-1 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
