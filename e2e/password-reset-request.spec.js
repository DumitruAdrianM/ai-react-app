const { test, expect } = require('@playwright/test');

const routePattern = '**/api/auth/request-password-reset';

test('requests password reset: submits email, shows confirmation, disables during submission', async ({ page }) => {
  await page.goto('/password-reset/request');

  // 1. Mock the API with a delay so the loading state is observable
  await page.route(routePattern, async route => {
    await new Promise(r => setTimeout(r, 400));
    const req = route.request();
    const body = req.postDataJSON ? req.postDataJSON() : JSON.parse(req.postData() || '{}');
    expect(req.method()).toBe('POST');
    expect(body).toMatchObject({ email: 'user@example.com' });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) });
  });

  await page.getByLabel(/email/i).fill('user@example.com');

  // 2. Fire the click but DO NOT await the fetch response yet
  const clickPromise = page.click('button[type="submit"]');

  // 3. While the mock is still sleeping, assert the loading UI
  await expect(page.getByRole('button', { name: /sending\.\.\./i })).toBeDisabled();
  await expect(page.getByLabel(/email/i)).toBeDisabled();

  // 4. NOW wait for the click action to settle
  await clickPromise;

  // 5. Assert the post-loading state
  await expect(page.getByText('Check your email for password reset instructions.')).toBeVisible();
});

test('shows API error and re-enables controls after failure', async ({ page }) => {
  await page.goto('/password-reset/request');

  // 1. Mock the API with a delay so the loading state is observable
  await page.route(routePattern, async route => {
    await new Promise(r => setTimeout(r, 400));
    await route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'No account found for that email.' }),
    });
  });

  await page.getByLabel(/email/i).fill('missing@example.com');

  // 2. Fire the click but DO NOT await the fetch response yet
  const clickPromise = page.click('button[type="submit"]');

  // 3. While the mock is still sleeping, assert the loading UI
  await expect(page.getByRole('button', { name: /sending\.\.\./i })).toBeDisabled();
  await expect(page.getByLabel(/email/i)).toBeDisabled();

  // 4. NOW wait for the click action to settle
  await clickPromise;

  // 5. Assert the post-loading state
  await expect(page.getByText('No account found for that email.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^send reset link$/i })).toBeEnabled();
  await expect(page.getByLabel(/email/i)).toBeEnabled();
});
