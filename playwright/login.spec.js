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
    await expect(page.locator('button[type="submit"]')).toHaveText('Logging in...');
    await expect(page.locator('button[type="submit"]')).toHaveText('Login', { timeout: 3000 });
    const token = await page.evaluate(() => window.localStorage.getItem('jwt'));
    expect(token).toBe('fake-jwt-token');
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
    await expect(page.locator('button[type="submit"]')).toHaveText('Logging in...');
    await expect(page.locator('.error')).toHaveText(/invalid email or password/i, { timeout: 2000 });
    const token = await page.evaluate(() => window.localStorage.getItem('jwt'));
    expect(token).toBeNull();
    await expect(page.locator('button[type="submit"]')).toHaveText('Login', { timeout: 2000 });
  });

  test('Submit button is disabled and input fields are blocked while loading', async ({ page }) => {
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
    await expect(page.locator('#email')).toBeDisabled();
    await expect(page.locator('#password')).toBeDisabled();
    await expect(page.locator('button[type="submit"]')).toBeDisabled();
    await expect(page.locator('button[type="submit"]')).toHaveText('Login', { timeout: 3000 });
    await expect(page.locator('#email')).toBeEnabled();
    await expect(page.locator('#password')).toBeEnabled();
  });
});
