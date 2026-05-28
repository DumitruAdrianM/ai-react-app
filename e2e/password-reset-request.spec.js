const { test, expect } = require('@playwright/test');

// Success flow: submits email, shows confirmation, disables during submission
test('password reset request submits email, disables during submission, and shows confirmation', async ({ page }) => {
  await page.goto('/password-reset');

  let capturedBody = null;
  await page.route('**/api/auth/request-password-reset', async route => {
    await new Promise(r => setTimeout(r, 400));
    const req = route.request();
    try {
      capturedBody = req.postDataJSON();
    } catch {
      capturedBody = null;
    }
    await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) });
  });

  await page.getByLabel(/email/i).fill('user@example.com');

  const clickPromise = page.click('button[type="submit"]');

  await expect(page.getByRole('button', { name: /sending/i })).toBeDisabled();

  await clickPromise;

  await expect(page.getByText(/check your email for password reset instructions/i)).toBeVisible();
  expect(capturedBody && capturedBody.email).toBe('user@example.com');
});

// Error flow: shows error and form is re-enabled
test('password reset request shows error on failure and re-enables form', async ({ page }) => {
  await page.goto('/password-reset');

  await page.route('**/api/auth/request-password-reset', async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({ status: 400, body: JSON.stringify({ message: 'No account found' }) });
  });

  await page.getByLabel(/email/i).fill('missing@example.com');

  const clickPromise = page.click('button[type="submit"]');

  await expect(page.getByRole('button', { name: /sending/i })).toBeDisabled();

  await clickPromise;

  await expect(page.getByText(/no account found/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /^send reset link$/i })).toBeEnabled();
  await expect(page.getByLabel(/email/i)).toBeEnabled();
});
