import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, Scale, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import {
  formatCompactLakhs,
  formatPriceRange,
  getTelUrl,
  getWhatsappUrl,
} from '../../shared/format.js';
import type { RickshawModel } from '../../shared/types.js';
import { ModelCard } from '../components/ModelCard.js';
import { QuickViewModal } from '../components/QuickViewModal.js';

export function HomePage() {
  const { settings, models, loading, error, compareIds, toggleCompare } = useStore();
  const [selected, setSelected] = useState<RickshawModel | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const featured =
    models.find((m) => m.id === settings?.featuredModelId && m.images.length > 0) ??
    models.find((m) => m.images.length > 0) ??
    models[0] ??
    null;

  // Prefer the high-res 3/4 view for the hero showcase when available
  const heroImage =
    featured?.images.find((i) => i.url.includes('/cover.webp')) ?? featured?.images[0] ?? null;

  const secondaryModel =
    models.find((m) => m.code === 'TAN012' && m.images.length > 0) ??
    models.find((m) => m.id !== featured?.id && m.images.length > 0) ??
    null;
  const secondaryImage = secondaryModel?.images[0] ?? null;

  const prices = models
    .flatMap((m) => [m.priceMin, m.priceMax])
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
  const minPrice = prices.length ? Math.min(...prices) : null;
  const maxPrice = prices.length ? Math.max(...prices) : null;

  const phoneDisplay = settings?.phoneDisplay ?? '+91 70472 89488';
  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';
  const waHref = settings
    ? getWhatsappUrl(settings, 'Hello CLAUSE Electric Rickshaw, I would like to discuss your models and showroom visit.')
    : 'https://wa.me/917047289488';

  const openDetails = (model: RickshawModel, el: HTMLButtonElement | null) => {
    triggerRef.current = el;
    setSelected(model);
  };

  return (
    <>
      {/* Editorial Automotive Hero */}
      <section id="home" className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="clause-container py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-[14px] font-semibold text-[#237A2C]">
                  {settings?.heroSupportingLine ?? 'CLAUSE Electric Rickshaw'}
                </p>
                <h1 className="text-[42px] font-bold leading-[1.03] tracking-[-0.035em] text-[#0D2B52] sm:text-[54px] lg:text-[58px]">
                  {settings?.heroHeadline ?? 'The Future of Urban Ride'}
                </h1>
              </div>

              <p className="max-w-lg text-[16px] leading-[1.65] text-[#475569]">
                {settings?.heroDescription ??
                  'Explore the six-model CLAUSE electric rickshaw range with transparent showroom price ranges and clear vehicle photography.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#models"
                  className="inline-flex items-center justify-center rounded-[6px] bg-[#0D2B52] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1456A0]"
                >
                  View Our Models
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#237A2C] px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1B6222]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Dealer</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E2E8F0] pt-5 text-[13.5px] text-[#526071]">
                <span className="whitespace-nowrap">
                  <strong className="font-semibold text-[#0D2B52]">{models.length || 6} models</strong>
                </span>
                <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
                <span className="price-mono whitespace-nowrap font-semibold text-[#0D2B52]">
                  {minPrice !== null && maxPrice !== null
                    ? formatCompactLakhs(minPrice, maxPrice).replace(' – ', '–')
                    : '₹1.12L–₹2.04L'}
                </span>
                <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
                <span className="whitespace-nowrap">Kulpi, West Bengal</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#EEF2F6]">
                <div className="aspect-[16/12] sm:aspect-[16/11] w-full overflow-hidden">
                  {heroImage ? (
                    <img
                      src={heroImage.url}
                      alt={heroImage.alt}
                      fetchPriority="high"
                      className="h-full w-full object-cover object-center"
                    />
                  ) : null}
                </div>
              </div>
              {featured && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
                  <span className="text-[#526071]">
                    Featured: <strong className="font-semibold text-[#0D2B52]">{featured.name}</strong>
                    {featured.finish ? ` · ${featured.finish}` : ''}
                  </span>
                  <div className="flex items-center gap-4">
                    <span className="price-mono font-semibold text-[#0D2B52]">
                      {formatPriceRange(featured.priceMin, featured.priceMax)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => openDetails(featured, e.currentTarget)}
                      className="font-semibold text-[#1456A0] hover:underline cursor-pointer"
                    >
                      View details
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Showroom Line-Up */}
      <section id="models" className="scroll-mt-20 bg-[#F5F7FA] py-16 sm:py-20">
        <div className="clause-container space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-[32px] font-bold tracking-[-0.025em] text-[#0D2B52] sm:text-[40px]">
                Our Models
              </h2>
              <p className="text-[15.5px] leading-relaxed text-[#526071]">
                Six electric rickshaws across entry, standard, and enclosed cabin builds. Select any model to view angles, specifications, and direct contact.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[14px]">
              <Link
                to="/compare"
                className="inline-flex items-center gap-1.5 font-medium text-[#0D2B52] hover:text-[#1456A0]"
              >
                <Scale className="h-4 w-4 text-[#1456A0]" aria-hidden="true" />
                <span>Compare models{compareIds.length ? ` (${compareIds.length})` : ''}</span>
              </Link>
              <Link
                to="/models"
                className="inline-flex items-center gap-1.5 font-semibold text-[#1456A0] hover:underline"
              >
                <span>Search &amp; sort</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[430px] animate-pulse rounded-[8px] border border-[#E2E8F0] bg-white" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {models.map((model, idx) => (
                <ModelCard
                  key={model.id}
                  model={model}
                  onViewDetails={openDetails}
                  compared={compareIds.includes(model.id)}
                  onToggleCompare={toggleCompare}
                  priority={idx < 3}
                />
              ))}
            </div>
          )}

          <p className="text-[13px] text-[#64748B]">
            Showroom price ranges shown above. Call or WhatsApp {phoneDisplay} to confirm current availability, battery configuration, and final inclusions.
          </p>
        </div>
      </section>

      {/* Editorial Showroom Story */}
      <section id="about" className="scroll-mt-20 border-t border-[#E2E8F0] bg-white py-16 sm:py-24">
        <div className="clause-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#EEF2F6]">
                <div className="aspect-[3/2] w-full overflow-hidden">
                  {secondaryImage ? (
                    <img
                      src={secondaryModel?.images.find((i) => i.url.includes('/front.webp'))?.url ? '/images/models/tan012/side.webp' : secondaryImage.url}
                      alt={secondaryImage.alt}
                      loading="eager"
                      className="h-full w-full object-cover object-center"
                    />
                  ) : null}
                </div>
              </div>
              {secondaryModel && (
                <p className="mt-2.5 text-[13px] text-[#64748B]">
                  {secondaryModel.name} · {secondaryModel.finish}
                </p>
              )}
            </div>

            <div className="space-y-8 lg:col-span-6">
              <div className="space-y-3">
                <h2 className="text-[32px] font-bold leading-[1.12] tracking-[-0.025em] text-[#0D2B52] sm:text-[38px]">
                  {settings?.aboutHeading ?? 'Built for everyday routes. Sold with direct local support.'}
                </h2>
                <p className="text-[16px] leading-[1.65] text-[#475569]">
                  {settings?.aboutBody}
                </p>
              </div>

              <ol className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                <li className="flex gap-4 py-4">
                  <span className="price-mono text-[13px] font-medium text-[#1456A0] pt-0.5">01</span>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#0D2B52]">Compare the full line-up</h3>
                    <p className="mt-0.5 text-[14px] text-[#526071]">
                      Inspect photos, price ranges, and confirmed specifications side by side before making a trip.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 py-4">
                  <span className="price-mono text-[13px] font-medium text-[#1456A0] pt-0.5">02</span>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#0D2B52]">Confirm details directly</h3>
                    <p className="mt-0.5 text-[14px] text-[#526071]">
                      Call or WhatsApp {phoneDisplay} to verify battery options, colours in stock, and current on-road quotes.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 py-4">
                  <span className="price-mono text-[13px] font-medium text-[#1456A0] pt-0.5">03</span>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#0D2B52]">Visit our Kulpi showroom</h3>
                    <p className="mt-0.5 text-[14px] text-[#526071]">
                      See the vehicle in person in {settings?.areaLabel ?? 'Kulpi, West Bengal 743351'} and finalize your purchase offline.
                    </p>
                  </div>
                </li>
              </ol>

              <div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#0D2B52] hover:text-[#1456A0]"
                >
                  <span>About CLAUSE Electric Rickshaw</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Band */}
      <section id="contact" className="scroll-mt-20 bg-[#0D2B52] py-14 sm:py-16">
        <div className="clause-container flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2">
            <h2 className="text-[28px] font-bold tracking-[-0.02em] text-white sm:text-[34px]">
              Ready to see a model in person?
            </h2>
            <p className="text-[15.5px] leading-relaxed text-slate-300">
              Speak with our team for current pricing and showroom visit timing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-[6px] bg-white px-5 py-3 text-[15px] font-semibold text-[#0D2B52] transition-colors hover:bg-slate-100"
            >
              <Phone className="h-4 w-4 text-[#1456A0]" aria-hidden="true" />
              <span>Call Now</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[#237A2C] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#1B6222]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Open WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      <QuickViewModal
        model={selected}
        settings={settings}
        onClose={() => setSelected(null)}
        compared={selected ? compareIds.includes(selected.id) : false}
        onToggleCompare={toggleCompare}
        returnFocusTo={triggerRef.current}
      />
    </>
  );
}
