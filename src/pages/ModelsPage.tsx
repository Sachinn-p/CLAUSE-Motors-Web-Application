import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Scale, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import type { RickshawModel } from '../../shared/types.js';
import { ModelCard } from '../components/ModelCard.js';
import { QuickViewModal } from '../components/QuickViewModal.js';

type SortKey = 'order' | 'price-asc' | 'price-desc';

export function ModelsPage() {
  const { settings, models, loading, compareIds, toggleCompare } = useStore();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('order');
  const [selected, setSelected] = useState<RickshawModel | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = models.filter((m) => {
      if (!q) return true;
      return (
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.finish.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q)
      );
    });
    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => (a.priceMin ?? Infinity) - (b.priceMin ?? Infinity));
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => (b.priceMax ?? -1) - (a.priceMax ?? -1));
    }
    return list;
  }, [models, query, sort]);

  return (
    <div className="min-h-[calc(100vh-200px)] bg-[#F5F7FA] py-12 sm:py-16">
      <div className="clause-container space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-[36px] font-bold tracking-[-0.03em] text-[#0D2B52] sm:text-[44px]">
              Our Models
            </h1>
            <p className="text-[15.5px] leading-relaxed text-[#526071]">
              Search by model code or colour, sort by price range, or select up to three models to compare side by side.
            </p>
          </div>
          <Link
            to="/compare"
            className="inline-flex w-fit items-center gap-2 rounded-[6px] border border-[#0D2B52] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0D2B52] hover:bg-[#EBF0F6]"
          >
            <Scale className="h-4 w-4 text-[#1456A0]" aria-hidden="true" />
            <span>Compare Models{compareIds.length ? ` (${compareIds.length})` : ''}</span>
          </Link>
        </div>

        {/* Clean Search & Sort Bar */}
        <div className="flex flex-col gap-3 rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, model name, or colour…"
              className="w-full rounded-[6px] border border-[#CBD5E1] bg-white py-2 pl-9 pr-9 text-[14px] text-[#0D2B52] placeholder:text-[#94A3B8] focus:border-[#1456A0] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0D2B52]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-[13px] text-[#526071]">
              {filtered.length} {filtered.length === 1 ? 'model' : 'models'}
            </span>
            <label className="flex items-center gap-2 text-[13px] text-[#526071]">
              <span className="sr-only">Sort models</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-[6px] border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] font-medium text-[#0D2B52]"
              >
                <option value="order">Catalogue order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[430px] animate-pulse rounded-[8px] border border-[#E2E8F0] bg-white" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white px-6 py-16 text-center">
            <h2 className="text-[18px] font-semibold text-[#0D2B52]">No matching models</h2>
            <p className="mt-1 text-[14px] text-[#526071]">
              Try a different search term or reset to browse all models.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 rounded-[6px] bg-[#0D2B52] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1456A0] cursor-pointer"
            >
              Show all models
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m, idx) => (
              <ModelCard
                key={m.id}
                model={m}
                onViewDetails={(model, el) => {
                  triggerRef.current = el;
                  setSelected(model);
                }}
                compared={compareIds.includes(m.id)}
                onToggleCompare={toggleCompare}
                priority={idx < 3}
              />
            ))}
          </div>
        )}
      </div>

      <QuickViewModal
        model={selected}
        settings={settings}
        onClose={() => setSelected(null)}
        compared={selected ? compareIds.includes(selected.id) : false}
        onToggleCompare={toggleCompare}
        returnFocusTo={triggerRef.current}
      />
    </div>
  );
}
