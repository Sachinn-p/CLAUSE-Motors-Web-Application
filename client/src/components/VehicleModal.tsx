import {
  type KeyboardEvent,
  type MouseEvent,
  type TouchEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import type { SiteSettings, Vehicle } from "../types/index.js";
import { SPEC_NAMES } from "../utils/constants.js";
import { formatPrice, imageSrc } from "../utils/format.js";
import { ContactActions } from "./ContactActions.js";

interface VehicleModalProps {
  vehicle: Vehicle | null;
  site: SiteSettings | null;
  live: boolean;
  onClose: () => void;
}

export function VehicleModal({ vehicle, site, live, onClose }: VehicleModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartRef = useRef<number | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    setPhotoIndex(0);
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (vehicle && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!vehicle && dialog.open) {
      dialog.close();
    }
  }, [vehicle]);

  const specRows = useMemo<Array<[string, string]>>(() => {
    if (!vehicle) return [];
    const values = vehicle.specs || {};
    const rows: Array<[string, string]> = [
      ["Brand", "CLAUSE"],
      ["Model number", vehicle.code],
      ["Vehicle type", vehicle.name],
    ];
    const labels = Array.from(new Set([...SPEC_NAMES, ...Object.keys(values)]));
    for (const label of labels) {
      const val = String(values[label] ?? "").trim();
      if (val) rows.push([label, val]);
      else if (!live) rows.push([label, "Pending"]);
    }
    return rows;
  }, [vehicle, live]);

  const images = vehicle?.images || [];
  const goTo = (index: number): void => {
    if (!images.length) return;
    setPhotoIndex((index + images.length) % images.length);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDialogElement>): void => {
    if (e.key === "ArrowLeft") goTo(photoIndex - 1);
    if (e.key === "ArrowRight") goTo(photoIndex + 1);
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>): void => {
    if (e.target === dialogRef.current) onClose();
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>): void => {
    touchStartRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>): void => {
    if (touchStartRef.current === null) return;
    const delta = touchStartRef.current - e.changedTouches[0].clientX;
    touchStartRef.current = null;
    if (Math.abs(delta) > 45) goTo(photoIndex + Math.sign(delta));
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-model-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      className="m-auto max-h-[92dvh] w-[calc(100%-1rem)] max-w-5xl overflow-y-auto rounded-[20px] border border-border-subtle bg-white p-0 text-navy shadow-2xl sm:w-[calc(100%-2rem)]"
    >
      <div className="sticky top-0 z-20 flex justify-end bg-gradient-to-b from-white via-white/90 to-transparent p-2.5 sm:p-3">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl text-navy shadow-md transition-colors hover:bg-mist sm:h-11 sm:w-11"
        >
          ×
        </button>
      </div>

      {vehicle && (
        <div className="-mt-12 grid grid-cols-1 gap-5 px-4 pt-12 pb-6 sm:px-6 md:grid-cols-2 md:gap-8 md:pb-8">
          <div>
            <div
              className="relative overflow-hidden rounded-2xl bg-mist"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={imageSrc(images[photoIndex] || images[0])}
                alt={`CLAUSE ${vehicle.code}`}
                className="block h-[240px] w-full bg-mist object-contain sm:h-[320px] md:h-[350px]"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => goTo(photoIndex - 1)}
                    className="absolute top-1/2 left-2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-navy shadow-md transition-colors hover:bg-lime sm:h-11 sm:w-11"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => goTo(photoIndex + 1)}
                    className="absolute top-1/2 right-2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-navy shadow-md transition-colors hover:bg-lime sm:h-11 sm:w-11"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((file, idx) => (
                  <button
                    key={file}
                    type="button"
                    aria-label={`Photo ${idx + 1}`}
                    aria-pressed={idx === photoIndex}
                    onClick={() => goTo(idx)}
                    className={`shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      idx === photoIndex
                        ? "border-green ring-2 ring-green/30"
                        : "border-transparent hover:border-border-strong"
                    }`}
                  >
                    <img
                      src={imageSrc(file)}
                      alt=""
                      className="block h-13 w-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <span className="eyebrow">{vehicle.name}</span>
            <h2
              id="modal-model-title"
              className="mt-1 mb-2 text-2xl font-bold tracking-[-0.04em] sm:text-3xl"
            >
              CLAUSE {vehicle.code}
            </h2>
            <strong className="text-lg font-bold text-navy">{formatPrice(vehicle)}</strong>
            {vehicle.description && (
              <p className="mt-3 break-words text-muted">{vehicle.description}</p>
            )}

            <h3 className="mt-6 mb-2 text-lg font-bold tracking-tight">
              Vehicle specifications
            </h3>
            <table
              className="w-full border-collapse text-left text-[13px] sm:text-sm"
              aria-label="Vehicle specifications"
            >
              <tbody>
                {specRows.map(([label, value]) => (
                  <tr key={label} className="border-b border-[#e3eaec]">
                    <th
                      scope="row"
                      className="w-[46%] py-2.5 pr-3 font-semibold text-muted break-words"
                    >
                      {label}
                    </th>
                    <td className="py-2.5 break-words text-navy">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {site && (
              <div className="mt-6">
                <h3 className="mb-3 text-lg font-bold tracking-tight">Contact dealer</h3>
                <ContactActions site={site} fullWidthOnMobile />
              </div>
            )}

            <Link
              className="mt-4 inline-block text-sm font-bold text-navy underline hover:text-green"
              to="/contact"
              onClick={onClose}
            >
              Contact us →
            </Link>
          </div>
        </div>
      )}
    </dialog>
  );
}
