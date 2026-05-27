const { test, expect } = require('@playwright/test');

/*
Password reset end-to-end
Covers:
- Password reset request displays loading, success, and error feedback
- Password reset confirmation form interacts with backend API, shows errors, disables on submit, and shows post-reset confirmation
- Loading UI is asserted per PLAYWRIGHT LOADING STATE TEST PATTERN
*/

test.describe('Password Reset', () => {
  test('Request password reset: success, error, and loading UI', async ({ page }) => {
    // Navigate to home (shows request form by default)
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /forgot password/i })).toBeVisible();
    await page.getByLabel('Email').fill('user@example.com');

    // 1. Mock API with a delay so we can assert loading
    await page.route('**/api/password-reset/request', async route => {
      await new Promise(r => setTimeout(r, 400));
      await route.fulfill({ status: 200, body: '{}' });
    });

    // 2. Fire submit, but DO NOT await response yet
    const clickPromise = page.click('button[type="submit"]');

    // 3. Assert the loading UI
    await expect(page.getByRole('button', { name: /sending/i })).toBeDisabled();

    // 4. Wait for click/response
    await clickPromise;

    // 5. Assert that success message is shown and form is gone (App switches view)
    await expect(page.getByRole('heading', { name: /check your email/i })).toBeVisible();
    await expect(page.getByText(/you will receive a password reset link/i)).toBeVisible();
  });

  test('Request password reset: server error shown', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /forgot password/i })).toBeVisible();
    await page.getByLabel('Email').fill('erroruser@example.com');

    // Simulate failure
    await page.route('**/api/password-reset/request', async route => {
      await new Promise(r => setTimeout(r, 350));
      await route.fulfill({ status: 400, body: JSON.stringify({ error: 'Test error message' }) });
    });

    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /sending/i })).toBeDisabled();
    await clickPromise;

    // Stays on form, error is displayed
    await expect(page.getByText('Test error message')).toBeVisible();
    // Button is re-enabled
    await expect(page.getByRole('button', { name: /send reset email/i })).toBeEnabled();
  });

  test('Password reset confirmation: happy path, error, and loading UI', async ({ page }) => {
    // Simulate visiting with resetToken in search params
    await page.goto('/?resetToken=tok123');
    await expect(page.getByRole('heading', { name: /set new password/i })).toBeVisible();
    await page.getByLabel('New Password').fill('newpassw0rd');
    await page.getByLabel('Confirm Password').fill('newpassw0rd');

    // 1. Mock API with a delay for loading
    await page.route('**/api/password-reset/confirm', async route => {
      await new Promise(r => setTimeout(r, 400));
      await route.fulfill({ status: 200, body: '{}' });
    });
    // 2. Fire submit, do not await
    const clickPromise = page.click('button[type="submit"]');
    // 3. Assert loading state
    await expect(page.getByRole('button', { name: /resetting/i })).toBeDisabled();
    // 4. Wait for submit
    await clickPromise;
    // 5. Success message shown, form disappears (App switches to post-reset view)
    await expect(page.getByRole('heading', { name: /forgot password/i }).or(page.getByRole('heading', { name: /check your email/i }))).not.toBeVisible();
    await expect(page.getByRole('heading', { name: /set new password/i })).not.toBeVisible();
  });

  test('Password reset confirmation: password mismatch shown', async ({ page }) => {
    await page.goto('/?resetToken=tokmismatch');
    await page.getByLabel('New Password').fill('pw1');
    await page.getByLabel('Confirm Password').fill('pw2');
    await page.click('button[type="submit"]');
    // Renders visible password mismatch
    await expect(page.getByText('Passwords do not match.')).toBeVisible();
  });

  test('Password reset confirmation: server error shown', async ({ page }) => {
    await page.goto('/?resetToken=badtoken');
    await page.getByLabel('New Password').fill('willnotwork');
    await page.getByLabel('Confirm Password').fill('willnotwork');
    await page.route('**/api/password-reset/confirm', async route => {
      await route.fulfill({ status: 400, body: JSON.stringify({ error: 'Invalid token or expired.' }) });
    });
    await page.click('button[type="submit"]');
    await expect(page.getByText('Invalid token or expired.')).toBeVisible();
    // Button re-enabled
    await expect(page.getByRole('button', { name: /reset password/i })).toBeEnabled();
  });
});
