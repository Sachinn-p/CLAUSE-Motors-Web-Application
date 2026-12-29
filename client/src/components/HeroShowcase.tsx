import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Vehicle } from "../types/index.js";
import { imageSrc } from "../utils/format.js";

export function HeroShowcase({ vehicles }: { vehicles: Vehicle[] }) {
  const slides = useMemo(() => {
    const featured = vehicles.filter((v) => v.featured);
    return featured.length ? featured : vehicles.slice(0, 3);
  }, [vehicles]);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = slides.length ? activeIndex % slides.length : 0;

  const step = (delta: number): void => {
    if (!slides.length) return;
    setActiveIndex((prev) => (prev + delta + slides.length) % slides.length);
  };

  return (
    <section className="mt-4 grid grid-cols-1 overflow-hidden rounded-[24px] bg-hero sm:mt-6 sm:rounded-[28px] lg:grid-cols-[48%_52%]">
      <div className="flex flex-col justify-center px-5 py-8 sm:px-9 sm:py-12 lg:px-14 lg:py-20">
        <span className="eyebrow">
          <span
            className="mr-2 inline-block h-2.5 w-4 rounded-tl-xl rounded-br-xl bg-green"
            aria-hidden="true"
          />
          CLAUSE ELECTRIC RICKSHAW
        </span>
        <h1 className="mt-5 text-[clamp(2.35rem,6.4vw,5.6rem)] leading-[0.99] font-bold tracking-[-0.06em] text-navy sm:mt-6">
          The future of
          <br />
          urban <em className="text-green not-italic">ride.</em>
        </h1>
        <p className="mt-4 mb-6 max-w-[405px] text-[17px] leading-relaxed text-muted sm:mt-6 sm:mb-8 sm:text-xl lg:text-[22px]">
          Discover electric rickshaws for everyday journeys across West Bengal.
        </p>
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <Link className="btn-primary flex-1 basis-[170px] sm:flex-none" to="/models">
            View our models <span aria-hidden="true">→</span>
          </Link>
          <Link
            className="text-sm font-bold whitespace-nowrap text-navy transition-colors hover:text-green sm:text-[15px]"
            to="/contact"
          >
            Contact us ↗
          </Link>
        </div>
      </div>

      <div
        className="relative aspect-[4/3] w-full bg-showcase lg:aspect-auto lg:min-h-[430px]"
        aria-roledescription="carousel"
        aria-label="Featured models"
      >
        {slides.map((vehicle, index) => (
          <div
            className="absolute inset-0 after:pointer-events-none after:absolute after:inset-0 after:bg-gradient-to-t after:from-[#031920]/65 after:via-transparent after:to-transparent"
            key={vehicle.id}
            hidden={index !== safeIndex}
          >
            <img
              src={imageSrc(vehicle.images[0])}
              alt={`CLAUSE ${vehicle.code}`}
              loading={index === safeIndex ? "eager" : "lazy"}
              fetchPriority={index === safeIndex ? "high" : "low"}
              decoding="async"
              className="h-full w-full object-cover"
            />
            <Link
              to={`/models/${vehicle.id}`}
              className="absolute bottom-5 left-3.5 z-10 max-w-[calc(100%-116px)] truncate text-sm font-bold text-white transition-colors hover:text-lime sm:bottom-8 sm:left-7 sm:text-base"
            >
              CLAUSE<span className="ml-[0.25em]">{vehicle.code}</span> ↗
            </Link>
          </div>
        ))}

        {slides.length > 1 && (
          <div className="absolute right-3 bottom-3 z-10 flex items-center gap-1.5 sm:right-6 sm:bottom-6 sm:gap-2">
            <button
              type="button"
              aria-label="Previous model"
              onClick={() => step(-1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-navy shadow-md transition-colors hover:bg-lime sm:h-11 sm:w-11 sm:text-2xl"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next model"
              onClick={() => step(1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-navy shadow-md transition-colors hover:bg-lime sm:h-11 sm:w-11 sm:text-2xl"
            >
              →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
