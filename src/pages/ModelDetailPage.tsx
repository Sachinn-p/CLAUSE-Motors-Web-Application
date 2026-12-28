import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MessageCircle, Scale, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import { api } from '../lib/api.js';
import type { RickshawModel } from '../../shared/types.js';
import {
  formatPriceRange,
  getModelEnquiryText,
  getPopulatedSpecs,
  getTelUrl,
  getWhatsappUrl,
} from '../../shared/format.js';
import { GalleryViewer } from '../components/GalleryViewer.js';
import { ModelCard } from '../components/ModelCard.js';

export function ModelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { settings, models, compareIds, toggleCompare } = useStore();
  const [model, setModel] = useState<RickshawModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    if (!id) return;
    setLoading(true);
    setNotFound(false);
    const cached = models.find((m) => m.id === id);
    if (cached) {
      setModel(cached);
      setLoading(false);
      return;
    }
    api
      .getModel(id)
      .then((res) => {
        if (active) setModel(res.model);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, models]);

  if (loading) {
    return (
      <div className="clause-container py-16">
        <div className="h-[460px] animate-pulse rounded-[12px] bg-[#F4F7FA]" />
      </div>
    );
  }

  if (notFound || !model) {
    return (
      <div className="clause-container py-20 text-center space-y-4">
        <h1 className="text-[30px] font-bold text-[#0D2B52]">Model not found</h1>
        <p className="text-[15px] text-[#526071]">
          This listing may have been unpublished or moved. Browse our current published models instead.
        </p>
        <Link
          to="/models"
          className="inline-flex rounded-[6px] bg-[#0D2B52] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1456A0]"
        >
          Back to Our Models
        </Link>
      </div>
    );
  }

  const specs = getPopulatedSpecs(model.specs);
  const priceText = formatPriceRange(model.priceMin, model.priceMax);
  const phoneDisplay = settings?.phoneDisplay ?? '+91 70472 89488';
  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';
  const waHref = settings
    ? getWhatsappUrl(settings, getModelEnquiryText(model))
    : `https://wa.me/917047289488?text=${encodeURIComponent(getModelEnquiryText(model))}`;
  const compared = compareIds.includes(model.id);
  const related = models.filter((m) => m.id !== model.id).slice(0, 3);

  return (
    <div className="bg-white">
      <div className="border-b border-[#E2E8F0] bg-[#F4F7FA]">
        <div className="clause-container py-4">
          <Link
            to="/models"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#526071] hover:text-[#0D2B52]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Our Models</span>
          </Link>
        </div>
      </div>

      <section className="clause-container py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <GalleryViewer images={model.images} modelName={model.name} resetKey={model.id} aspectClass="aspect-[4/3]" />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="font-medium text-[#526071]">{model.category}</span>
                <span className="price-mono rounded bg-[#F4F7FA] px-2 py-0.5 font-medium text-[#1456A0]">
                  {model.code}
                </span>
              </div>
              <h1 className="text-[34px] font-bold tracking-[-0.025em] text-[#0D2B52] sm:text-[40px]">
                {model.name}
              </h1>
              {model.finish && <p className="text-[15px] text-[#526071]">{model.finish}</p>}
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F4F7FA] p-5">
              <div className="text-[12px] font-medium text-[#526071]">Indicative showroom price range</div>
              <div className="price-mono mt-1 text-[26px] font-semibold text-[#0D2B52]">{priceText}</div>
              {model.priceNote && <p className="mt-1.5 text-[13px] text-[#526071]">{model.priceNote}</p>}
            </div>

            <p className="text-[15px] leading-[1.65] text-[#1E293B]">
              {model.description || model.shortDescription}
            </p>

            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] bg-[#237A2C] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#1B6222]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Open WhatsApp</span>
                </a>
                <a
                  href={phoneHref}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] border border-[#0D2B52] bg-white px-5 py-3 text-[14px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#1456A0]" aria-hidden="true" />
                  <span>Call {phoneDisplay}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => toggleCompare(model.id)}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-[6px] border px-4 py-2.5 text-[13.5px] font-semibold cursor-pointer ${
                  compared
                    ? 'border-[#1456A0] bg-[#1456A0]/10 text-[#1456A0]'
                    : 'border-[#E2E8F0] text-[#0D2B52] hover:bg-[#F4F7FA]'
                }`}
              >
                {compared ? <Check className="h-4 w-4" /> : <Scale className="h-4 w-4" />}
                <span>{compared ? 'Added to Compare' : 'Add to Side-by-Side Compare'}</span>
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <h2 className="text-[18px] font-bold text-[#0D2B52]">Confirmed specifications</h2>
              {specs.length > 0 ? (
                <dl className="divide-y divide-[#E2E8F0] rounded-[10px] border border-[#E2E8F0]">
                  {specs.map((row) => (
                    <div key={row.key} className="flex items-start justify-between gap-4 px-4 py-3 text-[14px]">
                      <dt className="text-[#526071]">{row.label}</dt>
                      <dd className="text-right font-medium text-[#0D2B52]">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] p-4 text-[14px] leading-relaxed text-[#526071]">
                  Call or WhatsApp {phoneDisplay} for battery capacity, range, motor power, seating, and warranty details for {model.name}.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-[#E2E8F0] bg-[#F4F7FA] py-14">
          <div className="clause-container space-y-6">
            <h2 className="text-[26px] font-bold text-[#0D2B52]">More models to consider</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((m) => (
                <ModelCard
                  key={m.id}
                  model={m}
                  onViewDetails={(item) => navigate(`/models/${item.id}`)}
                  compared={compareIds.includes(m.id)}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
