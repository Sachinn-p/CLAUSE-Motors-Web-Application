import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Inquiry, ToastType } from "../../types/index.js";
import { formatPhone } from "../../utils/format.js";
import { Pagination } from "../Pagination.js";

const PAGE_SIZE = 10;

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
  const [page, setPage] = useState(1);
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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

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
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="form-input !py-2.5 !pr-9 !text-sm"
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
              onClick={() => {
                setQuery("");
                setPage(1);
              }}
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
                {paginated.map((inq) => {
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
                            className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-green hover:underline"
                          >
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21Z" />
                            </svg>
                            {formatPhone(inq.phone)}
                          </a>
                          <a
                            href={`https://wa.me/${inq.phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-green hover:underline"
                          >
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                            </svg>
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
            {paginated.map((inq) => {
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
                      <a href={`tel:+${inq.phone}`} className="inline-flex items-center gap-1.5 text-navy hover:underline">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                          <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21Z" />
                        </svg>
                        {formatPhone(inq.phone)}
                      </a>
                      <a
                        href={`https://wa.me/${inq.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-green hover:underline"
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                        </svg>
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
