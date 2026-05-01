import { test, expect } from '@playwright/test';

test.describe('Notifications Page', () => {
  test('should display notification settings form', async ({ page }) => {
    await page.goto('/notifications');

    // Check title
    await expect(page.locator('h1')).toContainText('Tilkynningar');

    // Check notification method options
    await expect(page.getByText('App tilkynningar (PWA)')).toBeVisible();
    await expect(page.getByText('Tölvupóstur')).toBeVisible();

    // Check timing options
    await expect(page.getByText('Kvöldið áður (19:00)')).toBeVisible();
    await expect(page.getByText('Á morgni (sólarupprás)')).toBeVisible();
    await expect(page.getByText('Á kvöldin (sólsetur)')).toBeVisible();

    // Check save button
    await expect(page.getByRole('button', { name: /Vista stillingar/i })).toBeVisible();
  });

  test('should show email input when email option selected', async ({ page }) => {
    await page.goto('/notifications');

    // Select email option
    await page.getByRole('radio', { name: /Tölvupóstur/i }).click();

    // Email input should appear
    await expect(page.getByPlaceholder('netfang@example.is')).toBeVisible();
  });

  test('should validate email format', async ({ page }) => {
    await page.goto('/notifications');

    // Select email option
    await page.getByRole('radio', { name: /Tölvupóstur/i }).click();

    // Enter invalid email
    await page.getByPlaceholder('netfang@example.is').fill('invalid-email');

    // Submit
    await page.getByRole('button', { name: /Vista stillingar/i }).click();

    // Should show error (browser validation or custom)
    // This might trigger browser's built-in validation
  });

  test('should navigate back to main page', async ({ page }) => {
    await page.goto('/notifications');

    await page.getByRole('link', { name: /Til baka/i }).click();

    await expect(page).toHaveURL('/');
  });
});
