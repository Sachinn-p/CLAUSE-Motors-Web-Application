import type {
  AdminOverview,
  ApiErrorDetail,
  ApiResponse,
  AuthStatus,
  CatalogData,
  Category,
  Inquiry,
  InquiryPayload,
  PasswordChangePayload,
  SiteSettings,
  Vehicle,
  VehiclePayload,
} from "../types/index.js";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: ApiErrorDetail[];

  constructor(
    message: string,
    status: number,
    code: string,
    details?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;
  if (!response.ok || payload?.success === false) {
    const err = payload?.error;
    throw new ApiError(
      err?.message || "Something went wrong. Please try again.",
      response.status,
      err?.code || "REQUEST_FAILED",
      err?.details,
    );
  }
  return payload!.data;
}

export const api = {
  getCatalog: (): Promise<CatalogData> => request<CatalogData>("/api/catalog"),
  createInquiry: (data: InquiryPayload): Promise<Inquiry> =>
    request<Inquiry>("/api/inquiries", { method: "POST", body: data }),
  getAuthStatus: (): Promise<AuthStatus> => request<AuthStatus>("/api/auth/me"),
  login: (password: string): Promise<{ authenticated: boolean }> =>
    request<{ authenticated: boolean }>("/api/auth/login", {
      method: "POST",
      body: { password },
    }),
  logout: (): Promise<{ authenticated: boolean }> =>
    request<{ authenticated: boolean }>("/api/auth/logout", { method: "POST" }),
  changePassword: (data: PasswordChangePayload): Promise<{ message: string }> =>
    request<{ message: string }>("/api/auth/password", { method: "PUT", body: data }),

  getAdminOverview: (): Promise<AdminOverview> => request<AdminOverview>("/api/admin/overview"),
  updateSite: (data: SiteSettings): Promise<SiteSettings> =>
    request<SiteSettings>("/api/admin/site", { method: "PUT", body: data }),
  createCategory: (name: string): Promise<Category> =>
    request<Category>("/api/admin/categories", { method: "POST", body: { name } }),
  updateCategory: (id: string, name: string): Promise<Category> =>
    request<Category>(`/api/admin/categories/${id}`, { method: "PUT", body: { name } }),
  deleteCategory: (id: string): Promise<{ deleted: boolean; id: string }> =>
    request<{ deleted: boolean; id: string }>(`/api/admin/categories/${id}`, {
      method: "DELETE",
    }),
  createVehicle: (data: VehiclePayload): Promise<Vehicle> =>
    request<Vehicle>("/api/admin/vehicles", { method: "POST", body: data }),
  updateVehicle: (id: string, data: VehiclePayload): Promise<Vehicle> =>
    request<Vehicle>(`/api/admin/vehicles/${id}`, { method: "PUT", body: data }),
  deleteVehicle: (id: string): Promise<{ deleted: boolean; id: string }> =>
    request<{ deleted: boolean; id: string }>(`/api/admin/vehicles/${id}`, {
      method: "DELETE",
    }),
  deleteInquiry: (id: string): Promise<{ deleted: boolean; id: string }> =>
    request<{ deleted: boolean; id: string }>(`/api/admin/inquiries/${id}`, {
      method: "DELETE",
    }),
};
