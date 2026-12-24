export type DataServiceMode = 'connected' | 'mock';

const env = (import.meta as unknown as { env?: Record<string, string> })?.env || {};

export const API_CONFIG = {
  mode: (env.VITE_APP_MODE || env.VITE_API_MODE || 'mock') as DataServiceMode,
  baseUrl: env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  wsUrl: env.VITE_WS_URL || 'ws://localhost:8080/ws',
  demoEnabled: env.VITE_DEMO_ENABLED !== 'false',
};

const TOKEN_STORAGE_KEY = 'quotewise_jwt_token';

export function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export class ApiConnectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiConnectionError';
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  let response: Response;
  try {
    response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      credentials: 'include',
      ...options,
      headers,
    });
  } catch {
    throw new ApiConnectionError(
      `Cannot connect to QuoteWise API at ${API_CONFIG.baseUrl}. Ensure Spring Boot backend is running.`
    );
  }

  if (!response.ok) {
    let msg = response.statusText || `HTTP ${response.status}`;
    try {
      const json = await response.json();
      msg = json.message || json.error || msg;
    } catch {
      const txt = await response.text().catch(() => '');
      if (txt) msg = txt;
    }
    throw new Error(msg);
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}
