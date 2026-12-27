import { expect, test } from '@playwright/test';

const ADMIN_USER = process.env.E2E_ADMIN_USERNAME || 'e2e_admin';
const ADMIN_PASS = process.env.E2E_ADMIN_PASSWORD || 'E2eStrongPass!2026';

test.describe.serial('Portfolio & Admin CMS End-to-End', () => {
  test('public homepage displays Mahibul Hasan, headline, skills, and initial project', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mahibul Hasan' })).toBeVisible();
    await expect(page.getByText('Python Django Developer').first()).toBeVisible();
    await expect(
      page.getByText('Building reliable web applications with Python, Django & React.'),
    ).toBeVisible();
    await expect(page.getByText('HMS Software Mechanics M10')).toBeVisible();
  });

  test('projects listing and detail page work for published project', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.getByText('HMS Software Mechanics M10')).toBeVisible();
    await page.getByRole('link', { name: /HMS Software Mechanics M10/i }).first().click();
    await expect(page).toHaveURL(/\/projects\/hms-software-mechanics-m10/);
    await expect(
      page.getByRole('heading', { name: 'HMS Software Mechanics M10' }),
    ).toBeVisible();
  });

  test('contact form submits message to backend', async ({ page }) => {
    await page.goto('/contact');
    await page.getByLabel(/Name/i).fill('E2E Visitor');
    await page.getByLabel(/Email/i).fill('e2e-visitor@example.com');
    await page.getByLabel(/Subject/i).fill('E2E Portfolio Test');
    await page
      .getByLabel(/Message/i)
      .fill('Testing end-to-end contact form submission via Playwright.');
    await page.getByRole('button', { name: /Send Message/i }).click();
    await expect(page.getByText(/sent successfully/i)).toBeVisible();
  });

  test('unauthorized access to admin dashboard redirects to login', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole('heading', { name: /Admin Sign In/i })).toBeVisible();
  });

  test('admin login, message inbox verification, project draft/publish CRUD, and resume upload', async ({
    page,
    request,
  }) => {
    // 1. Login
    await page.goto('/admin/login');
    await page.getByLabel(/Username or Email/i).fill(ADMIN_USER);
    await page.getByLabel(/Password/i).fill(ADMIN_PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByRole('heading', { name: /Dashboard Overview/i })).toBeVisible();

    // 2. Verify contact message arrived in Inbox
    await page.getByRole('link', { name: /^Messages$/ }).click();
    await expect(page).toHaveURL(/\/admin\/messages/);
    await expect(page.getByText('E2E Portfolio Test')).toBeVisible();

    // 3. Create Draft project and verify NOT visible publicly
    await page.getByRole('link', { name: /^Projects$/ }).click();
    await page.getByRole('button', { name: /New Project/i }).click();
    const form = page.locator('form');
    await form.locator('input').nth(0).fill('E2E Draft Project');
    await form.locator('input').nth(2).fill('Temporary E2E draft summary.');
    await form.locator('textarea').fill('Detailed description for E2E test.');
    await form.getByRole('button', { name: /Create Project/i }).click();
    await expect(page.getByText('E2E Draft Project')).toBeVisible();

    // Public projects page must NOT show draft
    await page.goto('/projects');
    await expect(page.getByText('E2E Draft Project')).toHaveCount(0);

    // Publish project in admin
    await page.goto('/admin/projects');
    await page.getByRole('button', { name: 'Edit E2E Draft Project' }).click();
    await page.locator('form select').selectOption('published');
    await page.getByRole('button', { name: /Save Changes/i }).click();

    // Now visible publicly
    await page.goto('/projects');
    await expect(page.getByText('E2E Draft Project')).toBeVisible();

    // Clean up project
    await page.goto('/admin/projects');
    await page.getByRole('button', { name: 'Delete E2E Draft Project' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('E2E Draft Project')).toHaveCount(0);

    // 4. Resume upload, publish, verify public download, then delete
    await page.goto('/admin/resume');
    await page.getByLabel(/Title/i).fill('E2E Test Resume');
    await page.getByLabel(/PDF File/i).setInputFiles({
      name: 'e2e_resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n'),
    });
    await page.getByRole('button', { name: /Upload Resume/i }).click();
    await expect(page.getByText('E2E Test Resume')).toBeVisible();

    const dlResponse = await request.get('/api/v1/public/resume/download/');
    expect(dlResponse.status()).toBe(200);
    expect(dlResponse.headers()['content-type']).toContain('application/pdf');

    // Public hero shows Download Resume button
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Download Resume/i })).toBeVisible();

    // Clean up uploaded resume
    await page.goto('/admin/resume');
    await page.getByRole('button', { name: 'Delete E2E Test Resume' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('E2E Test Resume')).toHaveCount(0);
  });
});
