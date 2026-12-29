import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Category, ToastType, Vehicle, VehiclePayload } from "../../types/index.js";
import { MAX_VEHICLE_IMAGES, SPEC_NAMES } from "../../utils/constants.js";
import { formatPrice, imageSrc } from "../../utils/format.js";
import { VehicleForm } from "./VehicleForm.js";

type StatusFilter = "all" | "approved" | "draft";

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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter === "approved" && !v.approved) return false;
      if (statusFilter === "draft" && v.approved) return false;
      if (!q) return true;
      return (
        v.code.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    });
  }, [vehicles, query, statusFilter]);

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

  const approvedCount = vehicles.filter((v) => v.approved).length;
  const draftCount = vehicles.length - approvedCount;

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
      <div className="flex flex-col gap-4 border-b border-border-subtle p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-navy">Models catalogue</h2>
            <p className="text-sm text-muted">
              Manage photos, prices, specifications, and public approval status.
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex w-fit rounded-xl border border-border-subtle bg-mist p-1"
            role="tablist"
            aria-label="Filter models by status"
          >
            {(
              [
                { id: "all", label: `All (${vehicles.length})` },
                { id: "approved", label: `Approved (${approvedCount})` },
                { id: "draft", label: `Drafts (${draftCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? "bg-white text-navy shadow-xs"
                    : "text-muted hover:text-navy"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="search"
              aria-label="Search models"
              placeholder="Search code or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="form-input !py-2 !pr-9 !text-sm"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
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
              : "Try clearing your search or status filter."}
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
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((vehicle) => {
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
                            <p className="font-bold text-navy">CLAUSE {vehicle.code}</p>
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
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                            vehicle.approved
                              ? "border-success-border bg-success-bg text-success"
                              : "border-warning-border bg-warning-bg text-warning"
                          }`}
                        >
                          {vehicle.approved ? "Approved" : "Draft"}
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
            {filtered.map((vehicle) => {
              const filled = countFilledSpecs(vehicle);
              return (
                <div key={vehicle.id} className="flex items-center gap-3.5 p-4">
                  <img
                    src={imageSrc(vehicle.images[0])}
                    alt=""
                    className="h-16 w-20 shrink-0 rounded-xl border border-border-subtle bg-mist object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm font-bold text-navy">
                        CLAUSE {vehicle.code}
                      </strong>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                          vehicle.approved
                            ? "border-success-border bg-success-bg text-success"
                            : "border-warning-border bg-warning-bg text-warning"
                        }`}
                      >
                        {vehicle.approved ? "Approved" : "Draft"}
                      </span>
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
        </>
      )}
    </div>
  );
}
