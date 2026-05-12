const { test, expect } = require('@playwright/test');

test.describe('Login Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('form.login-form');
  });

  test('User can enter credentials and see loading and success', async ({ page }) => {
    await page.fill('input#email', 'user@example.com');
    await page.fill('input#password', 'testpass');

    await page.route('/api/login', route => {
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ token: 'mock-jwt-token' }),
        status: 200
      });
    });

    const [response] = await Promise.all([
      page.waitForResponse('/api/login'),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await page.waitForTimeout(300); // Wait mock for reload
    const storedJwt = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(storedJwt).toBe('mock-jwt-token');
  });

  test('Shows error message on bad login', async ({ page }) => {
    await page.fill('input#email', 'baduser@example.com');
    await page.fill('input#password', 'badpass');

    await page.route('/api/login', route => {
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Incorrect credentials' }),
        status: 401
      });
    });

    await page.click('button[type="submit"]');
    await expect(page.getByText('Incorrect credentials')).toBeVisible();
  });

  test('Shows loading state on submit', async ({ page }) => {
    await page.fill('input#email', 'foo@foo.com');
    await page.fill('input#password', 'pass123');

    await page.route('/api/login', async (route) => {
      // Delay response for visible loading
      await new Promise(resolve => setTimeout(resolve, 500));
      route.fulfill({ status: 200, body: JSON.stringify({ token: 'jwt' }) });
    });

    await page.click('button[type="submit"]');

    await expect(page.getByText(/logging in/i)).toBeVisible();
  });
});
