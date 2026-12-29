export interface SiteSettings {
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  address: string;
  map: string;
  about: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Vehicle {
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

export interface CatalogData {
  site: SiteSettings;
  categories: Category[];
  vehicles: Vehicle[];
}

export interface Inquiry {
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

export interface InquiryPayload {
  vehicleId: string;
  name: string;
  phone: string;
  location: string;
  agreedToTerms: boolean;
}

export interface AdminOverview extends CatalogData {
  inquiries: Inquiry[];
}

export interface AuthStatus {
  authenticated: boolean;
}

export interface PasswordChangePayload {
  current: string;
  next: string;
  confirm: string;
}

export type ToastType = "success" | "error";

export interface ToastMessage {
  message: string;
  type: ToastType;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}
