import type {
  ActivityEntry,
  AdminUser,
  BusinessSettings,
  MediaAsset,
  PublicBootstrap,
  RickshawModel,
} from '../../shared/types.js';

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: isFormData
      ? options.headers
      : {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
  });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : null) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export interface AdminOverviewResponse {
  models: RickshawModel[];
  settings: BusinessSettings;
  activity: ActivityEntry[];
  stats: {
    total: number;
    published: number;
    hold: number;
    draft: number;
    missingPhotos: number;
    specsPending: number;
  };
}

export const api = {
  getBootstrap: () => request<PublicBootstrap>('/api/bootstrap'),
  getModel: (id: string) => request<{ model: RickshawModel; settings: BusinessSettings }>(`/api/models/${encodeURIComponent(id)}`),

  getMe: () => request<{ user: AdminUser | null }>('/api/auth/me'),
  login: (email: string, password: string) =>
    request<{ user: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getAdminOverview: () => request<AdminOverviewResponse>('/api/admin/overview'),
  createModel: (payload: Omit<RickshawModel, 'id' | 'updatedAt' | 'sortOrder'> & { sortOrder?: number }) =>
    request<{ model: RickshawModel }>('/api/admin/models', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateModel: (id: string, payload: Omit<RickshawModel, 'id' | 'updatedAt'>) =>
    request<{ model: RickshawModel }>(`/api/admin/models/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderModels: (ids: string[]) =>
    request<{ models: RickshawModel[] }>('/api/admin/models/reorder', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    }),
  deleteModel: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/models/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  uploadImage: async (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return request<{ id: string; url: string; filename: string }>('/api/admin/upload', {
      method: 'POST',
      body: fd,
    });
  },
  getMedia: () => request<{ assets: MediaAsset[] }>('/api/admin/media'),
  deleteMedia: (url: string) =>
    request<{ ok: boolean }>('/api/admin/media', {
      method: 'DELETE',
      body: JSON.stringify({ url }),
    }),
  updateSettings: (settings: Omit<BusinessSettings, 'updatedAt'>) =>
    request<{ settings: BusinessSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
};
