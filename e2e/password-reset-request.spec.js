const { test, expect } = require("@playwright/test");

test.describe("Password Reset Request UI", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders password reset form elements", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /password reset request/i })).toBeVisible();
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByRole("button", { name: /send reset link/i })).toBeVisible();
  });

  test("shows error on invalid email and blocks submission", async ({ page }) => {
    await page.getByLabel("Email address").fill("invalid");
    await page.getByRole("button", { name: /send reset link/i }).click();
    await expect(page.getByRole("alert")).toHaveText(/valid email/i);
    // Button is enabled again
    await expect(page.getByRole("button", { name: /send reset link/i })).toBeEnabled();
  });

  test("submits email, shows confirmation, disables during and after", async ({ page }) => {
    await page.route('**/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 400));
      await route.fulfill({ status: 200, body: '{}' });
    });
    await page.getByLabel("Email address").fill("test@example.com");
    const clickPromise = page.getByRole("button", { name: /send reset link/i }).click();
    await expect(page.getByRole("button", { name: /submitting/i })).toBeDisabled();
    await expect(page.getByLabel("Email address")).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole("status")).toHaveText(/password reset message has been sent/i);
    await expect(page.getByRole("button", { name: /send reset link/i })).toBeDisabled();
    await expect(page.getByLabel("Email address")).toBeDisabled();
  });

  test("shows API/server error and reenables form after failure", async ({ page }) => {
    await page.route('**/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 350));
      await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: "No such user" }) });
    });
    await page.getByLabel("Email address").fill("foo@example.com");
    const clickPromise = page.getByRole("button", { name: /send reset link/i }).click();
    await expect(page.getByRole("button", { name: /submitting/i })).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole("alert")).toHaveText(/no such user/i);
    // Inputs re-enabled
    await expect(page.getByRole("button", { name: /send reset link/i })).toBeEnabled();
    await expect(page.getByLabel("Email address")).toBeEnabled();
  });

  test("shows a generic network error", async ({ page }) => {
    await page.route('**/api/password-reset-request', async route => {
      await new Promise(r => setTimeout(r, 250));
      await route.abort();
    });
    await page.getByLabel("Email address").fill("abc@abc.com");
    const clickPromise = page.getByRole("button", { name: /send reset link/i }).click();
    await expect(page.getByRole("button", { name: /submitting/i })).toBeDisabled();
    await clickPromise;
    await expect(page.getByRole("alert")).toHaveText(/network error/i);
    await expect(page.getByRole("button", { name: /send reset link/i })).toBeEnabled();
    await expect(page.getByLabel("Email address")).toBeEnabled();
  });
});
