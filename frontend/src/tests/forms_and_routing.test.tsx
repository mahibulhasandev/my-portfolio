import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '@/features/auth/AuthContext';
import { ToastProvider } from '@/features/toast/ToastContext';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

function mockFetchResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: () => Promise.resolve(body),
  } as Response);
}

describe('Forms & Routing', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.cookie = 'csrftoken=test-csrf-token';
  });

  it('validates ContactPage and submits valid message', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      mockFetchResponse({ id: 1, detail: 'Message received!' }, 201),
    );

    render(
      <MemoryRouter initialEntries={['/contact']}>
        <Routes>
          <Route
            element={
              <Outlet
                context={{
                  profile: null,
                  settings: null,
                }}
              />
            }
          >
            <Route path="/contact" element={<ContactPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    // Submit empty -> validation errors shown, no fetch call
    await user.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Please review the highlighted fields/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    // Fill valid inputs and submit
    await user.type(screen.getByLabelText(/Name/i), 'Jane Recruiter');
    await user.type(screen.getByLabelText(/Email/i), 'jane@example.com');
    await user.type(screen.getByLabelText(/Subject/i), 'Django Internship');
    await user.type(
      screen.getByLabelText(/Message/i),
      'We would love to discuss an internship opportunity.',
    );
    await user.click(screen.getByRole('button', { name: /Send Message/i }));

    expect(await screen.findByText('Message received!')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, init] = fetchSpy.mock.calls[0];
    expect((init as RequestInit).credentials).toBe('include');
    const headers = new Headers((init as RequestInit).headers);
    expect(headers.get('X-CSRFToken')).toBe('test-csrf-token');
  });

  it('redirects unauthenticated users from protected admin routes to /admin/login', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      mockFetchResponse({ detail: 'Authentication credentials were not provided.' }, 403),
    );

    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/admin/dashboard" element={<div>Secret Dashboard</div>} />
              </Route>
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: /Admin Sign In/i })).toBeInTheDocument();
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  it('logs in admin and displays error on invalid credentials', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/auth/me/')) return mockFetchResponse({ detail: 'Unauthorized' }, 403);
      if (url.includes('/auth/csrf/')) return mockFetchResponse({ detail: 'ok' }, 200);
      if (url.includes('/auth/login/')) {
        return mockFetchResponse({ detail: 'Invalid username or password.' }, 401);
      }
      return mockFetchResponse({}, 404);
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route path="/admin/login" element={<AdminLoginPage />} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/Username or Email/i), 'wrong');
    await user.type(screen.getByLabelText(/Password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText('Invalid username or password.')).toBeInTheDocument();
  });
});
