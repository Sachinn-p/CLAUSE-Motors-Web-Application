import type { SiteSettings } from "../types/index.js";
import { formatPhone } from "../utils/format.js";

export function ContactSection({ site }: { site: SiteSettings | null }) {
  if (!site) return null;

  return (
    <section
      id="contact"
      className="grid grid-cols-1 gap-8 rounded-3xl bg-navy p-6 text-white shadow-xl sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12 lg:p-12"
    >
      <div className="flex flex-col gap-5">
        <div>
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[1.6px] text-lime uppercase">
            Showroom &amp; Dealership
          </span>
          <h2 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] !text-lime sm:text-4xl lg:text-[42px]">
            CLAUSE • WEST BENGAL
          </h2>

          {site.address && (
            <div className="mt-4 flex items-start gap-3">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                className="mt-1 shrink-0 text-lime"
              >
                <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <p className="max-w-lg text-base leading-relaxed font-medium whitespace-pre-line text-[#e6eff2] sm:text-lg lg:text-[19px]">
                {site.address}
              </p>
            </div>
          )}

          {site.hours && (
            <p className="mt-3 text-sm font-medium text-[#b9cdd5]">
              Open: {site.hours}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-3.5">
        <a
          href={`tel:+${site.phone}`}
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 transition-colors hover:border-lime/40 hover:bg-white/[0.1]"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 2-4 1Q4 18 3 7q-1-4 1-4Z" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-[#b9cdd5] uppercase">
              Mobile
            </p>
            <p className="mt-0.5 text-base font-bold text-lime group-hover:underline sm:text-[17px]">
              {formatPhone(site.phone)}
            </p>
          </div>
        </a>

        <a
          href={`https://wa.me/${site.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 transition-colors hover:border-lime/40 hover:bg-white/[0.1]"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-[#b9cdd5] uppercase">
              WhatsApp
            </p>
            <p className="mt-0.5 text-base font-bold text-lime group-hover:underline sm:text-[17px]">
              {formatPhone(site.whatsapp)}
            </p>
          </div>
        </a>

        {site.email && (
          <a
            href={`mailto:${site.email}`}
            className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 transition-colors hover:border-lime/40 hover:bg-white/[0.1]"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#b9cdd5] uppercase">
                Email
              </p>
              <p className="mt-0.5 truncate text-base font-bold text-lime group-hover:underline sm:text-[17px]">
                {site.email}
              </p>
            </div>
          </a>
        )}

        {site.website && (
          <a
            href={site.website}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 transition-colors hover:border-lime/40 hover:bg-white/[0.1]"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#b9cdd5] uppercase">
                Website
              </p>
              <p className="mt-0.5 truncate text-base font-bold text-lime group-hover:underline sm:text-[17px]">
                {site.website}
              </p>
            </div>
          </a>
        )}
      </div>
    </section>
  );
}
