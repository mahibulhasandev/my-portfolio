const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export function buildApiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string[]>;
  data: unknown;

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string[]> = {},
    data: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.data = data;
  }
}

let csrfPromise: Promise<void> | null = null;

export async function ensureCsrfToken(force = false): Promise<void> {
  if (!force && getCookie('csrftoken')) {
    return;
  }
  if (!csrfPromise || force) {
    csrfPromise = fetch(buildApiUrl('/api/v1/auth/csrf/'), {
      method: 'GET',
      credentials: 'include',
    })
      .then(() => undefined)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

function parseErrorPayload(data: unknown, status: number): { message: string; fieldErrors: Record<string, string[]> } {
  const fieldErrors: Record<string, string[]> = {};
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === 'string') {
      return { message: record.detail, fieldErrors };
    }
    const messages: string[] = [];
    for (const [key, value] of Object.entries(record)) {
      if (Array.isArray(value)) {
        const list = value.map((item) => String(item));
        fieldErrors[key] = list;
        messages.push(`${key}: ${list.join(', ')}`);
      } else if (typeof value === 'string') {
        fieldErrors[key] = [value];
        messages.push(`${key}: ${value}`);
      }
    }
    if (messages.length > 0) {
      return { message: messages[0], fieldErrors };
    }
  }
  if (status === 429) {
    return { message: 'Too many requests. Please wait a little and try again.', fieldErrors };
  }
  if (status === 401 || status === 403) {
    return { message: 'You are not authorized to perform this action.', fieldErrors };
  }
  if (status === 404) {
    return { message: 'The requested resource was not found.', fieldErrors };
  }
  return { message: `Request failed (${status}).`, fieldErrors };
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipCsrf?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method);

  if (isMutation && !options.skipCsrf) {
    await ensureCsrfToken();
  }

  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;

  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    body = JSON.stringify(options.body);
  }

  if (isMutation) {
    const csrfToken = getCookie('csrftoken');
    if (csrfToken) {
      headers.set('X-CSRFToken', csrfToken);
    }
  }

  const response = await fetch(buildApiUrl(path), {
    ...options,
    method,
    headers,
    body,
    credentials: 'include',
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  let data: unknown = null;
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    data = await response.text().catch(() => null);
  }

  if (!response.ok) {
    const parsed = parseErrorPayload(data, response.status);
    throw new ApiError(parsed.message, response.status, parsed.fieldErrors, data);
  }

  return data as T;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** idx;
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function formatMonthYear(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
