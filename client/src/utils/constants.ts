export interface NavItem {
  to: string;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About us" },
  { to: "/models", label: "Our models" },
  { to: "/contact", label: "Contact us" },
];

export const FEATURED_CODES: readonly string[] = ["TOU009", "ASI016", "TAN012"];

export const SPEC_NAMES: readonly string[] = [
  "Battery type",
  "Battery capacity (Ah)",
  "Range per charge (km)",
  "Charging time (hours)",
  "Motor power (W)",
  "Seats",
  "Payload (kg)",
  "Top speed (km/h)",
  "Colours",
  "Warranty",
];

export const MAX_VEHICLE_IMAGES = 5;
export const MAX_UPLOAD_FILE_BYTES = 12 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
export const DEFAULT_DESCRIPTION =
  "Browse CLAUSE electric rickshaws, compare prices and contact the dealer in West Bengal.";
