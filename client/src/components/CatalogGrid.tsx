import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { SiteSettings, Vehicle } from "../types/index.js";
import { formatPrice, imageSrc } from "../utils/format.js";
import { LoadingGrid } from "./LoadingState.js";
import { VehicleModal } from "./VehicleModal.js";

interface CatalogGridProps {
  vehicles: Vehicle[];
  site: SiteSettings | null;
  live: boolean;
  loading: boolean;
  error: string;
}

export function CatalogGrid({ vehicles, site, live, loading, error }: CatalogGridProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categoryFilter, setCategoryFilter] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.name))),
    [vehicles],
  );

  const visibleVehicles = useMemo(() => {
    if (!categoryFilter) return vehicles;
    return vehicles.filter((v) => v.name === categoryFilter);
  }, [vehicles, categoryFilter]);

  const selectedId = searchParams.get("model") || "";
  const selectedVehicle = useMemo(
    () => (selectedId ? vehicles.find((v) => v.id === selectedId) || null : null),
    [vehicles, selectedId],
  );

  const openModal = (id: string): void => {
    const next = new URLSearchParams(searchParams);
    next.set("model", id);
    setSearchParams(next, { replace: true });
  };

  const closeModal = (): void => {
    const next = new URLSearchParams(searchParams);
    next.delete("model");
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="py-9 sm:py-14 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">THE CLAUSE RANGE</span>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl lg:text-[50px]">
            Explore our models
          </h2>
        </div>

        {categories.length > 1 ? (
          <select
            className="form-input w-full sm:max-w-[220px]"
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
            <span className="hidden rounded-full bg-mist px-4 py-2 text-sm font-bold text-navy sm:inline-block">
              {visibleVehicles.length} models
            </span>
          )
        )}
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
          <h3 className="text-xl font-bold text-navy">No models available</h3>
          <p className="mt-2 text-muted">
            Contact us for the current electric rickshaw range.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {visibleVehicles.map((vehicle) => (
            <article
              key={vehicle.id}
              className="flex flex-col overflow-hidden rounded-[20px] border border-border-subtle bg-white transition-shadow hover:shadow-md"
            >
              <button
                type="button"
                aria-label={`View CLAUSE ${vehicle.code}`}
                onClick={() => openModal(vehicle.id)}
                className="group block w-full bg-mist p-3"
              >
                <img
                  src={imageSrc(vehicle.images[0])}
                  loading="lazy"
                  alt={`CLAUSE ${vehicle.code}`}
                  className="block h-[240px] w-full rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-[250px] lg:h-[280px] motion-reduce:transition-none"
                />
              </button>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <span className="eyebrow">{vehicle.name}</span>
                <h3 className="mt-2 text-[22px] font-bold tracking-[-0.03em] text-navy">
                  CLAUSE {vehicle.code}
                </h3>
                <p className="mt-1 mb-5 text-base font-semibold text-navy">
                  {formatPrice(vehicle)}
                </p>

                <button
                  type="button"
                  onClick={() => openModal(vehicle.id)}
                  className="mt-auto flex w-full items-center justify-between border-t border-border-subtle pt-4 pb-2.5 text-[15px] font-bold text-navy transition-colors hover:text-green"
                >
                  View Details
                  <span className="text-2xl leading-none text-green" aria-hidden="true">
                    ↗
                  </span>
                </button>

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

      <VehicleModal
        vehicle={selectedVehicle}
        site={site}
        live={live}
        onClose={closeModal}
      />
    </section>
  );
}
