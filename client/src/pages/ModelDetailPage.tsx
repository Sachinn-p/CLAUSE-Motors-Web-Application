import { type TouchEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "../components/Layout.js";
import { OfferModal } from "../components/OfferModal.js";
import { useSite } from "../context/SiteContext.js";
import { DEFAULT_DESCRIPTION, SPEC_NAMES } from "../utils/constants.js";
import { formatPrice, imageSrc, useDocumentMeta } from "../utils/format.js";

const DESCRIPTION_PREVIEW_LENGTH = 150;

export function ModelDetailPage() {
  const { modelId = "" } = useParams();
  const { site, vehicles, loading, error } = useSite();
  const touchStartRef = useRef<number | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const vehicle = useMemo(
    () => vehicles.find((v) => v.id === modelId) || null,
    [vehicles, modelId],
  );

  const images = vehicle?.images || [];
  const primaryImage = images[0] ? imageSrc(images[0]) : undefined;

  useDocumentMeta(
    vehicle ? `CLAUSE ${vehicle.code}` : loading ? "Loading model" : "Model not found",
    vehicle?.description || DEFAULT_DESCRIPTION,
    { image: primaryImage },
  );

  useEffect(() => {
    setPhotoIndex(0);
    setDescExpanded(false);
    setOfferOpen(false);
    window.scrollTo(0, 0);
  }, [modelId]);

  useEffect(() => {
    if (images.length <= 1 || offerOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "ArrowLeft") {
        setPhotoIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setPhotoIndex((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [images.length, offerOpen]);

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
      rows.push([label, val || "Pending"]);
    }
    return rows;
  }, [vehicle]);

  const highlights = useMemo(() => {
    if (!vehicle) return [];
    const chips: Array<{ label: string; icon?: "range" | "seats" }> = [];
    const range = String(vehicle.specs?.["Range per charge (km)"] ?? "").trim();
    if (range) chips.push({ label: `${range} /charge`, icon: "range" });
    chips.push({ label: "CLAUSE" });
    const seats = String(vehicle.specs?.["Seats"] ?? "").trim();
    if (seats) chips.push({ label: `${seats} Seats`, icon: "seats" });
    return chips;
  }, [vehicle]);

  const goTo = (index: number): void => {
    if (!images.length) return;
    setPhotoIndex((index + images.length) % images.length);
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

  const handleShare = async (): Promise<void> => {
    if (!vehicle) return;
    const url = window.location.href;
    const shareData = { title: `CLAUSE ${vehicle.code}`, url };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share failed; fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const fullDescription = vehicle
    ? vehicle.description ||
      `CLAUSE ${vehicle.code} ${vehicle.name} price ranges between ${formatPrice(vehicle)}. Contact our dealer for the latest offers, financing, and on-road pricing.`
    : "";
  const isLongDescription = fullDescription.length > DESCRIPTION_PREVIEW_LENGTH;
  const shownDescription =
    isLongDescription && !descExpanded
      ? `${fullDescription.slice(0, DESCRIPTION_PREVIEW_LENGTH).trimEnd()} ...`
      : fullDescription;

  return (
    <Layout>
      <section className="py-7 sm:py-10 lg:py-12">
        <Link
          to="/models"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-navy transition-colors hover:text-green"
        >
          <span aria-hidden="true">←</span> Back to models
        </Link>

        {error && (
          <div
            className="mt-5 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm font-semibold text-danger"
            role="alert"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div
            className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10"
            aria-busy="true"
            aria-label="Loading model details"
          >
            <div className="h-[320px] animate-shimmer rounded-[20px] bg-[linear-gradient(90deg,var(--color-mist)_25%,#e5eeec_50%,var(--color-mist)_75%)] bg-[length:200%_100%] sm:h-[400px] motion-reduce:animate-none" />
            <div className="space-y-4">
              <div className="h-9 w-64 animate-shimmer rounded bg-[linear-gradient(90deg,var(--color-mist)_25%,#e5eeec_50%,var(--color-mist)_75%)] bg-[length:200%_100%] motion-reduce:animate-none" />
              <div className="h-20 w-full animate-shimmer rounded bg-[linear-gradient(90deg,var(--color-mist)_25%,#e5eeec_50%,var(--color-mist)_75%)] bg-[length:200%_100%] motion-reduce:animate-none" />
              <div className="h-12 w-full animate-shimmer rounded-xl bg-[linear-gradient(90deg,var(--color-mist)_25%,#e5eeec_50%,var(--color-mist)_75%)] bg-[length:200%_100%] motion-reduce:animate-none" />
            </div>
          </div>
        ) : !vehicle ? (
          <div className="mt-8 rounded-[20px] border border-dashed border-border-strong bg-mist px-6 py-14 text-center">
            <span className="eyebrow">404</span>
            <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-navy sm:text-4xl">
              Model not found
            </h1>
            <p className="mt-2 mb-6 text-muted">
              This electric rickshaw model does not exist or is no longer available.
            </p>
            <Link className="btn-primary" to="/models">
              Browse all models →
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-7 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] md:gap-10 lg:gap-12">
              <div>
                <div
                  className="relative overflow-hidden rounded-[20px] border border-border-subtle bg-mist"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <span
                    title="Electric vehicle"
                    className="absolute top-3.5 left-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-green bg-white text-green shadow-sm"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                    >
                      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
                    </svg>
                  </span>

                  <button
                    type="button"
                    aria-label={copied ? "Link copied" : "Share model"}
                    title={copied ? "Link copied!" : "Share"}
                    onClick={() => void handleShare()}
                    className="absolute top-3.5 right-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-md transition-colors hover:bg-lime"
                  >
                    {copied ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        className="h-4.5 w-4.5 text-green"
                      >
                        <path
                          d="m5 12.5 4.5 4.5L19 7.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4.5 w-4.5"
                      >
                        <circle cx="18" cy="5.5" r="2.5" />
                        <circle cx="6" cy="12" r="2.5" />
                        <circle cx="18" cy="18.5" r="2.5" />
                        <path d="m8.2 10.7 7.6-4M8.2 13.3l7.6 4" />
                      </svg>
                    )}
                  </button>

                  <img
                    src={imageSrc(images[photoIndex] || images[0])}
                    alt={`CLAUSE ${vehicle.code}`}
                    className="block h-[260px] w-full bg-mist object-contain sm:h-[360px] lg:h-[400px]"
                  />

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous photo"
                        onClick={() => goTo(photoIndex - 1)}
                        className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-navy shadow-md transition-colors hover:bg-lime sm:h-11 sm:w-11"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        aria-label="Next photo"
                        onClick={() => goTo(photoIndex + 1)}
                        className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-navy shadow-md transition-colors hover:bg-lime sm:h-11 sm:w-11"
                      >
                        ›
                      </button>
                    </>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                    {images.map((file, idx) => (
                      <button
                        key={file}
                        type="button"
                        aria-label={`Photo ${idx + 1}`}
                        aria-pressed={idx === photoIndex}
                        onClick={() => goTo(idx)}
                        className={`shrink-0 overflow-hidden rounded-xl border-2 bg-mist transition-all ${
                          idx === photoIndex
                            ? "border-green ring-2 ring-green/25"
                            : "border-transparent hover:border-border-strong"
                        }`}
                      >
                        <img
                          src={imageSrc(file)}
                          alt=""
                          className="block h-16 w-22 object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-col justify-center">
                <span className="eyebrow">{vehicle.name}</span>
                <h1 className="mt-1.5 text-3xl font-bold tracking-[-0.04em] text-navy sm:text-[38px]">
                  CLAUSE<span className="ml-[0.25em]">{vehicle.code}</span>
                </h1>

                <p className="mt-3 text-[15px] leading-relaxed break-words text-muted">
                  {shownDescription}{" "}
                  {isLongDescription && (
                    <button
                      type="button"
                      onClick={() => setDescExpanded((prev) => !prev)}
                      className="font-bold text-green hover:underline"
                    >
                      {descExpanded ? "Show Less" : "Read More"}
                    </button>
                  )}
                </p>

                <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <strong className="text-2xl font-bold tracking-[-0.02em] text-navy sm:text-[28px]">
                    {formatPrice(vehicle)}
                    <span className="text-green">*</span>
                  </strong>
                  <button
                    type="button"
                    onClick={() => setOfferOpen(true)}
                    className="text-sm font-bold text-green hover:underline"
                  >
                    Get On Road Price
                  </button>
                </div>
                <p className="mt-1 text-xs font-medium text-muted">
                  Ex-showroom price range • West Bengal
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {highlights.map((chip) => (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-mist px-3.5 py-2 text-xs font-bold text-navy sm:text-[13px]"
                    >
                      {chip.icon === "range" && (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          className="h-4 w-4 text-green"
                        >
                          <circle cx="12" cy="12" r="8.5" />
                          <path d="M12 12l4-3" strokeLinecap="round" />
                        </svg>
                      )}
                      {chip.label}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex items-stretch gap-3">
                  <button
                    type="button"
                    onClick={() => setOfferOpen(true)}
                    className="btn-primary flex-1 !rounded-xl !py-3.5 !text-[15px] sm:max-w-[340px]"
                  >
                    Check Offers
                  </button>

                  {site?.phone && (
                    <a
                      href={`tel:+${site.phone}`}
                      aria-label="Call dealer"
                      title="Call dealer"
                      className="inline-flex h-[52px] w-[54px] shrink-0 items-center justify-center rounded-xl bg-green text-white transition-colors hover:bg-navy"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-5 w-5"
                      >
                        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.36 2.3.55 3.6.55a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.21Z" />
                      </svg>
                    </a>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-5 text-sm font-bold">
                  {site?.whatsapp && (
                    <a
                      href={`https://wa.me/${site.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-green hover:underline"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                      </svg>
                      Chat on WhatsApp ↗
                    </a>
                  )}
                  <Link className="text-navy underline hover:text-green" to="/contact">
                    Contact us →
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-10 rounded-[20px] border border-border-subtle bg-white p-5 sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <h2 className="text-xl font-bold tracking-[-0.02em] text-navy">
                  CLAUSE<span className="ml-[0.25em]">{vehicle.code}</span> specifications
                </h2>
                <span className="eyebrow">{vehicle.name}</span>
              </div>

              <dl className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
                {specRows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 border-b border-[#e3eaec] py-3 text-sm"
                  >
                    <dt className="w-[48%] font-semibold break-words text-muted">{label}</dt>
                    <dd className="w-[52%] text-right font-medium break-words text-navy">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <OfferModal
              open={offerOpen}
              vehicle={vehicle}
              onClose={() => setOfferOpen(false)}
            />
          </>
        )}
      </section>
    </Layout>
  );
}
