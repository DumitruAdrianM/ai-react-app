const { test, expect } = require('@playwright/test');

test.describe('Login UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('jwt'));
    await page.waitForSelector('form.login-form');
  });

  test('User can submit valid credentials and JWT is stored', async ({ page }) => {
    await page.route('**/api/login', async route => {
      await new Promise(r => setTimeout(r, 400));
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: 'mock-jwt' })
      });
    });
    await page.fill('#email', 'user@example.com');
    await page.fill('#password', 'testpass');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled();
    const storedJwt = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(storedJwt).toBe('mock-jwt');
    await expect(page.locator('.error')).toHaveCount(0);
  });

  test('Shows error message on bad login', async ({ page }) => {
    await page.route('**/api/login', async route => {
      await new Promise(r => setTimeout(r, 200));
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Incorrect credentials' })
      });
    });
    await page.fill('#email', 'wrong@user.fake');
    await page.fill('#password', 'wrongpass');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled();
    await expect(page.getByRole('alert')).toHaveText('Incorrect credentials');
    const storedJwt = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(storedJwt).toBeNull();
  });

  test('Fields and button are disabled while loading', async ({ page }) => {
    await page.route('**/api/login', async route => {
      await new Promise(r => setTimeout(r, 700));
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'aaa' }) });
    });
    await page.fill('#email', 'wait@wait.com');
    await page.fill('#password', 'zzz');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.locator('#email')).toBeDisabled();
    await expect(page.locator('#password')).toBeDisabled();
    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await clickPromise;
    await expect(page.locator('#email')).toBeEnabled();
    await expect(page.locator('#password')).toBeEnabled();
    await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled();
  });
});
