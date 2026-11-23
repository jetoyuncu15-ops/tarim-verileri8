import { getApiConfig } from '@/api/config';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface EdgeFunctionOptions {
  method?: 'GET' | 'POST';
  query?: Record<string, string | number>;
  body?: unknown;
}

export async function callEdgeFunction<T>(slug: string, options: EdgeFunctionOptions = {}): Promise<T> {
  const { url, anonKey } = getApiConfig();
  const search = options.query
    ? `?${new URLSearchParams(Object.entries(options.query).map(([k, v]) => [k, String(v)])).toString()}`
    : '';

  const response = await fetch(`${url}/functions/v1/${slug}${search}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error ?? `HTTP ${response.status}`, response.status);
  }
  return data as T;
}

export async function insertRow(table: string, row: unknown): Promise<void> {
  const { url, anonKey } = getApiConfig();

  const response = await fetch(`${url}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  });

  if (!response.ok) throw new ApiError(`Kayıt eklenemedi (HTTP ${response.status})`, response.status);
}
