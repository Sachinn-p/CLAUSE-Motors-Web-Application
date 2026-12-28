import { Link } from 'react-router-dom';
import { Phone, MessageCircle, CheckCircle2, MapPin, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import { getTelUrl, getWhatsappUrl } from '../../shared/format.js';

export function AboutPage() {
  const { settings, models } = useStore();
  const phoneDisplay = settings?.phoneDisplay ?? '+91 70472 89488';
  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';
  const waHref = settings
    ? getWhatsappUrl(settings, 'Hello CLAUSE Electric Rickshaw, I would like to learn more about your showroom in Kulpi.')
    : 'https://wa.me/917047289488';

  const highlights = settings?.aboutHighlights ?? [
    'Compare all six launch models in one clear place before visiting the showroom.',
    'Model-specific technical sheets are published only once verified by the dealer.',
    'Direct offline purchase support by phone, WhatsApp, or in-person showroom visit.',
  ];

  const featuredImg =
    models.find((m) => m.code === 'TAN012')?.images[0] ?? models.find((m) => m.images.length > 0)?.images[0];

  return (
    <div className="bg-white">
      <section className="border-b border-[#E2E8F0] bg-[#F4F7FA] py-12 sm:py-16">
        <div className="clause-container max-w-4xl space-y-4">
          <div className="flex items-center gap-2 text-[14px] font-medium text-[#237A2C]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>{settings?.areaLabel ?? 'Kulpi, West Bengal 743351'}</span>
          </div>
          <h1 className="text-[36px] font-bold leading-tight tracking-[-0.025em] text-[#0D2B52] sm:text-[46px]">
            {settings?.aboutHeading ?? 'Straightforward buying from a local team.'}
          </h1>
          <p className="text-[17px] leading-[1.65] text-[#526071]">
            {settings?.aboutBody}
          </p>
        </div>
      </section>

      <section className="clause-container py-14 sm:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#F4F7FA] p-2">
              {featuredImg ? (
                <div className="aspect-[4/3] w-full flex items-center justify-center">
                  <img src={featuredImg.url} alt={featuredImg.alt} className="h-full w-full rounded-[8px] object-contain" />
                </div>
              ) : (
                <div className="aspect-[4/3] flex items-center justify-center text-[#526071]">Showroom photo</div>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <h2 className="text-[28px] font-bold tracking-[-0.02em] text-[#0D2B52]">
              How buying with CLAUSE works
            </h2>
            <ul className="space-y-4">
              {highlights.map((text, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#237A2C]" aria-hidden="true" />
                  <span className="text-[15px] leading-relaxed text-[#1E293B]">{text}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#E2E8F0] pt-6">
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/models"
                  className="inline-flex items-center gap-2 rounded-[6px] bg-[#0D2B52] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#1456A0]"
                >
                  <span>Explore Our Models</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[6px] bg-[#237A2C] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#1B6222]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Open WhatsApp</span>
                </a>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 rounded-[6px] border border-[#0D2B52] px-5 py-3 text-[14px] font-semibold text-[#0D2B52] hover:bg-[#F4F7FA]"
                >
                  <Phone className="h-4 w-4 text-[#1456A0]" aria-hidden="true" />
                  <span>{phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E2E8F0] bg-[#F4F7FA] py-14">
        <div className="clause-container grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-2">
            <h3 className="text-[18px] font-bold text-[#0D2B52]">Step 1 · Compare online</h3>
            <p className="text-[14px] leading-relaxed text-[#526071]">
              Review published photographs, indicative price ranges, and confirmed specifications for all available models.
            </p>
          </div>
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-2">
            <h3 className="text-[18px] font-bold text-[#0D2B52]">Step 2 · Call or WhatsApp</h3>
            <p className="text-[14px] leading-relaxed text-[#526071]">
              Check current stock, colour availability, battery options, and exact inclusions on {phoneDisplay}.
            </p>
          </div>
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-6 space-y-2">
            <h3 className="text-[18px] font-bold text-[#0D2B52]">Step 3 · Visit Kulpi</h3>
            <p className="text-[14px] leading-relaxed text-[#526071]">
              Inspect the electric rickshaw in person at our Kulpi, West Bengal showroom area and complete your purchase directly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
