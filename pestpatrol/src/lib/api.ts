import type {
  DashboardSummary,
  HouseholdSettings,
  IdentifyQuery,
  IdentifyResult,
  Pest,
  PreventionLog,
  PreventionTask,
  Room,
  Sighting,
  Treatment,
} from '@shared/types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const res = await fetch(url, {
    ...init,
    headers: isFormData
      ? init?.headers
      : {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
        },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function buildQuery(params?: Record<string, string | number | undefined | null>): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      search.set(k, String(v));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : '';
}

export const api = {
  dashboard: {
    get: () => request<DashboardSummary>('/api/dashboard'),
  },
  pests: {
    list: (params?: { search?: string; category?: string; risk?: string }) =>
      request<Pest[]>(`/api/pests${buildQuery(params)}`),
    get: (id: number) => request<Pest>(`/api/pests/${id}`),
    create: (payload: Partial<Pest>) =>
      request<Pest>('/api/pests', { method: 'POST', body: JSON.stringify(payload) }),
    remove: (id: number) => request<void>(`/api/pests/${id}`, { method: 'DELETE' }),
    identify: (query: IdentifyQuery) =>
      request<{ query: IdentifyQuery; total_evaluated: number; matches: IdentifyResult[] }>(
        '/api/pests/identify',
        { method: 'POST', body: JSON.stringify(query) }
      ),
  },
  rooms: {
    list: () => request<Room[]>('/api/rooms'),
    create: (payload: Partial<Room>) =>
      request<Room>('/api/rooms', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: number, payload: Partial<Room>) =>
      request<Room>(`/api/rooms/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id: number) => request<void>(`/api/rooms/${id}`, { method: 'DELETE' }),
  },
  sightings: {
    list: (params?: {
      search?: string;
      status?: string;
      severity?: string;
      room_id?: string | number;
      pest_id?: string | number;
    }) => request<Sighting[]>(`/api/sightings${buildQuery(params)}`),
    create: (payload: Partial<Sighting>) =>
      request<Sighting>('/api/sightings', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: number, payload: Partial<Sighting>) =>
      request<Sighting>(`/api/sightings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id: number) => request<void>(`/api/sightings/${id}`, { method: 'DELETE' }),
    uploadPhoto: async (file: File): Promise<{ photo_path: string }> => {
      const form = new FormData();
      form.append('photo', file);
      return request<{ photo_path: string }>('/api/sightings/upload-photo', {
        method: 'POST',
        body: form,
      });
    },
    exportCsvUrl: (params?: {
      search?: string;
      status?: string;
      severity?: string;
      room_id?: string | number;
    }) => `/api/sightings/export/csv${buildQuery(params)}`,
  },
  treatments: {
    list: (params?: { status?: string; method?: string; room_id?: string | number }) =>
      request<Treatment[]>(`/api/treatments${buildQuery(params)}`),
    create: (payload: Partial<Treatment>) =>
      request<Treatment>('/api/treatments', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: number, payload: Partial<Treatment>) =>
      request<Treatment>(`/api/treatments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id: number) => request<void>(`/api/treatments/${id}`, { method: 'DELETE' }),
  },
  prevention: {
    list: (params?: {
      category?: string;
      season?: string;
      room_id?: string | number;
      filter?: string;
    }) => request<PreventionTask[]>(`/api/prevention${buildQuery(params)}`),
    logs: () => request<PreventionLog[]>('/api/prevention/logs'),
    create: (payload: Partial<PreventionTask>) =>
      request<PreventionTask>('/api/prevention', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: number, payload: Partial<PreventionTask>) =>
      request<PreventionTask>(`/api/prevention/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    complete: (id: number, notes?: string) =>
      request<PreventionTask>(`/api/prevention/${id}/complete`, {
        method: 'POST',
        body: JSON.stringify({ notes: notes ?? '' }),
      }),
    remove: (id: number) => request<void>(`/api/prevention/${id}`, { method: 'DELETE' }),
  },
  settings: {
    get: () => request<HouseholdSettings>('/api/settings'),
    update: (payload: Partial<HouseholdSettings>) =>
      request<HouseholdSettings>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    exportJsonUrl: () => '/api/settings/export/json',
    reset: () => request<{ ok: boolean; message: string }>('/api/settings/reset', { method: 'POST' }),
  },
};
