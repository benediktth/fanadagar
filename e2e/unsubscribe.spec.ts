import { test, expect } from '@playwright/test';

test.describe('Unsubscribe Page', () => {
  test('should display unsubscribe confirmation', async ({ page }) => {
    await page.goto('/unsubscribe?token=123');

    await expect(page.locator('h1')).toContainText(
      'Viltu afskrá þig af tilkynningum um fanadaga?'
    );
    await expect(page.getByRole('button', { name: /Afskrá mig/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Hætta við/i })).toBeVisible();
  });

  test('should navigate back via cancel button', async ({ page }) => {
    await page.goto('/unsubscribe?token=123');

    await page.getByRole('link', { name: /Hætta við/i }).click();

    await expect(page).toHaveURL('/');
  });
});
