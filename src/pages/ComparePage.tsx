import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import { SPEC_FIELDS, type RickshawModel } from '../../shared/types.js';
import {
  formatPriceRange,
  getModelEnquiryText,
  getTelUrl,
  getWhatsappUrl,
} from '../../shared/format.js';
import { GalleryViewer } from '../components/GalleryViewer.js';

export function ComparePage() {
  const { settings, models, compareIds, toggleCompare, clearCompare } = useStore();
  const [viewsModalModel, setViewsModalModel] = useState<RickshawModel | null>(null);

  const selected = compareIds
    .map((id) => models.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const available = models.filter((m) => !compareIds.includes(m.id));

  const populatedSpecKeys = SPEC_FIELDS.filter((f) =>
    selected.some((m) => m.specs[f.key]?.trim().length > 0)
  );

  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';

  return (
    <div className="min-h-[calc(100vh-200px)] bg-[#F5F7FA] py-10 sm:py-14">
      <div className="clause-container space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-[34px] font-bold tracking-[-0.025em] text-[#0D2B52] sm:text-[42px]">
              Compare Models
            </h1>
            <p className="text-[15.5px] text-[#526071]">
              Select up to three CLAUSE models to compare price ranges, browse all photo views, and review specifications side by side.
            </p>
          </div>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="w-fit rounded-[6px] border border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-medium text-[#526071] hover:text-[#0D2B52] cursor-pointer"
            >
              Clear comparison
            </button>
          )}
        </div>

        {/* Add model chips */}
        {selected.length < 3 && available.length > 0 && (
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-4">
            <div className="mb-2.5 text-[13px] font-medium text-[#526071]">
              Add a model ({selected.length}/3 selected):
            </div>
            <div className="flex flex-wrap gap-2">
              {available.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleCompare(m.id)}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-1.5 text-[13px] font-medium text-[#0D2B52] hover:border-[#0D2B52] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#1456A0]" aria-hidden="true" />
                  <span className="price-mono">{m.code}</span>
                  <span className="text-[#526071]">· {m.finish}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {selected.length === 0 ? (
          <div className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-white px-6 py-16 text-center">
            <h2 className="text-[20px] font-semibold text-[#0D2B52]">No models selected yet</h2>
            <p className="text-[14px] text-[#526071]">
              Pick models from the bar above or click the compare button on any card in Our Models.
            </p>
            <Link
              to="/models"
              className="mt-2 inline-flex rounded-[6px] bg-[#0D2B52] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1456A0]"
            >
              Browse Our Models
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[10px] border border-[#E2E8F0] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="w-44 bg-[#F8FAFC] p-4 align-top text-[13px] font-semibold text-[#526071]">
                    Model
                  </th>
                  {selected.map((m) => (
                    <th key={m.id} className="w-[34%] border-l border-[#E2E8F0] p-4 align-top font-normal">
                      <div className="mb-3 flex items-start justify-between gap-2">
                        <div>
                          <div className="price-mono text-[12px] font-medium text-[#1456A0]">{m.code}</div>
                          <div className="font-[var(--font-display)] text-[19px] font-bold text-[#0D2B52]">
                            {m.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompare(m.id)}
                          aria-label={`Remove ${m.code}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E2E8F0] text-[#526071] hover:text-[#0D2B52] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <GalleryViewer
                        images={m.images}
                        modelName={m.name}
                        resetKey={m.id}
                        aspectClass="aspect-[4/3]"
                        compact
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[14px]">
                <tr>
                  <th className="bg-[#F8FAFC] p-4 font-medium text-[#526071]">Price range</th>
                  {selected.map((m) => (
                    <td key={m.id} className="border-l border-[#E2E8F0] p-4 price-mono font-semibold text-[#0D2B52]">
                      {formatPriceRange(m.priceMin, m.priceMax)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-[#F8FAFC] p-4 font-medium text-[#526071]">Finish</th>
                  {selected.map((m) => (
                    <td key={m.id} className="border-l border-[#E2E8F0] p-4 text-[#1E293B]">
                      {m.finish || 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-[#F8FAFC] p-4 align-top font-medium text-[#526071]">All views</th>
                  {selected.map((m) => (
                    <td key={m.id} className="border-l border-[#E2E8F0] p-4 align-top">
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          {m.images.map((img) => (
                            <button
                              key={img.id}
                              type="button"
                              onClick={() => setViewsModalModel(m)}
                              className="flex flex-col items-center gap-1 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-1 hover:border-[#0D2B52] cursor-pointer"
                            >
                              <img
                                src={img.url}
                                alt={img.viewLabel || m.name}
                                className="h-12 w-16 rounded-[4px] object-cover"
                              />
                              <span className="max-w-16 truncate text-[11px] font-medium text-[#475569]">
                                {img.viewLabel || 'View'}
                              </span>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setViewsModalModel(m)}
                          className="text-[12.5px] font-semibold text-[#1456A0] hover:underline cursor-pointer"
                        >
                          View all {m.images.length} {m.images.length === 1 ? 'photo' : 'photos'} full size
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>

                {populatedSpecKeys.map((field) => (
                  <tr key={field.key}>
                    <th className="bg-[#F8FAFC] p-4 font-medium text-[#526071]">{field.label}</th>
                    {selected.map((m) => (
                      <td key={m.id} className="border-l border-[#E2E8F0] p-4 text-[#1E293B]">
                        {m.specs[field.key]?.trim() || <span className="text-[#94A3B8]">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}

                <tr>
                  <th className="bg-[#F8FAFC] p-4 font-medium text-[#526071]">Actions</th>
                  {selected.map((m) => {
                    const waHref = settings
                      ? getWhatsappUrl(settings, getModelEnquiryText(m))
                      : `https://wa.me/917047289488?text=${encodeURIComponent(getModelEnquiryText(m))}`;
                    return (
                      <td key={m.id} className="border-l border-[#E2E8F0] p-4">
                        <div className="flex flex-col gap-2">
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#237A2C] px-3 py-2 text-[13px] font-semibold text-white hover:bg-[#1B6222]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Ask on WhatsApp</span>
                          </a>
                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={phoneHref}
                              className="inline-flex items-center justify-center gap-1 rounded-[6px] border border-[#0D2B52] px-2.5 py-1.5 text-[12px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA]"
                            >
                              <Phone className="h-3 w-3" aria-hidden="true" />
                              <span>Call</span>
                            </a>
                            <Link
                              to={`/models/${m.id}`}
                              className="inline-flex items-center justify-center rounded-[6px] border border-[#E2E8F0] px-2.5 py-1.5 text-[12px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA]"
                            >
                              Details
                            </Link>
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[12.5px] text-[#526071]">
          Click any photo or thumbnail to inspect all views full size. Additional battery, range, and motor details can be confirmed directly with our showroom team.
        </p>
      </div>

      {/* All Views Modal */}
      {viewsModalModel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E3A]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`All views for ${viewsModalModel.name}`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setViewsModalModel(null);
          }}
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <div className="price-mono text-[12px] font-medium text-[#1456A0]">{viewsModalModel.code}</div>
                <h2 className="text-[20px] font-bold text-[#0D2B52]">
                  {viewsModalModel.name} — All Views ({viewsModalModel.images.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewsModalModel(null)}
                aria-label="Close all views"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#0D2B52] hover:bg-[#F4F7FA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <GalleryViewer
                images={viewsModalModel.images}
                modelName={viewsModalModel.name}
                resetKey={viewsModalModel.id}
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
