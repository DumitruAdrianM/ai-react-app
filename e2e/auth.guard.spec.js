const { test, expect } = require('@playwright/test');

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function createToken(expSeconds) {
  const header = { alg: 'none', typ: 'JWT' };
  const payload = { sub: '1', name: 'Test User', exp: expSeconds };
  return `${b64url(header)}.${b64url(payload)}.`;
}

test('unauthenticated users are redirected to login when visiting a protected route', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('expired JWT is treated as unauthenticated and user is redirected to login', async ({ page }) => {
  const expired = Math.floor(Date.now() / 1000) - 60;
  const expiredToken = createToken(expired);
  await page.addInitScript((t) => {
    localStorage.setItem('jwt', t);
  }, expiredToken);

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  const stored = await page.evaluate(() => localStorage.getItem('jwt'));
  expect(stored).toBeNull();
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('valid JWT allows access to protected route', async ({ page }) => {
  const valid = Math.floor(Date.now() / 1000) + 3600;
  const validToken = createToken(valid);
  await page.addInitScript((t) => {
    localStorage.setItem('jwt', t);
  }, validToken);

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
});
