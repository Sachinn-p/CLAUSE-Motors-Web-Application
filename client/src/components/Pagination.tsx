interface PaginationProps {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  className = "",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, totalItems);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <p className="text-xs font-medium text-muted sm:text-sm">
        Showing <strong className="font-bold text-navy">{start}–{end}</strong> of{" "}
        <strong className="font-bold text-navy">{totalItems}</strong>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          className="rounded-lg border border-border-subtle bg-white px-3 py-1.5 text-xs font-bold text-navy transition-colors hover:bg-mist disabled:opacity-45 sm:text-sm"
        >
          ← Prev
        </button>

        {pages.map((num) => (
          <button
            key={num}
            type="button"
            aria-current={num === current ? "page" : undefined}
            onClick={() => onPageChange(num)}
            className={`min-w-8 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              num === current
                ? "bg-navy text-white"
                : "border border-border-subtle bg-white text-navy hover:bg-mist"
            }`}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          className="rounded-lg border border-border-subtle bg-white px-3 py-1.5 text-xs font-bold text-navy transition-colors hover:bg-mist disabled:opacity-45 sm:text-sm"
        >
          Next →
        </button>
      </div>
    </nav>
  );
}
