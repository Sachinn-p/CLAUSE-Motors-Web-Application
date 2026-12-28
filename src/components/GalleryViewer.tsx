import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Maximize2, X } from 'lucide-react';
import type { ModelImage } from '../../shared/types.js';

interface GalleryViewerProps {
  images: ModelImage[];
  modelName: string;
  resetKey?: string;
  aspectClass?: string;
  compact?: boolean;
}

export function GalleryViewer({
  images,
  modelName,
  resetKey,
  aspectClass = 'aspect-[4/3]',
  compact = false,
}: GalleryViewerProps) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setIndex(0);
    setLightboxOpen(false);
  }, [resetKey, images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxOpen(false);
      } else if (images.length > 1 && e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((i) => (i - 1 + images.length) % images.length);
      } else if (images.length > 1 && e.key === 'ArrowRight') {
        e.preventDefault();
        setIndex((i) => (i + 1) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, images.length]);

  if (images.length === 0) {
    return (
      <div
        className={`flex ${aspectClass} w-full flex-col items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] p-6 text-center`}
      >
        <ImageOff className="mb-2 h-6 w-6 text-[#94A3B8]" aria-hidden="true" />
        <p className="text-[13px] font-medium text-[#526071]">No image uploaded</p>
      </div>
    );
  }

  const safeIdx = Math.min(index, images.length - 1);
  const current = images[safeIdx];
  const hasMultiple = images.length > 1;

  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setIndex((i) => (i + 1) % images.length);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!hasMultiple) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
  };

  return (
    <>
      <div
        className={compact ? 'space-y-2' : 'space-y-3'}
        onKeyDown={onKeyDown}
        tabIndex={hasMultiple ? 0 : -1}
        aria-label={`${modelName} image gallery`}
      >
        <div
          className={`group relative ${aspectClass} w-full overflow-hidden rounded-[8px] border border-[#E2E8F0] bg-[#EEF2F6] flex items-center justify-center select-none`}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (!hasMultiple || touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            if (Math.abs(delta) > 40) {
              if (delta > 0) prev();
              else next();
            }
            touchStartX.current = null;
          }}
        >
          <img
            src={current.url}
            alt={current.alt || `${modelName} view ${safeIdx + 1}`}
            className="h-full w-full object-cover object-center cursor-zoom-in"
            onClick={() => setLightboxOpen(true)}
          />

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Enlarge ${modelName} ${current.viewLabel || 'photo'}`}
            title="View full size"
            className={`absolute right-2.5 top-2.5 inline-flex items-center justify-center rounded-[6px] border border-[#E2E8F0] bg-white/95 text-[#0D2B52] shadow-xs transition-opacity hover:bg-white cursor-pointer ${
              compact ? 'h-7 w-7 opacity-90 sm:opacity-0 sm:group-hover:opacity-100' : 'h-8 w-8'
            }`}
          >
            <Maximize2 className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          </button>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous image"
                className={`absolute top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#0D2B52] shadow-sm hover:bg-white transition-colors cursor-pointer ${
                  compact ? 'left-2 h-7 w-7' : 'left-3 h-9 w-9'
                }`}
              >
                <ChevronLeft className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next image"
                className={`absolute top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#0D2B52] shadow-sm hover:bg-white transition-colors cursor-pointer ${
                  compact ? 'right-2 h-7 w-7' : 'right-3 h-9 w-9'
                }`}
              >
                <ChevronRight className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
              </button>
            </>
          )}

          <div
            className={`absolute bottom-2.5 right-2.5 rounded-[5px] bg-[#0D2B52]/85 font-medium text-white backdrop-blur-sm ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]'
            }`}
          >
            {current.viewLabel || 'View'} {hasMultiple ? `· ${safeIdx + 1}/${images.length}` : ''}
          </div>
        </div>
      </div>

      {/* Full-size Lightbox showing all views */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-[#091E3A]/92 p-4 sm:p-6 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${modelName} full view gallery`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="flex items-center justify-between gap-4 pb-3 text-white">
            <div className="min-w-0">
              <div className="font-[var(--font-display)] text-[18px] font-bold truncate">
                {modelName}
              </div>
              <div className="text-[13px] text-slate-300">
                {current.viewLabel || `View ${safeIdx + 1}`} · {safeIdx + 1} of {images.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full view"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-white/25 text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center min-h-0">
            <img
              src={current.url}
              alt={current.alt || `${modelName} view ${safeIdx + 1}`}
              className="max-h-full max-w-full rounded-[8px] object-contain"
            />
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous view"
                  className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#091E3A]/80 text-white hover:bg-[#0D2B52] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next view"
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#091E3A]/80 text-white hover:bg-[#0D2B52] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {hasMultiple && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`flex flex-col items-center gap-1 rounded-[6px] border-2 p-0.5 transition-colors cursor-pointer ${
                    i === safeIdx ? 'border-white bg-white/10' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.viewLabel || `View ${i + 1}`}
                    className="h-14 w-20 rounded-[4px] object-cover"
                  />
                  <span className="max-w-20 truncate text-[11px] text-slate-200 pb-0.5">
                    {img.viewLabel || `View ${i + 1}`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
