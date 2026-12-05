import type {
  AdminStatus,
  Inquiry,
  InquiryStatus,
  Property,
  PropertyFilters,
  SiteSettings,
} from '../types';

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let json: Record<string, unknown> = {};
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new Error(`Unexpected server response (${res.status}).`);
    }
  }
  if (!res.ok) {
    const message =
      typeof json.error === 'string' && json.error
        ? json.error
        : `Request failed with status ${res.status}.`;
    const err = new Error(message) as Error & {
      status?: number;
      fieldErrors?: Record<string, string[]>;
      referenceCode?: string;
    };
    err.status = res.status;
    if (json.fieldErrors && typeof json.fieldErrors === 'object') {
      err.fieldErrors = json.fieldErrors as Record<string, string[]>;
    }
    if (typeof json.referenceCode === 'string') {
      err.referenceCode = json.referenceCode;
    }
    throw err;
  }
  return json as T;
}

export interface PropertiesResponse {
  properties: Property[];
  total: number;
  totalPublished: number;
  locationCounts: Record<string, number>;
}

export async function fetchProperties(
  filters?: Partial<PropertyFilters> & { featured?: boolean },
  signal?: AbortSignal
): Promise<PropertiesResponse> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.featured) params.set('featured', 'true');
    if (filters.type && filters.type !== 'All') params.set('type', filters.type);
    if (filters.location && filters.location !== 'All') params.set('location', filters.location);
    if (filters.listingType && filters.listingType !== 'All') {
      params.set('listingType', filters.listingType);
    }
    if (filters.minPrice) params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
    if (filters.bathrooms) params.set('bathrooms', filters.bathrooms);
    if (filters.minArea) params.set('minArea', filters.minArea);
    if (filters.areaUnit && filters.areaUnit !== 'All') params.set('areaUnit', filters.areaUnit);
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.sort) params.set('sort', filters.sort);
  }
  const qs = params.toString();
  const res = await fetch(`/api/properties${qs ? `?${qs}` : ''}`, { signal });
  return parseResponse<PropertiesResponse>(res);
}

export async function fetchPropertyById(
  id: string,
  signal?: AbortSignal
): Promise<{ property: Property; related: Property[] }> {
  const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, { signal });
  return parseResponse<{ property: Property; related: Property[] }>(res);
}

export async function fetchSiteSettings(signal?: AbortSignal): Promise<SiteSettings> {
  const res = await fetch('/api/settings', { signal });
  const data = await parseResponse<{ settings: SiteSettings }>(res);
  return data.settings;
}

export interface SubmitInquiryPayload {
  fullName: string;
  phone: string;
  email: string;
  interestedIn: string;
  preferredLocation: string;
  budget: string;
  message: string;
  propertyId?: string | null;
  idempotencyKey?: string;
}

export async function submitInquiry(payload: SubmitInquiryPayload): Promise<{
  id: string;
  referenceCode: string;
  createdAt: string;
}> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{
    success: boolean;
    inquiry: { id: string; referenceCode: string; createdAt: string };
  }>(res);
  return data.inquiry;
}

// Admin API (Authorization: Bearer held strictly in React memory)
function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function fetchAdminStatus(token: string | null): Promise<AdminStatus> {
  const res = await fetch('/api/admin/status', { headers: authHeaders(token) });
  return parseResponse<AdminStatus>(res);
}

export async function claimAdminSetup(password: string): Promise<{ token: string }> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseResponse<{ token: string }>(res);
}

export async function loginAdmin(password: string): Promise<{ token: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseResponse<{ token: string }>(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: authHeaders(token),
  });
}

export async function fetchAdminInquiries(token: string): Promise<Inquiry[]> {
  const res = await fetch('/api/admin/inquiries', { headers: authHeaders(token) });
  const data = await parseResponse<{ inquiries: Inquiry[] }>(res);
  return data.inquiries;
}

export async function updateInquiryStatus(
  token: string,
  id: string,
  status: InquiryStatus
): Promise<Inquiry> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  const data = await parseResponse<{ inquiry: Inquiry }>(res);
  return data.inquiry;
}

export async function fetchAdminProperties(token: string): Promise<Property[]> {
  const res = await fetch('/api/admin/properties', { headers: authHeaders(token) });
  const data = await parseResponse<{ properties: Property[] }>(res);
  return data.properties;
}

export async function createAdminProperty(
  token: string,
  payload: Omit<Property, 'id' | 'createdAt'>
): Promise<Property> {
  const res = await fetch('/api/admin/properties', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ property: Property }>(res);
  return data.property;
}

export async function updateAdminProperty(
  token: string,
  id: string,
  payload: Partial<Omit<Property, 'id' | 'createdAt'>>
): Promise<Property> {
  const res = await fetch(`/api/admin/properties/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ property: Property }>(res);
  return data.property;
}

export async function deleteAdminProperty(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/properties/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseResponse<{ ok: boolean }>(res);
}

export async function saveAdminSettings(
  token: string,
  payload: Omit<SiteSettings, 'updatedAt'>
): Promise<SiteSettings> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ settings: SiteSettings }>(res);
  return data.settings;
}
