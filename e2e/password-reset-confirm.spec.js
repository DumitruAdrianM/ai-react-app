const { test, expect } = require('@playwright/test');

test('password reset success submits token and password, shows success, with loading state', async ({ page }) => {
  await page.goto('/reset-password/confirm?token=abc123');

  // 1. Mock the API with a delay so the loading state is observable
  await page.route('**/api/auth/confirm-password-reset', async route => {
    await new Promise(r => setTimeout(r, 400));
    const body = route.request().postDataJSON();
    expect(body.token).toBe('abc123');
    expect(body.password).toBe('NewPa$$w0rd');
    await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) });
  });

  // Fill form with exact label matches to avoid substring ambiguity
  await page.getByLabel(/^New Password:$/).fill('NewPa$$w0rd');
  await page.getByLabel(/^Confirm New Password:$/).fill('NewPa$$w0rd');

  // 2. Fire the click but DO NOT await the fetch response yet
  const clickPromise = page.click('button[type="submit"]');

  // 3. While the mock is still sleeping, assert the loading UI
  await expect(page.getByRole('button', { name: /resetting/i })).toBeDisabled();

  // 4. NOW wait for the click action to settle
  await clickPromise;

  // 5. Assert the post-loading state (success message visible)
  await expect(page.getByText('Your password has been reset. You can now sign in.')).toBeVisible();
});

test('password reset failure shows error message', async ({ page }) => {
  await page.goto('/reset-password/confirm?token=badtoken');

  await page.route('**/api/auth/confirm-password-reset', async route => {
    await route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Invalid or expired token' }),
    });
  });

  await page.getByLabel(/^New Password:$/).fill('SomePass123!');
  await page.getByLabel(/^Confirm New Password:$/).fill('SomePass123!');

  await page.click('button[type="submit"]');

  await expect(page.getByText('Invalid or expired token')).toBeVisible();
  await expect(page.getByRole('button', { name: /^reset password$/i })).toBeEnabled();
});
