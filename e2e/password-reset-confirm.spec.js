const { test, expect } = require('@playwright/test');

test.describe('Password Reset Confirmation UI', () => {
  test('success path - the user submits their new password and sees success', async ({ page }) => {
    await page.route('**/api/password-reset/confirm', async route => {
      expect((await route.request().postDataJSON()).token).toMatch(/\w+/);
      // Simulate API latency so loading button is present
      await new Promise(r => setTimeout(r, 350));
      await route.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/password-reset/confirm?token=abc123');
    // Ensure page loads
    await expect(page.getByRole('heading', { name: /reset password/i })).toBeVisible();
    const input = page.getByLabel('New Password');
    await input.fill('NewSecurePass1!');
    // Submit and test loading state
    const submitBtn = page.getByRole('button', { name: /^reset password$/i });
    // Start click, but do not await
    const clickPromise = submitBtn.click();
    await expect(page.getByRole('button', { name: /resetting password/i })).toBeDisabled();
    await clickPromise;
    // Success message rendered
    await expect(page.getByRole('status')).toHaveText(/your password has been reset successfully/i);
  });

  test('failure path - API returns error, shows error message', async ({ page }) => {
    await page.route('**/api/password-reset/confirm', async route => {
      // Add delay to test loading state
      await new Promise(r => setTimeout(r, 350));
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid token or password.' })
      });
    });
    await page.goto('/password-reset/confirm?token=badtoken');
    await page.getByLabel('New Password').fill('S0meh@rdpass!');
    const submitBtn = page.getByRole('button', { name: /^reset password$/i });
    const clickPromise = submitBtn.click();
    await expect(page.getByRole('button', { name: /resetting password/i })).toBeDisabled();
    await clickPromise;
    // Error is shown
    await expect(page.getByRole('alert')).toHaveText(/invalid token or password/i);
    // Button is enabled again
    await expect(page.getByRole('button', { name: /^reset password$/i })).toBeEnabled();
  });

  test('network error is shown', async ({ page }) => {
    await page.route('**/api/password-reset/confirm', async route => {
      await new Promise(r => setTimeout(r, 350));
      await route.abort();
    });
    await page.goto('/password-reset/confirm?token=zzz');
    await page.getByLabel('New Password').fill('ValidPass222!!');
    const submitBtn = page.getByRole('button', { name: /^reset password$/i });
    const clickPromise = submitBtn.click();
    await expect(page.getByRole('button', { name: /resetting password/i })).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole('alert')).toHaveText(/network error/i);
  });

  test('button is disabled until password entered (required)', async ({ page }) => {
    await page.goto('/password-reset/confirm?token=tok1');
    const btn = page.getByRole('button', { name: /^reset password$/i });
    // Button should be disabled on load
    await expect(btn).toBeDisabled();
    await page.getByLabel('New Password').fill('pppppppp');
    await expect(btn).toBeEnabled();
  });
});
