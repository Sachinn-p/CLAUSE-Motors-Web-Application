import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Inquiry, ToastType } from "../../types/index.js";
import { formatPhone } from "../../utils/format.js";

interface InquiriesManagerProps {
  inquiries: Inquiry[];
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function InquiriesManager({ inquiries, onDelete, onNotify }: InquiriesManagerProps) {
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (inq) =>
        inq.name.toLowerCase().includes(q) ||
        inq.vehicleCode.toLowerCase().includes(q) ||
        inq.location.toLowerCase().includes(q) ||
        inq.phone.includes(q.replace(/\D/g, "") || q),
    );
  }, [inquiries, query]);

  const handleDelete = async (id: string): Promise<void> => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmId("");
      onNotify("Offer request deleted.", "success");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Unable to delete offer request.",
        "error",
      );
      setConfirmId("");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
      <div className="flex flex-col gap-3 border-b border-border-subtle p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-navy">Offer requests</h2>
          <p className="text-sm text-muted">
            Leads submitted via “Check Offers” on model pages ({inquiries.length} total).
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="search"
            aria-label="Search offer requests"
            placeholder="Search name, phone, model, city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="form-input !py-2.5 !pr-9 !text-sm"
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

      {filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-base font-bold text-navy">
            {query ? "No matching offer requests" : "No offer requests yet"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {query
              ? "Try a different search keyword."
              : "Customer inquiries from any model page will show up here automatically."}
          </p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="btn-alt mt-4 !px-4 !py-2 !text-sm"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-mist/70 text-xs font-bold tracking-wider text-muted uppercase">
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Model</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((inq) => {
                  const isConfirming = confirmId === inq.id;
                  const isDeleting = deletingId === inq.id;
                  return (
                    <tr key={inq.id} className="transition-colors hover:bg-mist/35">
                      <td className="px-5 py-4 font-bold text-navy">{inq.name}</td>
                      <td className="px-5 py-4">
                        <Link
                          to={`/models/${inq.vehicleId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-green-light px-2.5 py-1 text-xs font-bold text-green hover:underline"
                        >
                          CLAUSE {inq.vehicleCode}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-navy">{inq.location}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-0.5">
                          <a
                            href={`tel:+${inq.phone}`}
                            className="font-semibold text-navy hover:text-green hover:underline"
                          >
                            {formatPhone(inq.phone)}
                          </a>
                          <a
                            href={`https://wa.me/${inq.phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-green hover:underline"
                          >
                            WhatsApp ↗
                          </a>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-muted">
                        {formatDate(inq.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        {!isConfirming ? (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmId(inq.id)}
                            className="inline-flex items-center justify-center rounded-lg border border-danger-border bg-danger-bg px-3 py-1.5 text-xs font-bold text-danger transition-colors hover:bg-danger hover:text-white"
                          >
                            Delete
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleDelete(inq.id)}
                              className="rounded-lg bg-danger px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
                            >
                              {isDeleting ? "..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmId("")}
                              className="rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-xs font-bold text-navy hover:bg-mist"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid divide-y divide-border-subtle md:hidden">
            {filtered.map((inq) => {
              const isConfirming = confirmId === inq.id;
              const isDeleting = deletingId === inq.id;
              return (
                <div key={inq.id} className="space-y-2.5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-base font-bold text-navy">{inq.name}</strong>
                    <Link
                      to={`/models/${inq.vehicleId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-green-light px-2.5 py-0.5 text-xs font-bold text-green"
                    >
                      CLAUSE {inq.vehicleCode}
                    </Link>
                  </div>
                  <p className="text-sm text-muted">
                    <span className="font-semibold text-navy">{inq.location}</span> •{" "}
                    {formatDate(inq.createdAt)}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-4 text-sm font-bold">
                      <a href={`tel:+${inq.phone}`} className="text-navy hover:underline">
                        {formatPhone(inq.phone)}
                      </a>
                      <a
                        href={`https://wa.me/${inq.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green hover:underline"
                      >
                        WhatsApp ↗
                      </a>
                    </div>
                    {!isConfirming ? (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmId(inq.id)}
                        className="rounded-lg border border-danger-border bg-danger-bg px-3 py-1 text-xs font-bold text-danger"
                      >
                        Delete
                      </button>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => void handleDelete(inq.id)}
                          className="rounded-lg bg-danger px-3 py-1 text-xs font-bold text-white"
                        >
                          {isDeleting ? "..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmId("")}
                          className="rounded-lg border border-border-subtle bg-white px-2.5 py-1 text-xs font-bold text-navy"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
