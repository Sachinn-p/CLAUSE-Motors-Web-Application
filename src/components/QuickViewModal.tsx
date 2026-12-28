import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Phone, MessageCircle, ArrowUpRight, Scale, Check } from 'lucide-react';
import type { BusinessSettings, RickshawModel } from '../../shared/types.js';
import {
  formatPriceRange,
  getModelEnquiryText,
  getPopulatedSpecs,
  getTelUrl,
  getWhatsappUrl,
} from '../../shared/format.js';
import { GalleryViewer } from './GalleryViewer.js';

interface QuickViewModalProps {
  model: RickshawModel | null;
  settings: BusinessSettings | null;
  onClose: () => void;
  compared: boolean;
  onToggleCompare: (id: string) => void;
  returnFocusTo: HTMLElement | null;
}

export function QuickViewModal({
  model,
  settings,
  onClose,
  compared,
  onToggleCompare,
  returnFocusTo,
}: QuickViewModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!model) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (returnFocusTo && typeof returnFocusTo.focus === 'function') {
        setTimeout(() => returnFocusTo.focus(), 0);
      }
    };
  }, [model, onClose, returnFocusTo]);

  if (!model) return null;

  const specs = getPopulatedSpecs(model.specs);
  const priceText = formatPriceRange(model.priceMin, model.priceMax);
  const phoneDisplay = settings?.phoneDisplay ?? '+91 70472 89488';
  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';
  const waHref = settings
    ? getWhatsappUrl(settings, getModelEnquiryText(model))
    : `https://wa.me/917047289488?text=${encodeURIComponent(getModelEnquiryText(model))}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091E3A]/60 p-3 sm:p-6 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="font-medium text-[#526071]">{model.category}</span>
              <span className="price-mono rounded bg-[#F4F7FA] px-1.5 py-0.5 font-medium text-[#1456A0]">
                {model.code}
              </span>
            </div>
            <h2 id="quick-view-title" className="truncate text-[22px] font-bold text-[#0D2B52]">
              {model.name}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${model.name} details`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#0D2B52] hover:bg-[#F4F7FA] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <GalleryViewer images={model.images} modelName={model.name} resetKey={model.id} />
            </div>

            <div className="flex flex-col gap-5 lg:col-span-5">
              <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] p-4">
                <div className="text-[12px] font-medium text-[#526071]">Indicative price range</div>
                <div className="price-mono mt-1 text-[22px] font-semibold text-[#0D2B52]">
                  {priceText}
                </div>
                {model.priceNote && (
                  <p className="mt-1 text-[12px] leading-snug text-[#526071]">{model.priceNote}</p>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-[14px] font-semibold text-[#0D2B52]">Overview</h3>
                <p className="text-[14px] leading-relaxed text-[#526071]">
                  {model.description || model.shortDescription}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-[14px] font-semibold text-[#0D2B52]">Confirmed specifications</h3>
                {specs.length > 0 ? (
                  <dl className="divide-y divide-[#E2E8F0] rounded-[8px] border border-[#E2E8F0]">
                    {specs.map((row) => (
                      <div key={row.key} className="flex items-start justify-between gap-4 px-3.5 py-2.5 text-[13px]">
                        <dt className="text-[#526071]">{row.label}</dt>
                        <dd className="text-right font-medium text-[#0D2B52]">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] px-3.5 py-3 text-[13px] text-[#526071]">
                    Contact our Kulpi showroom on {phoneDisplay} for full battery, range, motor, and warranty specifications.
                  </p>
                )}
              </div>

              <div className="mt-auto space-y-2.5 pt-2">
                <div className="grid grid-cols-1 gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] bg-[#237A2C] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6222]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Open WhatsApp</span>
                  </a>
                  <a
                    href={phoneHref}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] border border-[#0D2B52] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA]"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Call {phoneDisplay}</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCompare(model.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-[6px] border px-3 py-2 text-[13px] font-medium cursor-pointer ${
                      compared
                        ? 'border-[#1456A0] bg-[#1456A0]/10 text-[#1456A0]'
                        : 'border-[#E2E8F0] text-[#526071] hover:border-[#0D2B52] hover:text-[#0D2B52]'
                    }`}
                  >
                    {compared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                    <span>{compared ? 'In Compare' : 'Compare'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/contact', { state: { modelCode: model.code } });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-[#E2E8F0] px-3 py-2 text-[13px] font-medium text-[#0D2B52] hover:bg-[#F4F7FA] cursor-pointer"
                  >
                    <span>Contact Us</span>
                  </button>
                </div>

                <Link
                  to={`/models/${model.id}`}
                  onClick={onClose}
                  className="inline-flex w-full items-center justify-center gap-1.5 pt-1 text-[13px] font-medium text-[#1456A0] hover:underline"
                >
                  <span>Open full model page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
