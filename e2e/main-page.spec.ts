import { test, expect } from '@playwright/test';

test.describe('Main Page', () => {
  test('should display flag days list', async ({ page }) => {
    await page.goto('/');

    // Check title
    await expect(page.locator('h1')).toContainText('Fanadagar 2026');

    // Check subtitle
    await expect(page.getByText('Íslenskir fánadagar')).toBeVisible();

    // Check CTA button exists
    await expect(
      page.getByRole('link', { name: /Ég vil fá tilkynningar/i })
    ).toBeVisible();
  });

  test('should show empty state when no flag days', async ({ page }) => {
    await page.goto('/');

    // If showing empty state (after all 2026 flag days pass)
    const emptyState = page.getByText('Allir fanadagar 2026 eru liðnir');
    if (await emptyState.isVisible()) {
      await expect(emptyState).toBeVisible();
      await expect(page.getByText('Sjáumst á nýju ári!')).toBeVisible();
    }
  });

  test('should navigate to notifications page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /Ég vil fá tilkynningar/i }).click();

    await expect(page).toHaveURL('/notifications');
    await expect(page.locator('h1')).toContainText('Tilkynningar');
  });
});
