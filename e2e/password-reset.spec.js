const { test, expect } = require('@playwright/test');

// Request Password Reset - happy path with loading assertion
test('forgot password: submits email, shows loading, then success', async ({ page }) => {
  await page.route('**/api/auth/request-password-reset', async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) });
  });

  await page.goto('/forgot-password');
  await page.getByLabel('Email:').fill('user@example.com');

  const clickPromise = page.click('button[type="submit"]');

  await expect(page.getByRole('button', { name: /sending/i })).toBeDisabled();

  await clickPromise;

  await expect(page.getByText(/check your email for password reset instructions/i)).toBeVisible();
});

// Request Password Reset - backend error
test('forgot password: backend error shows message', async ({ page }) => {
  await page.route('**/api/auth/request-password-reset', async route => {
    await route.fulfill({ status: 400, body: JSON.stringify({ message: 'No user found with that email' }) });
  });

  await page.goto('/forgot-password');
  await page.getByLabel('Email:').fill('missing@example.com');

  const clickPromise = page.click('button[type="submit"]');
  await clickPromise;

  await expect(page.getByText(/no user found with that email/i)).toBeVisible();
});

// Confirm Reset - client-side validation prevents submit
test('reset password: mismatched passwords shows validation error without loading', async ({ page }) => {
  await page.goto('/reset-password?token=abc123');

  await page.getByLabel(/^New Password:$/).fill('Password1!');
  await page.getByLabel(/^Confirm New Password:$/).fill('Different2!');

  await page.click('button[type="submit"]');

  await expect(page.getByText(/passwords do not match/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /^reset password$/i })).toBeEnabled();
});

// Confirm Reset - happy path with loading assertion
test('reset password: submits new password, shows loading, then success', async ({ page }) => {
  await page.route('**/api/auth/confirm-password-reset', async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) });
  });

  await page.goto('/reset-password?token=abc123');

  await page.getByLabel(/^New Password:$/).fill('Password1!');
  await page.getByLabel(/^Confirm New Password:$/).fill('Password1!');

  const clickPromise = page.click('button[type="submit"]');

  await expect(page.getByRole('button', { name: /resetting/i })).toBeDisabled();

  await clickPromise;

  await expect(page.getByText(/your password has been reset/i)).toBeVisible();
});

// Confirm Reset - backend error shows message
test('reset password: backend error surfaced to user', async ({ page }) => {
  await page.route('**/api/auth/confirm-password-reset', async route => {
    await route.fulfill({ status: 400, body: JSON.stringify({ message: 'Bad token' }) });
  });

  await page.goto('/reset-password?token=bad');

  await page.getByLabel(/^New Password:$/).fill('Password1!');
  await page.getByLabel(/^Confirm New Password:$/).fill('Password1!');

  const clickPromise = page.click('button[type="submit"]');
  await clickPromise;

  await expect(page.getByText(/bad token/i)).toBeVisible();
});
