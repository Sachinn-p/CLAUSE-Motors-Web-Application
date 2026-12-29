import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { SiteSettings, Vehicle } from "../types/index.js";
import { formatPrice, imageSrc } from "../utils/format.js";
import { LoadingGrid } from "./LoadingState.js";

interface CatalogGridProps {
  vehicles: Vehicle[];
  site: SiteSettings | null;
  loading: boolean;
  error: string;
}

export function CatalogGrid({ vehicles, site, loading, error }: CatalogGridProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categoryFilter, setCategoryFilter] = useState("");
  const query = searchParams.get("q") || "";

  const categories = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.name))),
    [vehicles],
  );

  const visibleVehicles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (categoryFilter && v.name !== categoryFilter) return false;
      if (!q) return true;
      return (
        v.code.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    });
  }, [vehicles, categoryFilter, query]);

  const setSearchQuery = (value: string): void => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("q", value);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="py-9 sm:py-14 lg:py-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">THE CLAUSE RANGE</span>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl lg:text-[50px]">
            Explore our models
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center md:pb-1.5">
          <div className="relative w-full sm:w-72 md:w-80">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              aria-label="Search models"
              placeholder="Search by code or details..."
              value={query}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input h-[42px] !rounded-full !border-border-subtle !py-2 !pr-9 !pl-10 !text-sm shadow-xs focus:!border-green"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full px-1.5 py-0.5 text-lg leading-none text-muted hover:bg-mist hover:text-navy"
              >
                ×
              </button>
            )}
          </div>

          {categories.length > 1 ? (
            <select
              className="form-input h-[42px] w-full !rounded-full !border-border-subtle !py-2 !text-sm shadow-xs sm:w-auto sm:min-w-[170px]"
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          ) : (
            !loading && (
              <span className="inline-flex h-[42px] w-fit shrink-0 items-center rounded-full border border-border-subtle bg-mist px-4 text-sm font-bold whitespace-nowrap text-navy">
                {visibleVehicles.length} {visibleVehicles.length === 1 ? "model" : "models"}
              </span>
            )
          )}
        </div>
      </div>

      {error && (
        <div
          className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <LoadingGrid />
      ) : visibleVehicles.length === 0 ? (
        <div
          className="mt-6 rounded-[20px] border border-dashed border-border-strong bg-mist px-6 py-12 text-center"
          role="status"
        >
          <h3 className="text-xl font-bold text-navy">
            {query || categoryFilter ? "No matching models" : "No models available"}
          </h3>
          <p className="mt-2 text-muted">
            {query || categoryFilter
              ? "Try a different search term or clear your filters."
              : "Contact us for the current electric rickshaw range."}
          </p>
          {(query || categoryFilter) && (
            <button
              type="button"
              className="btn-alt mt-4 !px-5 !py-2.5 !text-sm"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {visibleVehicles.map((vehicle) => (
            <article
              key={vehicle.id}
              className="flex flex-col overflow-hidden rounded-[20px] border border-border-subtle bg-white transition-shadow hover:shadow-md"
            >
              <Link
                aria-label={`View CLAUSE ${vehicle.code}`}
                to={`/models/${vehicle.id}`}
                className="group block w-full bg-mist p-3"
              >
                <img
                  src={imageSrc(vehicle.images[0])}
                  loading="lazy"
                  alt={`CLAUSE ${vehicle.code}`}
                  className="block h-[240px] w-full rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-[250px] lg:h-[280px] motion-reduce:transition-none"
                />
              </Link>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <span className="eyebrow">{vehicle.name}</span>
                <h3 className="mt-2 text-[22px] font-bold tracking-[-0.03em] text-navy">
                  CLAUSE {vehicle.code}
                </h3>
                <p className="mt-1 mb-5 text-base font-semibold text-navy">
                  {formatPrice(vehicle)}
                </p>

                <Link
                  to={`/models/${vehicle.id}`}
                  className="mt-auto flex w-full items-center justify-between border-t border-border-subtle pt-4 pb-2.5 text-[15px] font-bold text-navy transition-colors hover:text-green"
                >
                  View Details
                  <span className="text-2xl leading-none text-green" aria-hidden="true">
                    ↗
                  </span>
                </Link>

                {site && (
                  <div className="flex items-center gap-5 text-sm font-bold text-green">
                    <a className="hover:underline" href={`tel:+${site.phone}`}>
                      Call dealer
                    </a>
                    <a
                      className="hover:underline"
                      href={`https://wa.me/${site.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp ↗
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
