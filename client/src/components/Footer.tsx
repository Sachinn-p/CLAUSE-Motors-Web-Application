import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext.js";
import { NAV_ITEMS } from "../utils/constants.js";
import { ContactActions } from "./ContactActions.js";

export function Footer() {
  const { site } = useSite();

  return (
    <footer className="mt-10 border-t border-border-subtle">
      <div className="mx-auto flex w-full max-w-[1380px] flex-col items-start gap-5 px-4 py-8 text-sm sm:px-6 md:flex-row md:flex-wrap md:items-center md:justify-between md:py-10 lg:px-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <Link
            className="flex items-center gap-0.5 text-xl font-black tracking-[-1.2px] text-navy italic sm:text-2xl"
            to="/"
          >
            <img src="/logo.webp" alt="" className="h-10 w-10 object-contain sm:h-12 sm:w-12" />
            CLAUSE
          </Link>
          <p className="text-muted">Electric rickshaws • West Bengal</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-navy transition-colors hover:text-green"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {site && (
          <div className="w-full sm:w-auto">
            <ContactActions site={site} compact />
          </div>
        )}

        <p className="text-muted">© {new Date().getFullYear()} CLAUSE</p>
      </div>
    </footer>
  );
}
