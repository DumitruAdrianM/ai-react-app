const { test, expect } = require('@playwright/test');

test('login success calls backend, stores JWT, and redirects', async ({ page }) => {
  // 1. Mock the API with a delay so the loading state is observable
  await page.route('**/api/auth/login', async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({ status: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: 'abc123' }) });
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('password');

  // 2. Fire the click but DO NOT await the fetch response yet
  const clickPromise = page.click('button[type="submit"]');

  // 3. While the mock is still sleeping, assert the loading UI
  await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();

  // 4. NOW wait for the click action to settle
  await clickPromise;

  // 5. Assert the post-loading state
  await page.waitForURL('**/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem('jwt'));
  expect(stored).toBe('abc123');
});

test('login failure shows error and does not redirect', async ({ page }) => {
  await page.route('**/api/auth/login', async route => {
    await route.fulfill({ status: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Invalid credentials' }) });
  });

  await page.goto('/login');
  await page.getByLabel('Email').fill('bad@example.com');
  await page.getByLabel('Password').fill('wrong');
  await page.click('button[type="submit"]');

  await expect(page.getByText('Invalid credentials')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  const stored = await page.evaluate(() => localStorage.getItem('jwt'));
  expect(stored).toBeNull();
});
