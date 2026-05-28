const { test, expect } = require('@playwright/test');

async function clearJwt(page) {
  await page.addInitScript(() => { localStorage.removeItem('jwt'); });
}

test.describe('Login UI integration', () => {
  test.beforeEach(async ({ page }) => {
    await clearJwt(page);
  });

  test('successful login stores JWT and redirects', async ({ page }) => {
    await page.route('**/api/auth/login', async route => {
      await route.fulfill({ status: 200, body: JSON.stringify({ token: 'jwt-test-token' }) });
    });
    await page.goto('/login');
    const emailInput = page.getByLabel('Email');
    const passwordInput = page.getByLabel('Password');
    await expect(emailInput).toBeVisible();
    await emailInput.fill('user@email.com');
    await expect(passwordInput).toBeVisible();
    await passwordInput.fill('p@ssw0rd');

    await page.getByRole('button', { name: /^login$/i }).click();

    // With soft navigation, there is no hard navigation event; wait for URL to change to '/'
    await expect(page).toHaveURL(/\/$/);

    const jwt = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(jwt).toBe('jwt-test-token');
  });

  test('failed login shows server error message', async ({ page }) => {
    await page.route('**/api/auth/login', async route => {
      await route.fulfill({ status: 401, body: JSON.stringify({ message: 'Invalid credentials' }) });
    });
    await page.goto('/login');
    await page.getByLabel('Email').fill('wrong@email.com');
    await page.getByLabel('Password').fill('badpass');
    await page.getByRole('button', { name: /^login$/i }).click();
    await expect(page.locator('.error-message')).toHaveText(/invalid credentials/i);
    await expect(page).toHaveURL(/\/login/);
    const jwt = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(jwt).not.toBeTruthy();
  });

  test('shows and disables loading button during login', async ({ page }) => {
    await page.route('**/api/auth/login', async route => {
      await new Promise(r => setTimeout(r, 400));
      await route.fulfill({ status: 200, body: JSON.stringify({ token: 'jwt-test-token' }) });
    });
    await page.goto('/login');
    await page.getByLabel('Email').fill('user@email.com');
    await page.getByLabel('Password').fill('p@ssw0rd');
    // Start login action but DO NOT await to check loading UI state
    const clickPromise = page.getByRole('button', { name: /^login$/i }).click();
    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await clickPromise;
    // After login, soft redirect occurs.
  });
});
