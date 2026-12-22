import { expect, test } from '@playwright/test';

test.describe('Blue Waves Public Website, Localization & Security Smoke Suite', () => {
  test('homepage renders brand hero and 4 primary CTAs without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('YOUR MUSIC. YOUR DREAM. YOUR WAVES.')).toBeVisible();
    await expect(page.getByRole('link', { name: /Book Studio/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Join Music Classes/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Book Free Demo/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Listen to Our Work/i })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });

  test('Hindi locale renders translated hero heading', async ({ page }) => {
    await page.goto('/hi');
    await expect(page.getByText('आपका संगीत। आपका सपना। आपकी लहरें।')).toBeVisible();
  });

  test('Courses catalog filters across all 25 programs', async ({ page }) => {
    await page.goto('/courses');
    await expect(page.getByText(/of 25 configurable programs/i)).toBeVisible();
    await page.getByRole('button', { name: 'DAW Software' }).click();
    await expect(page.getByText('FL Studio')).toBeVisible();
    await expect(page.getByText('Ableton Live')).toBeVisible();
  });

  test('Online Admission enforces DPDP minor (<18) guardian requirement', async ({ page }) => {
    await page.goto('/admission');
    await page.getByLabel(/Student Full Name/i).fill('Minor Test');
    await page.locator('input[type="date"]').first().fill('2015-05-10');
    await expect(page.getByText(/Minor/i)).toBeVisible();
    await page.getByRole('button', { name: 'B' }).click();
    await expect(page.getByText(/DPDP Act 2023/i)).toBeVisible();
  });

  test('robots.txt disallows private portals and APIs', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.ok()).toBe(true);
    const body = await res.text();
    expect(body).toContain('Disallow: /admin/');
    expect(body).toContain('Disallow: /student/');
    expect(body).toContain('Disallow: /faculty-portal/');
    expect(body).toContain('Disallow: /api/');
  });

  test('health endpoint reports clean status without leaking secrets', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBe(true);
    const json = await res.json();
    expect(json.status).toBe('ok');
    expect(JSON.stringify(json)).not.toMatch(/eyJ|sk_|whsec_|SECRET/i);
  });
});
