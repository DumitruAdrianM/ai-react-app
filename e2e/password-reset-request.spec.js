const { test, expect } = require('@playwright/test');

test.describe('Password Reset Request UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('form.password-reset-form');
  });

  test('User can submit a valid email and receives confirmation', async ({ page }) => {
    await page.route('/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 350));
      await route.fulfill({ status: 200, body: '{}' });
    });
    await page.fill('#prr-email', 'alpha@email.com');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /sending.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveText(/a password reset link has been sent/i);
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeDisabled();
    await expect(page.locator('#prr-email')).toBeDisabled();
    await expect(page.locator('.error')).toHaveCount(0);
  });

  test('Shows error when email not found or backend fails', async ({ page }) => {
    await page.route('/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 180));
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Email not found' })
      });
    });
    await page.fill('#prr-email', 'not@found.com');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /sending.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(0);
    await expect(page.locator('.error')).toHaveText('Email not found');
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeEnabled();
    await expect(page.locator('#prr-email')).toBeEnabled();
  });

  test('Handles network error gracefully', async ({ page }) => {
    await page.route('/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 100));
      await route.abort();
    });
    await page.fill('#prr-email', 'fail@nowhere.com');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /sending.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(0);
    await expect(page.locator('.error')).toHaveText('Unable to process request.');
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeEnabled();
    await expect(page.locator('#prr-email')).toBeEnabled();
  });

  test('Form disables input and button on submit, re-enables on error, keeps disabled on success', async ({ page }) => {
    // Success: form is disabled after submission
    await page.route('/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 370));
      await route.fulfill({ status: 200, body: '{}' });
    });
    await page.fill('#prr-email', 'foo@bar.com');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /sending.../i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('.confirmation')).toHaveCount(1);
    await expect(page.locator('#prr-email')).toBeDisabled();
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeDisabled();

    // Reload for error scenario
    await page.reload();
    await page.waitForSelector('form.password-reset-form');
    await page.route('/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 90));
      await route.fulfill({ status: 400, contentType: 'application/json', body: '{"message": "Bad Email"}' });
    });
    await page.fill('#prr-email', 'fail@fail.com');
    const errorClickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /sending.../i })).toBeDisabled();
    await errorClickPromise;
    await expect(page.locator('.error')).toHaveText(/bad email/i);
    await expect(page.locator('#prr-email')).toBeEnabled();
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeEnabled();
  });

  test('Submit is disabled until a (non-empty) email is typed', async ({ page }) => {
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeDisabled();
    await page.fill('#prr-email', '   ');
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeDisabled();
    await page.fill('#prr-email', 'john@email.com');
    await expect(page.getByRole('button', { name: /send password reset link/i })).toBeEnabled();
  });
});
