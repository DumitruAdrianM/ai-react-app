const { test, expect } = require('@playwright/test');

test.describe('Password Reset Confirmation UI', () => {
  test.beforeEach(async ({ page }) => {
    // Go to the reset confirm page with a token in URL
    await page.goto('/?token=test-token');
    await page.waitForSelector('form.password-reset-confirm-form');
  });

  test('User can submit a new password and sees success', async ({ page }) => {
    // Mock API
    await page.route('/api/password-reset-confirm', async route => {
      await new Promise(res => setTimeout(res, 350));
      route.fulfill({ status: 200, body: '{}' });
    });
    await page.fill('#prc-password', 'NewSecret#44');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /resetting.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveText(/password has been reset/i);
    await expect(page.getByRole('button', { name: /reset password/i })).toBeDisabled();
    await expect(page.locator('#prc-password')).toBeDisabled();
    await expect(page.locator('.error')).toHaveCount(0);
  });

  test('Shows error from backend on failure', async ({ page }) => {
    await page.route('/api/password-reset-confirm', async route => {
      await new Promise(res => setTimeout(res, 130));
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Token expired or invalid' })
      });
    });
    await page.fill('#prc-password', 'BadPassword!!');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /resetting.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveText('Token expired or invalid');
    await expect(page.getByRole('button', { name: /reset password/i })).toBeEnabled();
    await expect(page.locator('#prc-password')).toBeEnabled();
  });

  test('Handles network error', async ({ page }) => {
    await page.route('/api/password-reset-confirm', async route => {
      await new Promise(res => setTimeout(res, 90));
      await route.abort();
    });
    await page.fill('#prc-password', 'Qwe!@#');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /resetting.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveText('Network error.');
    await expect(page.getByRole('button', { name: /reset password/i })).toBeEnabled();
    await expect(page.locator('#prc-password')).toBeEnabled();
  });

  test('Form disables field/button on submit, stays disabled on success, re-enables on error', async ({ page }) => {
    // Success disables all after
    await page.route('/api/password-reset-confirm', async route => {
      await new Promise(res => setTimeout(res, 210));
      route.fulfill({ status: 200, body: '{}' });
    });
    await page.fill('#prc-password', 'AllDone');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /resetting.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(1);
    await expect(page.locator('#prc-password')).toBeDisabled();
    await expect(page.getByRole('button', { name: /reset password/i })).toBeDisabled();
    // Reload for error test
    await page.goto('/?token=other');
    await page.waitForSelector('form.password-reset-confirm-form');
    await page.route('/api/password-reset-confirm', async route => {
      await new Promise(res => setTimeout(res, 60));
      route.fulfill({ status: 400, contentType: 'application/json', body: '{"message": "Weak password"}' });
    });
    await page.fill('#prc-password', 'x');
    const failClickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /resetting.../i })).toBeDisabled();
    await failClickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveText(/weak password/i);
    await expect(page.locator('#prc-password')).toBeEnabled();
    await expect(page.getByRole('button', { name: /reset password/i })).toBeEnabled();
  });

  test('Submit is disabled until password is typed', async ({ page }) => {
    await expect(page.getByRole('button', { name: /reset password/i })).toBeDisabled();
    await page.fill('#prc-password', '    ');
    await expect(page.getByRole('button', { name: /reset password/i })).toBeDisabled();
    await page.fill('#prc-password', 'Abcdef');
    await expect(page.getByRole('button', { name: /reset password/i })).toBeEnabled();
  });
});
