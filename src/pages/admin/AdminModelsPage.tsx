import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, ArrowUp, ArrowDown, Trash2, Edit3, ImageOff, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import type { ModelStatus, RickshawModel } from '../../../shared/types.js';
import { formatPriceRange, getCoverImage } from '../../../shared/format.js';
import { useStore } from '../../context/StoreContext.js';
import { GalleryViewer } from '../../components/GalleryViewer.js';

const STATUS_BADGE: Record<ModelStatus, { label: string; cls: string }> = {
  published: { label: 'Published', cls: 'bg-[#EDF6EE] text-[#237A2C]' },
  hold: { label: 'Hold · Review', cls: 'bg-[#FEF6E7] text-[#9A5B06]' },
  draft: { label: 'Draft', cls: 'bg-[#EBF0F6] text-[#526071]' },
};

export function AdminModelsPage() {
  const { refreshPublic } = useStore();
  const [models, setModels] = useState<RickshawModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ModelStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<RickshawModel | null>(null);
  const [galleryTarget, setGalleryTarget] = useState<RickshawModel | null>(null);

  const load = async () => {
    try {
      setError('');
      const res = await api.getAdminOverview();
      setModels(res.models);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load models.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.finish.toLowerCase().includes(q)
      );
    });
  }, [models, query, statusFilter]);

  const move = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= models.length) return;
    const next = [...models];
    const [item] = next.splice(idx, 1);
    next.splice(targetIdx, 0, item);
    setModels(next);
    try {
      const res = await api.reorderModels(next.map((m) => m.id));
      setModels(res.models);
      await refreshPublic();
      flash('Display order updated');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reorder models.');
      await load();
    }
  };

  const quickToggleStatus = async (m: RickshawModel) => {
    const nextStatus: ModelStatus = m.status === 'published' ? 'hold' : 'published';
    try {
      const { model: updated } = await api.updateModel(m.id, {
        code: m.code,
        name: m.name,
        category: m.category,
        finish: m.finish,
        status: nextStatus,
        sortOrder: m.sortOrder,
        priceMin: m.priceMin,
        priceMax: m.priceMax,
        priceNote: m.priceNote,
        shortDescription: m.shortDescription,
        description: m.description,
        images: m.images,
        specs: m.specs,
        internalNotes: m.internalNotes,
      });
      setModels((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      await refreshPublic();
      flash(`${updated.code} set to ${STATUS_BADGE[updated.status].label}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteModel(deleteTarget.id);
      setModels((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      await refreshPublic();
      flash(`Deleted ${deleteTarget.code}`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete model.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#0D2B52]">Models Catalogue</h1>
          <p className="mt-1 text-[14px] text-[#526071]">
            Edit prices, upload photos, fill specifications, and reorder how models appear to customers.
          </p>
        </div>
        <Link
          to="/admin/models/new"
          className="inline-flex w-fit items-center gap-1.5 rounded-[6px] bg-[#237A2C] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6222]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Model</span>
        </Link>
      </div>

      {toast && (
        <div role="status" className="rounded-[8px] border border-[#237A2C]/30 bg-[#EDF6EE] px-4 py-2.5 text-[13.5px] font-medium text-[#237A2C]">
          {toast}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-[8px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13.5px] text-red-800">
          {error}
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-[10px] border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by code or finish…"
            className="w-full rounded-[6px] border border-[#CBD5E1] py-2 pl-9 pr-3 text-[14px] text-[#0D2B52]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'published', 'hold', 'draft'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-[6px] px-3 py-1.5 text-[13px] font-medium capitalize cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#0D2B52] text-white'
                  : 'bg-[#F4F7FA] text-[#526071] hover:text-[#0D2B52]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-[10px] border border-[#E2E8F0] bg-white">
        {loading ? (
          <div className="p-8 text-[14px] text-[#526071]">Loading catalogue…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-[14px] text-[#526071]">No models match your filter.</div>
        ) : (
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-semibold text-[#526071]">
              <tr>
                <th className="px-4 py-3 w-20">Order</th>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3">Price Range</th>
                <th className="px-4 py-3">Gallery</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[14px]">
              {filtered.map((m) => {
                const fullIdx = models.findIndex((x) => x.id === m.id);
                const cover = getCoverImage(m);
                const badge = STATUS_BADGE[m.status];
                const canReorder = !query && statusFilter === 'all';
                return (
                  <tr key={m.id} className="hover:bg-[#F8FAFC]/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="price-mono w-5 text-[12px] text-[#526071]">{fullIdx + 1}</span>
                        {canReorder && (
                          <div className="flex flex-col">
                            <button
                              type="button"
                              disabled={fullIdx === 0}
                              onClick={() => move(fullIdx, -1)}
                              aria-label={`Move ${m.code} up`}
                              className="p-0.5 text-[#526071] hover:text-[#0D2B52] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={fullIdx === models.length - 1}
                              onClick={() => move(fullIdx, 1)}
                              aria-label={`Move ${m.code} down`}
                              className="p-0.5 text-[#526071] hover:text-[#0D2B52] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-[#F4F7FA] flex items-center justify-center">
                          {cover ? (
                            <img src={cover.url} alt="" className="h-full w-full object-contain" />
                          ) : (
                            <ImageOff className="h-4 w-4 text-[#94A3B8]" />
                          )}
                        </div>
                        <div>
                          <Link
                            to={`/admin/models/${m.id}`}
                            className="font-semibold text-[#0D2B52] hover:text-[#1456A0]"
                          >
                            {m.name}
                          </Link>
                          <div className="flex items-center gap-2 text-[12px] text-[#526071]">
                            <span className="price-mono text-[#1456A0]">{m.code}</span>
                            <span>· {m.finish || 'No finish set'}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 price-mono text-[13.5px] text-[#1E293B]">
                      {formatPriceRange(m.priceMin, m.priceMax)}
                    </td>

                    <td className="px-4 py-3">
                      {m.images.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setGalleryTarget(m)}
                          className="group flex flex-col items-start gap-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-1">
                            {m.images.slice(0, 4).map((img) => (
                              <img
                                key={img.id}
                                src={img.url}
                                alt={img.viewLabel || m.code}
                                title={img.viewLabel || m.code}
                                className="h-8 w-11 rounded-[4px] border border-[#E2E8F0] object-cover group-hover:border-[#0D2B52]"
                              />
                            ))}
                            {m.images.length > 4 && (
                              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-[4px] bg-[#EBF0F6] px-1 text-[11px] font-semibold text-[#0D2B52]">
                                +{m.images.length - 4}
                              </span>
                            )}
                          </div>
                          <span className="text-[11.5px] font-medium text-[#1456A0] group-hover:underline">
                            View all {m.images.length} {m.images.length === 1 ? 'view' : 'views'}
                          </span>
                        </button>
                      ) : (
                        <span className="font-medium text-[#9A5B06]">None uploaded</span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => quickToggleStatus(m)}
                        title="Click to toggle Published / Hold"
                        className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium cursor-pointer ${badge.cls}`}
                      >
                        {badge.label}
                      </button>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/models/${m.id}`}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[#E2E8F0] px-3 py-1.5 text-[13px] font-semibold text-[#1456A0] hover:bg-[#F4F7FA]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(m)}
                          aria-label={`Delete ${m.code}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#526071] hover:border-red-300 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* All Views Preview Modal */}
      {galleryTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E3A]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setGalleryTarget(null);
          }}
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <div className="price-mono text-[12px] font-medium text-[#1456A0]">{galleryTarget.code}</div>
                <h2 className="text-[20px] font-bold text-[#0D2B52]">
                  {galleryTarget.name} — All Views ({galleryTarget.images.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGalleryTarget(null)}
                aria-label="Close gallery preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#0D2B52] hover:bg-[#F4F7FA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <GalleryViewer
                images={galleryTarget.images}
                modelName={galleryTarget.name}
                resetKey={galleryTarget.id}
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E3A]/60 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-[12px] border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-xl">
            <h2 className="text-[20px] font-bold text-[#0D2B52]">Delete {deleteTarget.name}?</h2>
            <p className="text-[14px] text-[#526071]">
              This removes the listing (<span className="price-mono">{deleteTarget.code}</span>) from the catalogue immediately. If you only want to hide it temporarily, set its status to Hold instead.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-[6px] border border-[#E2E8F0] px-4 py-2 text-[14px] font-medium text-[#1E293B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-[6px] bg-red-700 px-4 py-2 text-[14px] font-semibold text-white hover:bg-red-800 cursor-pointer"
              >
                Delete Model
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
