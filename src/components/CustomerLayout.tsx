import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle, Scale, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import { getTelUrl, getWhatsappUrl } from '../../shared/format.js';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/models', label: 'Our Models' },
  { to: '/compare', label: 'Compare' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
];

export function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { settings, models, compareIds, clearCompare } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const phoneDisplay = settings?.phoneDisplay ?? '+91 70472 89488';
  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';
  const waHref = settings
    ? getWhatsappUrl(settings, 'Hello CLAUSE Electric Rickshaw, I would like information about your models.')
    : 'https://wa.me/917047289488';
  const areaLabel = settings?.areaLabel ?? 'Kulpi, West Bengal 743351';

  const comparedModels = compareIds
    .map((id) => models.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1E293B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#0D2B52] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="clause-container flex h-[74px] items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/brand/logo-mark-transparent.png"
              alt="CLAUSE logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
            <div className="flex flex-col leading-none">
              <span className="font-[var(--font-display)] text-[18px] font-bold tracking-[-0.02em] text-[#0D2B52]">
                {settings?.shortName ?? 'CLAUSE'}
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-[#526071]">
                Electric Rickshaw
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-[14px] font-medium transition-colors ${
                    isActive
                      ? 'text-[#0D2B52] font-semibold after:absolute after:bottom-[-24px] after:left-0 after:right-0 after:h-[2px] after:bg-[#237A2C]'
                      : 'text-[#526071] hover:text-[#0D2B52]'
                  }`
                }
              >
                {item.label}
                {item.to === '/compare' && compareIds.length > 0 && (
                  <>
                    {' '}
                    <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1456A0] px-1.5 text-[11px] font-semibold text-white">
                      {compareIds.length}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-[6px] border border-[#E2E8F0] px-3.5 py-2 text-[13px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA] transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#1456A0]" aria-hidden="true" />
              <span>{phoneDisplay}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[#237A2C] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1B6222] transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#0D2B52] hover:bg-[#F4F7FA]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 pb-5 pt-3 shadow-sm"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-[#E2E8F0] py-3 text-[15px] ${
                      isActive ? 'font-semibold text-[#0D2B52]' : 'font-medium text-[#526071]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/compare' && compareIds.length > 0 && (
                    <span className="rounded-full bg-[#1456A0] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {compareIds.length}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-[#0D2B52] px-4 py-2.5 text-[14px] font-semibold text-[#0D2B52]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {phoneDisplay}</span>
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#237A2C] px-4 py-2.5 text-[14px] font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Open WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {comparedModels.length > 0 && location.pathname !== '/compare' && (
        <div
          role="region"
          aria-label="Compare tray"
          className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-[10px] border border-[#0D2B52]/15 bg-[#0D2B52] px-4 py-3 text-white shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Scale className="h-4 w-4 shrink-0 text-[#86EFAC]" aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                <span className="font-medium text-slate-200">Comparing:</span>
                {comparedModels.map((m) => (
                  <span
                    key={m.id}
                    className="price-mono rounded bg-white/15 px-2 py-0.5 text-[12px] font-medium text-white"
                  >
                    {m.code}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="rounded px-2.5 py-1.5 text-[12px] font-medium text-slate-300 hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => navigate('/compare')}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#237A2C] px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-[#1B6222]"
              >
                <span>Compare ({comparedModels.length})</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#091E3A] text-slate-300">
        <div className="clause-container py-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-white p-1">
                  <img
                    src="/brand/logo-mark-transparent.png"
                    alt="CLAUSE logo"
                    width={32}
                    height={32}
                    className="h-8 w-8 object-contain"
                  />
                </span>
                <div>
                  <div className="font-[var(--font-display)] text-[17px] font-bold text-white">
                    {settings?.companyName ?? 'CLAUSE Electric Rickshaw'}
                  </div>
                  <div className="text-[12px] text-slate-400">{areaLabel}</div>
                </div>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h2 className="text-[13px] font-semibold text-white">Explore</h2>
              <ul className="space-y-2 text-[14px]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-slate-300 hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h2 className="text-[13px] font-semibold text-white">Showroom Contact</h2>
              <div className="space-y-1.5 text-[14px]">
                <p>
                  <a href={phoneHref} className="price-mono text-white hover:underline">
                    {phoneDisplay}
                  </a>
                </p>
                {settings?.email && (
                  <p>
                    <a href={`mailto:${settings.email}`} className="text-slate-300 hover:text-white">
                      {settings.email}
                    </a>
                  </p>
                )}
                {settings?.workingHours && (
                  <p className="text-slate-400">{settings.workingHours}</p>
                )}
              </div>
              {settings?.directionsVerified && settings.directionsUrl && (
                <div className="pt-2">
                  <a
                    href={settings.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-[6px] border border-slate-600 px-3 py-1.5 text-[13px] font-medium text-slate-200 hover:bg-white/10"
                  >
                    Get Directions
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {settings?.companyName ?? 'CLAUSE Electric Rickshaw'}.</p>
            <Link to="/admin" className="text-slate-300 hover:text-white underline underline-offset-4">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
