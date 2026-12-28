export type ModelStatus = 'published' | 'hold' | 'draft';

export interface ModelImage {
  id: string;
  url: string;
  alt: string;
  viewLabel: string;
  /** True for images imported from ZIP candidate groups before final dealer sign-off. */
  provisional?: boolean;
}

export interface ModelSpecs {
  batteryType: string;
  batteryCapacity: string;
  rangeKm: string;
  chargingTimeHours: string;
  motorPowerW: string;
  seats: string;
  payloadKg: string;
  maxSpeedKmh: string;
  colours: string;
  warranty: string;
}

export interface RickshawModel {
  /** Internal immutable record ID (kept separate from the displayed model code). */
  id: string;
  /** Displayed catalogue code, e.g. ASI016. */
  code: string;
  /** Display title, e.g. CLAUSE ASI016. */
  name: string;
  category: string;
  finish: string;
  status: ModelStatus;
  sortOrder: number;
  priceMin: number | null;
  priceMax: number | null;
  priceNote: string;
  shortDescription: string;
  description: string;
  /** Index 0 is the cover image. */
  images: ModelImage[];
  specs: ModelSpecs;
  internalNotes: string;
  updatedAt: string;
}

export interface BusinessSettings {
  companyName: string;
  shortName: string;
  tagline: string;
  heroHeadline: string;
  heroSupportingLine: string;
  heroDescription: string;
  featuredModelId: string;
  aboutHeading: string;
  aboutBody: string;
  aboutHighlights: string[];
  phoneDisplay: string;
  phoneHref: string;
  whatsappDigits: string;
  email: string;
  addressLine: string;
  areaLabel: string;
  workingHours: string;
  /** Enable Get Directions ONLY after the showroom pin is verified. */
  directionsVerified: boolean;
  directionsUrl: string;
  mapNote: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail?: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  filename: string;
  group: string;
  alt: string;
  public: boolean;
  usedBy: string[];
}

export interface AppStore {
  version: number;
  admin: {
    email: string;
    name: string;
    passwordHash: string;
    passwordSalt: string;
  };
  settings: BusinessSettings;
  models: RickshawModel[];
  activity: ActivityEntry[];
}

export interface PublicBootstrap {
  settings: BusinessSettings;
  models: RickshawModel[];
}

export interface AdminUser {
  email: string;
  name: string;
}

export const SPEC_FIELDS: { key: keyof ModelSpecs; label: string; placeholder: string; unit?: string }[] = [
  { key: 'batteryType', label: 'Battery type', placeholder: 'e.g. Lead-acid or Lithium-ion' },
  { key: 'batteryCapacity', label: 'Battery capacity', placeholder: 'e.g. 48V 100Ah' },
  { key: 'rangeKm', label: 'Range per charge', placeholder: 'e.g. 90–110 km', unit: 'km' },
  { key: 'chargingTimeHours', label: 'Charging time', placeholder: 'e.g. 6–8 hours', unit: 'hours' },
  { key: 'motorPowerW', label: 'Motor power', placeholder: 'e.g. 1000 W', unit: 'W' },
  { key: 'seats', label: 'Seating capacity', placeholder: 'e.g. 1 Driver + 4 Passengers' },
  { key: 'payloadKg', label: 'Payload capacity', placeholder: 'e.g. 400 kg', unit: 'kg' },
  { key: 'maxSpeedKmh', label: 'Maximum speed', placeholder: 'e.g. 25 km/h', unit: 'km/h' },
  { key: 'colours', label: 'Available colours', placeholder: 'e.g. Mint and white' },
  { key: 'warranty', label: 'Warranty', placeholder: 'Leave blank until confirmed' },
];
