import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSite } from "../context/SiteContext.js";
import { NAV_ITEMS } from "../utils/constants.js";

export function Header() {
  const { site } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle/60 bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-[70px] w-full max-w-[1380px] items-center justify-between gap-2 px-4 sm:h-[82px] sm:gap-5 sm:px-6 lg:h-[90px] lg:px-10">
        <Link
          className="flex shrink-0 items-center gap-0.5 text-lg font-black tracking-[-1.2px] text-navy italic sm:text-2xl lg:text-[26px]"
          to="/"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="/logo.webp"
            alt=""
            className="h-9 w-9 object-contain sm:h-12 sm:w-12 lg:h-[62px] lg:w-[62px]"
          />
          CLAUSE
        </Link>

        <nav
          id="main-nav"
          aria-label="Primary"
          className={
            menuOpen
              ? "absolute inset-x-4 top-[calc(100%+8px)] z-40 grid gap-1 rounded-2xl border border-border-subtle bg-white p-3 shadow-xl md:static md:inset-auto md:flex md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0 md:shadow-none lg:gap-9"
              : "hidden md:flex md:items-center md:gap-6 lg:gap-9"
          }
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-3 text-[15px] font-semibold transition-colors md:rounded-none md:px-0 md:py-2.5 ${
                  isActive
                    ? "bg-green-light text-green md:bg-transparent md:shadow-[0_3px_0_var(--color-green)]"
                    : "text-navy hover:bg-mist hover:text-green md:hover:bg-transparent"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {site?.phone && (
            <a
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-navy px-3 py-2 text-xs font-bold whitespace-nowrap text-white transition-colors hover:bg-lime hover:text-navy sm:px-5 sm:py-3 sm:text-sm lg:px-6 lg:py-3.5 lg:text-[15px]"
              href={`tel:+${site.phone}`}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21Z" />
              </svg>
              Call<span className="hidden sm:inline"> dealer</span> ↗
            </a>
          )}

          <button
            type="button"
            className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-lg font-bold whitespace-nowrap text-navy transition-colors hover:bg-mist sm:px-3 sm:text-sm md:hidden"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="hidden sm:inline">Menu</span>
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
