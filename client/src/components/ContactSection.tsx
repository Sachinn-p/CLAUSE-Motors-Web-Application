import type { SiteSettings } from "../types/index.js";
import { formatPhone } from "../utils/format.js";
import { ContactActions } from "./ContactActions.js";

export function ContactSection({
  site,
  showMap = false,
}: {
  site: SiteSettings | null;
  showMap?: boolean;
}) {
  if (!site) return null;

  return (
    <>
      <section
        id="contact"
        className="grid grid-cols-1 gap-8 rounded-3xl bg-navy p-6 text-white sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-14"
      >
        <div>
          <span className="eyebrow !text-lime">CLAUSE • WEST BENGAL</span>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl lg:text-[50px] lg:leading-[1.05]">
            Talk to a dealer
          </h2>
          <p className="mt-4 mb-6 max-w-md text-[#d5e1e6]">
            Ask about prices, vehicle specifications or a showroom visit.
          </p>
          <ContactActions site={site} onDark fullWidthOnMobile />
        </div>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 self-center text-sm break-words sm:grid-cols-[auto_1fr] sm:text-base">
          <dt className="text-xs font-bold tracking-wider text-lime uppercase sm:text-sm sm:tracking-normal sm:text-white sm:normal-case">
            Phone
          </dt>
          <dd className="-mt-2 sm:mt-0">
            <a className="underline hover:text-lime" href={`tel:+${site.phone}`}>
              {formatPhone(site.phone)}
            </a>
          </dd>

          <dt className="text-xs font-bold tracking-wider text-lime uppercase sm:text-sm sm:tracking-normal sm:text-white sm:normal-case">
            WhatsApp
          </dt>
          <dd className="-mt-2 sm:mt-0">
            <a
              className="underline hover:text-lime"
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {formatPhone(site.whatsapp)}
            </a>
          </dd>

          {site.email && (
            <>
              <dt className="text-xs font-bold tracking-wider text-lime uppercase sm:text-sm sm:tracking-normal sm:text-white sm:normal-case">
                Email
              </dt>
              <dd className="-mt-2 sm:mt-0">
                <a className="underline hover:text-lime" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </dd>
            </>
          )}

          {site.hours && (
            <>
              <dt className="text-xs font-bold tracking-wider text-lime uppercase sm:text-sm sm:tracking-normal sm:text-white sm:normal-case">
                Hours
              </dt>
              <dd className="-mt-2 sm:mt-0">{site.hours}</dd>
            </>
          )}

          {site.address && (
            <>
              <dt className="text-xs font-bold tracking-wider text-lime uppercase sm:text-sm sm:tracking-normal sm:text-white sm:normal-case">
                Showroom
              </dt>
              <dd className="-mt-2 sm:mt-0">{site.address}</dd>
            </>
          )}

          {showMap && site.map && (
            <>
              <dt className="text-xs font-bold tracking-wider text-lime uppercase sm:text-sm sm:tracking-normal sm:text-white sm:normal-case">
                Location
              </dt>
              <dd className="-mt-2 sm:mt-0">
                <a
                  className="underline hover:text-lime"
                  href={site.map}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get directions ↗
                </a>
              </dd>
            </>
          )}
        </dl>
      </section>

      {showMap && site.map && site.address && (
        <iframe
          className="mt-5 block h-64 w-full rounded-[20px] border-0 sm:h-80"
          title="Showroom area"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${encodeURIComponent(site.address)}&output=embed`}
        />
      )}
    </>
  );
}
