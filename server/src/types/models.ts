export interface SiteSettings {
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  address: string;
  map: string;
  about: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehicleDto {
  id: string;
  category: string;
  name: string;
  code: string;
  slug: string;
  min: number;
  max: number;
  images: string[];
  description: string;
  specs: Record<string, string>;
  approved: boolean;
  publishedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehiclePayload {
  category: string;
  code: string;
  min: number;
  max: number;
  description: string;
  specs: Record<string, string>;
  images: string[];
  approved: boolean;
}

export interface InquiryDto {
  id: string;
  vehicleId: string;
  vehicleCode: string;
  vehicleName: string;
  name: string;
  phone: string;
  location: string;
  agreedToTerms: boolean;
  createdAt?: string;
}

export interface AppConfig {
  nodeEnv: string;
  isProd: boolean;
  port: number;
  host: string;
  origin: string;
  isHttps: boolean;
  allowedOrigins: Set<string>;
  mongoUri: string;
  dataDir: string;
  imagesDir: string;
  clientDistDir: string;
  trustProxy: 1 | false;
}
