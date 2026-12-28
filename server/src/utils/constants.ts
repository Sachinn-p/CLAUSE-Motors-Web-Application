import type { SeedVehicleDef, SiteSettings } from "../types/models.js";

export const SITE_DEFAULTS: SiteSettings = {
  phone: "917047289488",
  whatsapp: "917047289488",
  email: "",
  hours: "",
  address: "",
  map: "",
  about:
    "CLAUSE manufactures electric rickshaws in West Bengal. Explore the range online, then contact the dealer to discuss your route, compare prices and arrange a visit.",
};

export const SEED_CATEGORY_NAME = "E-Rickshaw";

export const SEED_VEHICLES: readonly SeedVehicleDef[] = [
  { code: "ASI016", min: 145000, max: 155000, photos: ["A1.webp", "A2.webp", "A3.webp"] },
  { code: "TAI989", min: 190000, max: 204000, photos: ["F1.webp"] },
  { code: "AML991", min: 170000, max: 190000, photos: ["G1.webp"] },
  { code: "TOU009", min: 125000, max: 133000, photos: ["B1.webp", "B3.webp", "B2.webp"] },
  { code: "TAN012", min: 135000, max: 145000, photos: ["C2.webp", "C1.webp", "C3.webp"] },
  { code: "TSK009", min: 112000, max: 125000, photos: ["D1.webp", "D2.jpeg", "D3.webp"] },
];

export const SESSION_COOKIE_NAME = "sid";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const PASSWORD_MIN_LENGTH = 14;
export const PASSWORD_MAX_LENGTH = 256;

export const MAX_VEHICLE_IMAGES = 5;
export const IMAGE_MIN_BYTES = 128;
export const IMAGE_MAX_BYTES = 3 * 1024 * 1024;

export const PUBLIC_ROUTES: readonly string[] = ["/", "/models", "/about", "/contact"];
export const UNSAFE_OBJECT_KEYS = new Set<string>(["__proto__", "constructor", "prototype"]);
