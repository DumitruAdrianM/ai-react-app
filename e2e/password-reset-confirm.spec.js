const { test, expect } = require('@playwright/test');

test('submits token and new password, shows success', async ({ page }) => {
  await page.route('**/api/auth/confirm-password-reset', async route => {
    const bodyRaw = route.request().postData() || '{}';
    const body = JSON.parse(bodyRaw);
    expect(body).toEqual({ token: 'abc123', password: 'NewPass123!' });
    await route.fulfill({ status: 200, body: JSON.stringify({}) });
  });

  await page.goto('/reset-password?token=abc123');

  await page.getByLabel('New Password:', { exact: true }).fill('NewPass123!');
  await page.getByLabel('Confirm New Password:', { exact: true }).fill('NewPass123!');
  await page.getByRole('button', { name: /^reset password$/i }).click();

  await expect(page.getByText(/your password has been reset/i)).toBeVisible();
});

test('shows API error message on failure', async ({ page }) => {
  await page.route('**/api/auth/confirm-password-reset', async route => {
    await route.fulfill({ status: 400, body: JSON.stringify({ message: 'Invalid token' }) });
  });

  await page.goto('/reset-password?token=badtok');

  await page.getByLabel('New Password:', { exact: true }).fill('NewPass123!');
  await page.getByLabel('Confirm New Password:', { exact: true }).fill('NewPass123!');
  await page.getByRole('button', { name: /^reset password$/i }).click();

  await expect(page.getByText(/invalid token/i)).toBeVisible();
});

test('loading state disables submit button during request', async ({ page }) => {
  // 1. Mock the API with a delay so the loading state is observable
  await page.route('**/api/auth/confirm-password-reset', async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({ status: 400, body: JSON.stringify({ message: 'Temporary error' }) });
  });

  await page.goto('/reset-password?token=slowtoken');

  await page.getByLabel('New Password:', { exact: true }).fill('NewPass123!');
  await page.getByLabel('Confirm New Password:', { exact: true }).fill('NewPass123!');

  // 2. Fire the click but DO NOT await the fetch response yet
  const clickPromise = page.click('button[type="submit"]');

  // 3. While the mock is still sleeping, assert the loading UI
  await expect(page.getByRole('button', { name: /resetting\.\.\./i })).toBeDisabled();

  // 4. NOW wait for the click action to settle
  await clickPromise;

  // 5. Assert the post-loading state
  await expect(page.getByRole('button', { name: /^reset password$/i })).toBeEnabled();
});
