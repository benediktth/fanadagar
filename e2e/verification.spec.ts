import { test, expect } from '@playwright/test';

test.describe('Email Verification', () => {
  test('should display success page', async ({ page }) => {
    await page.goto('/verify/success');

    await expect(page.locator('h1')).toContainText('Netfang staðfest!');
    await expect(
      page.getByText('Þú munt fá tilkynningar um alla íslenska fanadaga')
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Fara á forsíðu/i })).toBeVisible();
  });

  test('should display error page', async ({ page }) => {
    await page.goto('/verify/error');

    await expect(page.locator('h1')).toContainText('Ógildur tengill');
    await expect(
      page.getByText('Þessi staðfestingartengill er útrunninn eða ógildur')
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Fara á forsíðu/i })).toBeVisible();
  });

  test('should navigate back to main page from success', async ({ page }) => {
    await page.goto('/verify/success');

    await page.getByRole('link', { name: /Fara á forsíðu/i }).click();

    await expect(page).toHaveURL('/');
  });
});
