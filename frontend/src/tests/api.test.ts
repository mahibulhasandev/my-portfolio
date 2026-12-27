import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiRequest, formatBytes, isSafeHttpUrl } from '@/services/api';

describe('API client helpers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.cookie = 'csrftoken=abc123csrf';
  });

  it('sends credentials and X-CSRFToken header on mutations', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ ok: true }),
    } as Response);

    const data = await apiRequest<{ ok: boolean }>('/api/v1/admin/skills/', {
      method: 'POST',
      body: { name: 'Python' },
    });
    expect(data.ok).toBe(true);
    const [, init] = spy.mock.calls[0];
    expect((init as RequestInit).credentials).toBe('include');
    const headers = new Headers((init as RequestInit).headers);
    expect(headers.get('X-CSRFToken')).toBe('abc123csrf');
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('throws structured ApiError with field errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 400,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ email: ['Enter a valid email address.'] }),
    } as Response);

    await expect(
      apiRequest('/api/v1/contact/messages/', { method: 'POST', body: { email: 'bad' } }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      fieldErrors: { email: ['Enter a valid email address.'] },
    });
    expect(new ApiError('fail', 400)).toBeInstanceOf(Error);
  });

  it('validates safe http/https URLs and formats file sizes', () => {
    expect(isSafeHttpUrl('https://github.com/test')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(formatBytes(1536)).toBe('1.5 KB');
  });
});
