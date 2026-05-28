const { test, expect } = require('@playwright/test');

const gotoLogin = async (page) => {
  await page.goto('/login');
};

test('user can log in: loading state visible and JWT stored on success', async ({ page }) => {
  await gotoLogin(page);

  await page.route('**/api/auth/login', async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'abc.123' }) });
  });

  await page.getByLabel(/email/i).fill('user@example.com');
  await page.getByLabel(/password/i).fill('password123');

  const clickPromise = page.click('button[type="submit"]');

  await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();

  await clickPromise;

  await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled();

  const stored = await page.evaluate(() => localStorage.getItem('jwt'));
  expect(stored).toBe('abc.123');
});

test('invalid credentials show error and do not store JWT', async ({ page }) => {
  await gotoLogin(page);

  await page.route('**/api/auth/login', async route => {
    await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Invalid credentials' }) });
  });

  await page.getByLabel(/email/i).fill('wrong@example.com');
  await page.getByLabel(/password/i).fill('badpassword');
  await page.click('button[type="submit"]');

  await expect(page.getByText(/invalid credentials/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled();

  const stored = await page.evaluate(() => localStorage.getItem('jwt'));
  expect(stored).toBeNull();
});
