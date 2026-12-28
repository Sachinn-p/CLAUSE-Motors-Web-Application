import type { BusinessSettings, ModelSpecs, RickshawModel } from './types.js';
import { SPEC_FIELDS } from './types.js';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '';
  return inrFormatter.format(value);
}

export function formatPriceRange(min: number | null, max: number | null): string {
  if (min !== null && max !== null) {
    if (min === max) return formatINR(min);
    return `${formatINR(min)} – ${formatINR(max)}`;
  }
  if (min !== null) return `From ${formatINR(min)}`;
  if (max !== null) return `Up to ${formatINR(max)}`;
  return 'Price on request';
}

export function formatCompactLakhs(min: number | null, max: number | null): string {
  const fmt = (n: number) => `₹${(n / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  if (min !== null && max !== null) return `${fmt(min)} – ${fmt(max)}`;
  if (min !== null) return fmt(min);
  if (max !== null) return fmt(max);
  return 'On request';
}

export function getPopulatedSpecs(specs: ModelSpecs) {
  return SPEC_FIELDS.filter((f) => specs[f.key]?.trim().length > 0).map((f) => ({
    key: f.key,
    label: f.label,
    value: specs[f.key].trim(),
  }));
}

export function getWhatsappUrl(settings: Pick<BusinessSettings, 'whatsappDigits'>, message?: string): string {
  const digits = settings.whatsappDigits.replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function getTelUrl(settings: Pick<BusinessSettings, 'phoneHref'>): string {
  const cleaned = settings.phoneHref.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function getModelEnquiryText(model: Pick<RickshawModel, 'name' | 'code' | 'priceMin' | 'priceMax'>): string {
  const price = formatPriceRange(model.priceMin, model.priceMax);
  return `Hello CLAUSE Electric Rickshaw, I would like to know more about ${model.name} (${model.code}, listed at ${price}). Please share availability and showroom visit details.`;
}

export function slugifyCode(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function getCoverImage(model: Pick<RickshawModel, 'images'>) {
  return model.images[0] ?? null;
}
