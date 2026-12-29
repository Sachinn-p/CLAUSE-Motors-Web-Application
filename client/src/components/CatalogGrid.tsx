import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { SiteSettings, Vehicle } from "../types/index.js";
import { formatPrice, imageSrc } from "../utils/format.js";
import { LoadingGrid } from "./LoadingState.js";
import { Pagination } from "./Pagination.js";

const PAGE_SIZE = 6;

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
    next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const setCategory = (value: string): void => {
    setCategoryFilter(value);
    if (searchParams.has("page")) {
      const next = new URLSearchParams(searchParams);
      next.delete("page");
      setSearchParams(next, { replace: true });
    }
  };

  const totalPages = Math.max(1, Math.ceil(visibleVehicles.length / PAGE_SIZE));
  const rawPage = Number(searchParams.get("page") || "1");
  const currentPage =
    Number.isInteger(rawPage) && rawPage >= 1 ? Math.min(rawPage, totalPages) : 1;
  const paginatedVehicles = useMemo(
    () => visibleVehicles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [visibleVehicles, currentPage],
  );

  const setPage = (nextPage: number): void => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    const next = new URLSearchParams(searchParams);
    if (clamped <= 1) next.delete("page");
    else next.set("page", String(clamped));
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
              onChange={(e) => setCategory(e.target.value)}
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
                setCategory("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {paginatedVehicles.map((vehicle) => (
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
                  decoding="async"
                  alt={`CLAUSE ${vehicle.code}`}
                  className="block h-[240px] w-full rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-[250px] lg:h-[280px] motion-reduce:transition-none"
                />
              </Link>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <span className="eyebrow">{vehicle.name}</span>
                <h3 className="mt-2 text-[22px] font-bold tracking-[-0.03em] text-navy">
                  CLAUSE<span className="ml-[0.25em]">{vehicle.code}</span>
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
                    <a className="inline-flex items-center gap-1.5 hover:underline" href={`tel:+${site.phone}`}>
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21Z" />
                      </svg>
                      Call dealer
                    </a>
                    <a
                      className="inline-flex items-center gap-1.5 hover:underline"
                      href={`https://wa.me/${site.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                      </svg>
                      WhatsApp ↗
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
          </div>

          <Pagination
            page={currentPage}
            totalItems={visibleVehicles.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            className="mt-8"
          />
        </>
      )}
    </section>
  );
}
