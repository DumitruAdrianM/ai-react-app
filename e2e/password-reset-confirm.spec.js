const { test, expect } = require('@playwright/test');

const endpoint = '**/api/auth/confirm-password-reset';

test('password reset submits token + password and shows success (with loading state)', async ({ page }) => {
  await page.goto('/reset-password?token=abc123');

  await page.route(endpoint, async route => {
    await new Promise(r => setTimeout(r, 400));
    const req = route.request();
    const body = req.postDataJSON();
    expect(body).toEqual({ token: 'abc123', password: 'NewP@ssw0rd!' });
    await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) });
  });

  await page.getByLabel('New Password:', { exact: true }).fill('NewP@ssw0rd!');
  await page.getByLabel('Confirm New Password:', { exact: true }).fill('NewP@ssw0rd!');

  const clickPromise = page.click('button[type="submit"]');

  await expect(page.getByRole('button', { name: /resetting\.\.\./i })).toBeDisabled();

  await clickPromise;

  await expect(page.getByText('Your password has been reset. You can now sign in.')).toBeVisible();
});

test('password reset shows server error on failure', async ({ page }) => {
  await page.goto('/reset-password?token=badtoken');

  await page.route(endpoint, async route => {
    await route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Invalid or expired token' }),
    });
  });

  await page.getByLabel('New Password:', { exact: true }).fill('SomePass!23');
  await page.getByLabel('Confirm New Password:', { exact: true }).fill('SomePass!23');

  const [response] = await Promise.all([
    page.waitForResponse(endpoint),
    page.click('button[type="submit"]'),
  ]);
  expect(response.status()).toBe(400);

  await expect(page.getByText('Invalid or expired token')).toBeVisible();
});
