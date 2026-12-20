const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface ApiRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | null | undefined>;
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  isNetworkError: boolean;

  constructor(
    message: string,
    options: { status?: number; data?: unknown; isNetworkError?: boolean } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.data = options.data ?? null;
    this.isNetworkError = Boolean(options.isNetworkError);
  }
}

/**
 * Determines whether an error indicates the backend is unreachable
 * (network outage, DNS/connection refusal, timeout, or 502/503/504 gateway failure).
 *
 * Authentication (401), authorization (403), validation (422), not-found (404),
 * and genuine backend application errors (400/409/500) return false so they are
 * never silently disguised as offline demo fallbacks.
 */
export function isBackendUnavailableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return true;
    }
    return error.status === 502 || error.status === 503 || error.status === 504;
  }

  if (error instanceof TypeError) {
    return true;
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return true;
  }

  return false;
}

/**
 * Determines whether an error is a 5xx backend server failure (such as
 * an uninitialized SQLite/PostgreSQL database returning HTTP 500).
 * Authentication (401), authorization (403), not-found (404), and validation (422)
 * errors always return false.
 */
export function isBackendServerError(error: unknown): boolean {
  return error instanceof ApiError && error.status >= 500;
}

export function canFallbackToDemoCatalog(error: unknown): boolean {
  return isBackendUnavailableError(error) || isBackendServerError(error);
}

const buildUrl = (
  endpoint: string,
  params?: ApiRequestOptions['params']
): string => {
  const url = new URL(`${API_URL}${endpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
};

export async function apiFetch<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { params, ...requestOptions } = options;

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  let response: Response;

  try {
    response = await fetch(buildUrl(endpoint, params), {
      ...requestOptions,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(requestOptions.headers || {}),
      },
      cache: 'no-store',
    });
  } catch (networkError) {
    throw new ApiError(
      networkError instanceof Error
        ? networkError.message
        : 'Unable to reach the server.',
      { status: 0, isNetworkError: true }
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      { status: response.status, data, isNetworkError: false }
    );
  }

  return data as T;
}

interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
}

interface GenericApiData {
  data?: unknown;
  restaurants?: unknown;
  users?: unknown;
  reservations?: unknown;
  tables?: unknown;
  [key: string]: unknown;
}

const api = {
  get: async <T = GenericApiData>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> => {
    const data = await apiFetch<T>(endpoint, {
      ...options,
      method: 'GET',
    });

    return { data, status: 200, ok: true };
  },

  post: async <T = GenericApiData>(
    endpoint: string,
    body?: unknown,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> => {
    const data = await apiFetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    return { data, status: 200, ok: true };
  },

  put: async <T = GenericApiData>(
    endpoint: string,
    body?: unknown,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> => {
    const data = await apiFetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    return { data, status: 200, ok: true };
  },

  patch: async <T = GenericApiData>(
    endpoint: string,
    body?: unknown,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> => {
    const data = await apiFetch<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    return { data, status: 200, ok: true };
  },

  delete: async <T = GenericApiData>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> => {
    const data = await apiFetch<T>(endpoint, {
      ...options,
      method: 'DELETE',
    });

    return { data, status: 200, ok: true };
  },
};

export default api;

export { API_URL };
