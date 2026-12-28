import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Phone, MessageCircle, MapPin, Clock, Mail, Copy, Check, ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext.js';
import { getTelUrl, getWhatsappUrl } from '../../shared/format.js';

export function ContactPage() {
  const { settings, models } = useStore();
  const location = useLocation();
  const preselected = (location.state as { modelCode?: string } | null)?.modelCode ?? '';

  const [selectedModel, setSelectedModel] = useState(preselected);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const phoneDisplay = settings?.phoneDisplay ?? '+91 70472 89488';
  const phoneHref = settings ? getTelUrl(settings) : 'tel:+917047289488';
  const areaLabel = settings?.areaLabel ?? 'Kulpi, West Bengal 743351';
  const rawMap = (settings?.directionsUrl ?? '').trim();
  const configuredMap = rawMap.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)?.[1] ?? rawMap;
  const mapEmbedUrl =
    configuredMap.includes('/maps/embed') || configuredMap.includes('output=embed')
      ? configuredMap
      : 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3697.1719712272647!2d88.24352977604612!3d22.081248450797773!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a025903df0bb435%3A0x985d8d390c68fcf!2sMedPlus%20Kulpi%20South%2024%20Parganas!5e0!3m2!1sen!2sin!4v1798447757406!5m2!1sen!2sin';

  const composedMessage = (() => {
    const parts = ['Hello CLAUSE Electric Rickshaw,'];
    if (selectedModel) {
      parts.push(`I am interested in model ${selectedModel}.`);
    } else {
      parts.push('I would like to enquire about your electric rickshaw models.');
    }
    if (note.trim()) parts.push(note.trim());
    parts.push('Please share current price, availability, and showroom visit timing.');
    return parts.join(' ');
  })();

  const waHref = settings
    ? getWhatsappUrl(settings, composedMessage)
    : `https://wa.me/917047289488?text=${encodeURIComponent(composedMessage)}`;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phoneDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="bg-[#F4F7FA] min-h-[calc(100vh-200px)] py-10 sm:py-14">
      <div className="clause-container space-y-10">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-[34px] font-bold tracking-[-0.025em] text-[#0D2B52] sm:text-[42px]">
            Contact Us
          </h1>
          <p className="text-[16px] leading-relaxed text-[#526071]">
            Reach our showroom team directly on the same number for phone calls and WhatsApp. All sales and final price confirmations are handled offline with the dealer.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Direct Actions & Verified Details */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-6">
              <div>
                <div className="text-[13px] font-medium text-[#526071]">Phone &amp; WhatsApp</div>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="price-mono select-all text-[28px] font-semibold text-[#0D2B52]">
                    {phoneDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E2E8F0] px-2.5 py-1.5 text-[12px] font-medium text-[#526071] hover:text-[#0D2B52] cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#237A2C]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#0D2B52] px-5 py-3.5 text-[15px] font-semibold text-white hover:bg-[#1456A0]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#237A2C] px-5 py-3.5 text-[15px] font-semibold text-white hover:bg-[#1B6222]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Open WhatsApp</span>
                </a>
              </div>

              <dl className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] pt-2 text-[14px]">
                <div className="flex items-start gap-3 py-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1456A0]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#0D2B52]">Showroom area</dt>
                    <dd className="text-[#526071]">
                      {settings?.addressLine ? `${settings.addressLine} · ` : ''}{areaLabel}
                    </dd>
                  </div>
                </div>

                {settings?.email && (
                  <div className="flex items-start gap-3 py-3.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#1456A0]" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-[#0D2B52]">Email</dt>
                      <dd>
                        <a href={`mailto:${settings.email}`} className="text-[#1456A0] hover:underline">
                          {settings.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}

                {settings?.workingHours && (
                  <div className="flex items-start gap-3 py-3.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1456A0]" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-[#0D2B52]">Working hours</dt>
                      <dd className="text-[#526071]">{settings.workingHours}</dd>
                    </div>
                  </div>
                )}
              </dl>

              <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] p-4 space-y-2.5">
                <p className="text-[13px] leading-relaxed text-[#526071]">
                  {settings?.mapNote ??
                    'Showroom area: Kulpi, West Bengal 743351. Call or WhatsApp before travelling to confirm the exact entrance.'}
                </p>
                {settings?.directionsVerified && settings.directionsUrl ? (
                  <a
                    href={
                      configuredMap.includes('/maps/embed')
                        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(areaLabel)}`
                        : configuredMap
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#0D2B52] bg-white px-4 py-2 text-[13px] font-semibold text-[#0D2B52] hover:bg-[#EBF0F6]"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex items-center rounded-[6px] bg-[#EBF0F6] px-3 py-1.5 text-[12px] font-medium text-[#526071]">
                    Directions pin awaiting showroom entrance confirmation
                  </span>
                )}
              </div>

              <div className="overflow-hidden rounded-[8px] border border-[#E2E8F0]">
                <iframe
                  title={`Google Map showing ${areaLabel}`}
                  src={mapEmbedUrl}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          {/* Direct WhatsApp Message Builder */}
          <div className="lg:col-span-6">
            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h2 className="text-[22px] font-bold text-[#0D2B52]">Prepare a WhatsApp message</h2>
                <p className="text-[14px] text-[#526071]">
                  Pick a model and add any questions. Clicking below opens WhatsApp directly with your message pre-filled — nothing is stored on our server.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-[13px] font-medium text-[#0D2B52]">Model of interest (optional)</span>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0D2B52]"
                  >
                    <option value="">General showroom enquiry</option>
                    {models.map((m) => (
                      <option key={m.id} value={m.code}>
                        {m.name} ({m.finish})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[13px] font-medium text-[#0D2B52]">Your question or preferred visit day</span>
                  <textarea
                    rows={4}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Please share battery options and whether I can visit this Saturday morning."
                    className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0D2B52] placeholder:text-[#94A3B8]"
                  />
                </label>

                <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F4F7FA] p-3.5">
                  <div className="text-[11px] font-medium text-[#526071]">Message preview</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#1E293B]">{composedMessage}</p>
                </div>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#237A2C] px-5 py-3 text-[15px] font-semibold text-white hover:bg-[#1B6222]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
