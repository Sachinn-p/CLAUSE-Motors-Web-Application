import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Category, ToastType, Vehicle, VehiclePayload } from "../../types/index.js";
import { MAX_VEHICLE_IMAGES, SPEC_NAMES } from "../../utils/constants.js";
import { formatPrice, imageSrc } from "../../utils/format.js";
import { Pagination } from "../Pagination.js";
import { VehicleForm } from "./VehicleForm.js";

const PAGE_SIZE = 10;

interface VehiclesManagerProps {
  vehicles: Vehicle[];
  categories: Category[];
  editingVehicleId: string | null;
  onEditVehicle: (id: string | null) => void;
  onSave: (id: string, payload: VehiclePayload) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

function countFilledSpecs(vehicle: Vehicle): number {
  const specs = vehicle.specs || {};
  return SPEC_NAMES.filter((label) => String(specs[label] ?? "").trim().length > 0).length;
}

export function VehiclesManager({
  vehicles,
  categories,
  editingVehicleId,
  onEditVehicle,
  onSave,
  onDelete,
  onNotify,
}: VehiclesManagerProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (!q) return true;
      return (
        v.code.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    });
  }, [vehicles, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  if (editingVehicleId !== null) {
    const vehicle =
      editingVehicleId === "new"
        ? null
        : vehicles.find((v) => v.id === editingVehicleId) || null;
    return (
      <VehicleForm
        vehicle={vehicle}
        categories={categories}
        onSave={onSave}
        onDelete={vehicle ? onDelete : undefined}
        onCancel={() => onEditVehicle(null)}
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
      <div className="flex flex-col gap-4 border-b border-border-subtle p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-navy">Models catalogue</h2>
            <p className="text-sm text-muted">
              Manage photos, prices, and specifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEditVehicle("new")}
            className="btn-primary !rounded-xl !px-5 !py-2.5 !text-sm sm:w-fit"
          >
            + Add model
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <div className="relative w-full sm:w-64">
            <input
              type="search"
              aria-label="Search models"
              placeholder="Search code or category..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="form-input !py-2 !pr-9 !text-sm"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full px-1.5 py-0.5 text-lg leading-none text-muted hover:bg-mist hover:text-navy"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-base font-bold text-navy">No matching models</p>
          <p className="mt-1 text-sm text-muted">
            {vehicles.length === 0
              ? "Add your first electric rickshaw model to get started."
              : "Try clearing your search."}
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-mist/70 text-xs font-bold tracking-wider text-muted uppercase">
                  <th className="px-5 py-3.5">Model</th>
                  <th className="px-5 py-3.5">Price range</th>
                  <th className="px-5 py-3.5">Photos</th>
                  <th className="px-5 py-3.5">Specs</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {paginated.map((vehicle) => {
                  const filled = countFilledSpecs(vehicle);
                  return (
                    <tr key={vehicle.id} className="transition-colors hover:bg-mist/35">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={imageSrc(vehicle.images[0])}
                            alt=""
                            className="h-12 w-16 shrink-0 rounded-lg border border-border-subtle bg-mist object-contain"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-navy">CLAUSE {vehicle.code}</p>
                              {vehicle.featured && (
                                <span className="rounded-full bg-green-light px-2 py-0.5 text-[10px] font-bold tracking-wide text-green uppercase">
                                  Hero
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-medium text-muted">{vehicle.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold whitespace-nowrap text-navy">
                        {formatPrice(vehicle)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-muted">
                        {vehicle.images.length}/{MAX_VEHICLE_IMAGES}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`text-xs font-bold ${
                            filled === SPEC_NAMES.length
                              ? "text-success"
                              : filled > 0
                                ? "text-navy"
                                : "text-warning"
                          }`}
                        >
                          {filled}/{SPEC_NAMES.length} filled
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/models/${vehicle.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-border-subtle bg-white px-3 py-1.5 text-xs font-bold text-navy hover:bg-mist"
                          >
                            View ↗
                          </Link>
                          <button
                            type="button"
                            onClick={() => onEditVehicle(vehicle.id)}
                            className="rounded-lg bg-navy px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-green"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid divide-y divide-border-subtle md:hidden">
            {paginated.map((vehicle) => {
              const filled = countFilledSpecs(vehicle);
              return (
                <div key={vehicle.id} className="flex items-center gap-3.5 p-4">
                  <img
                    src={imageSrc(vehicle.images[0])}
                    alt=""
                    className="h-16 w-20 shrink-0 rounded-xl border border-border-subtle bg-mist object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <strong className="text-sm font-bold text-navy">
                        CLAUSE {vehicle.code}
                      </strong>
                      {vehicle.featured && (
                        <span className="rounded-full bg-green-light px-2 py-0.5 text-[10px] font-bold tracking-wide text-green uppercase">
                          Hero
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-navy">
                      {formatPrice(vehicle)}
                    </p>
                    <p className="text-xs text-muted">
                      {vehicle.images.length}/{MAX_VEHICLE_IMAGES} photos • {filled}/
                      {SPEC_NAMES.length} specs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditVehicle(vehicle.id)}
                    className="shrink-0 rounded-lg bg-navy px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Edit
                  </button>
                </div>
              );
            })}
          </div>

          <Pagination
            page={currentPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            className="border-t border-border-subtle px-4 py-3.5 sm:px-5"
          />
        </>
      )}
    </div>
  );
}
