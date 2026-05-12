const { test, expect } = require('@playwright/test');

test.describe('Login UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('User can enter credentials and submit successfully', async ({ page }) => {
    await page.route('/api/login', async (route) => {
      const body = await route.request().postDataJSON();
      if (body.email === 'test@example.com' && body.password === 'correctpass') {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ token: 'fake-jwt-token' })
        });
      } else {
        route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Invalid email or password' })
        });
      }
    });

    await page.fill('#email', 'test@example.com');
    await page.fill('#password', 'correctpass');
    await page.click('button[type="submit"]');

    // Button should show loading state
    await expect(page.locator('button[type="submit"]')).toHaveText('Logging in...');

    // Wait for possible UI update (loading ends)
    await expect(page.locator('button[type="submit"]')).toHaveText('Login', { timeout: 3000 });

    // JWT should be stored in localStorage
    const token = await page.evaluate(() => window.localStorage.getItem('jwt'));
    expect(token).toBe('fake-jwt-token');
    // No error shown
    await expect(page.locator('.error')).toHaveCount(0);
  });

  test('Shows error when credentials are incorrect', async ({ page }) => {
    await page.route('/api/login', route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid email or password' })
      });
    });
    await page.fill('#email', 'wrong@example.com');
    await page.fill('#password', 'badpass');
    await page.click('button[type="submit"]');
    // Show loading state
    await expect(page.locator('button[type="submit"]')).toHaveText('Logging in...');
    // Wait for error
    await expect(page.locator('.error')).toHaveText(/invalid email or password/i, { timeout: 2000 });
    // No JWT in localStorage
    const token = await page.evaluate(() => window.localStorage.getItem('jwt'));
    expect(token).toBeNull();
    // Button back to normal
    await expect(page.locator('button[type="submit"]')).toHaveText('Login', { timeout: 2000 });
  });

  test('Submit button is disabled and input fields are blocked while loading', async ({ page }) => {
    // Simulate network delay
    await page.route('/api/login', async (route) => {
      await new Promise(res => setTimeout(res, 1500));
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: 'delayed-jwt-token' })
      });
    });
    await page.fill('#email', 'delay@example.com');
    await page.fill('#password', 'waitforit');
    await page.click('button[type="submit"]');

    // All fields and button should be disabled
    await expect(page.locator('#email')).toBeDisabled();
    await expect(page.locator('#password')).toBeDisabled();
    await expect(page.locator('button[type="submit"]')).toBeDisabled();

    // Wait until loading finishes
    await expect(page.locator('button[type="submit"]')).toHaveText('Login', { timeout: 3000 });
    await expect(page.locator('#email')).toBeEnabled();
    await expect(page.locator('#password')).toBeEnabled();
  });
});
