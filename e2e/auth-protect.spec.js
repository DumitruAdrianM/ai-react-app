const { test, expect } = require('@playwright/test');

function validToken() {
  // exp = now + 60s
  const exp = Math.floor(Date.now() / 1000) + 60;
  return [
    Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64'),
    Buffer.from(JSON.stringify({ sub: 'test', exp })).toString('base64'),
    'sig'
  ].join('.');
}

function expiredToken() {
  // exp = now - 10s
  const exp = Math.floor(Date.now() / 1000) - 10;
  return [
    Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64'),
    Buffer.from(JSON.stringify({ sub: 'test', exp })).toString('base64'),
    'sig'
  ].join('.');
}

const fakeApiLogin = async (route) => {
  await new Promise(r => setTimeout(r, 400));
  await route.fulfill({ status: 200, body: JSON.stringify({ token: validToken() }) });
};

test.describe('Route protection', () => {
  test('unauthenticated redirect to login then access protected after login', async ({ page }) => {
    await page.goto('/protected');
    await expect(page.getByRole('heading', { name: /^login$/i })).toBeVisible();
    await page.route('**/api/login', fakeApiLogin);
    await page.fill('input[autocomplete="username"]', 'demo');
    await page.fill('input[autocomplete="current-password"]', 'pw');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole('heading', { name: /protected page/i })).toBeVisible();
    await expect(page.getByText(/you are authenticated/i)).toBeVisible();
  });

  test('JWT expiry: expired token triggers redirect to login', async ({ page }) => {
    await page.addInitScript(token => localStorage.setItem('jwt_token', token), expiredToken());
    await page.goto('/protected');
    await expect(page.getByRole('heading', { name: /^login$/i })).toBeVisible();
  });

  test('valid JWT in localStorage allows access to protected', async ({ page }) => {
    await page.addInitScript(token => localStorage.setItem('jwt_token', token), validToken());
    await page.goto('/protected');
    await expect(page.getByRole('heading', { name: /protected page/i })).toBeVisible();
  });

  test('logout clears JWT and redirects to login', async ({ page }) => {
    await page.addInitScript(token => localStorage.setItem('jwt_token', token), validToken());
    await page.goto('/protected');
    await expect(page.getByRole('heading', { name: /protected page/i })).toBeVisible();
    await page.click('button', { hasText: 'Logout' });
    await expect(page.getByRole('heading', { name: /^login$/i })).toBeVisible();
    await expect(page.evaluate(() => localStorage.getItem('jwt_token'))).resolves.toBeNull();
  });

  test('login button loading state', async ({ page }) => {
    await page.goto('/login');
    await page.route('**/api/login', fakeApiLogin);
    await page.fill('input[autocomplete="username"]', 'demo');
    await page.fill('input[autocomplete="current-password"]', 'pw');
    const clickPromise = page.click('button[type="submit"]');
    await expect(page.getByRole('button', { name: /logging in/i })).toBeDisabled();
    await clickPromise;
    // Explicitly go back to /login and check button is enabled again
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled();
  });
});
