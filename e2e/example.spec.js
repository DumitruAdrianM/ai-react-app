const { test, expect } = require('@playwright/test');

test('homepage shows Learn React link', async ({ page }) => {
  await page.goto('/');
  const learnReactLink = page.getByRole('link', { name: /learn react/i });
  await expect(learnReactLink).toBeVisible();
  await expect(learnReactLink).toHaveAttribute('href', 'https://reactjs.org');
});

test('homepage shows edit instructions', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/edit/i)).toBeVisible();
  await expect(page.locator('code')).toContainText('src/App.js');
});
