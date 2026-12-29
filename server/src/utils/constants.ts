import type { SiteSettings } from "../types/models.js";

export const SITE_DEFAULTS: SiteSettings = {
  phone: "917047289488",
  whatsapp: "917047289488",
  email: "",
  website: "",
  hours: "",
  address: "",
  map: "",
  about:
    "CLAUSE manufactures electric rickshaws in West Bengal. Explore the range online, then contact the dealer to discuss your route, compare prices and arrange a visit.",
};

export const SESSION_COOKIE_NAME = "sid";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const PASSWORD_MIN_LENGTH = 14;
export const PASSWORD_MAX_LENGTH = 256;

export const MAX_VEHICLE_IMAGES = 5;
export const IMAGE_MIN_BYTES = 128;
export const IMAGE_MAX_BYTES = 3 * 1024 * 1024;

export const PUBLIC_ROUTES: readonly string[] = ["/", "/models", "/about", "/contact"];
export const UNSAFE_OBJECT_KEYS = new Set<string>(["__proto__", "constructor", "prototype"]);
