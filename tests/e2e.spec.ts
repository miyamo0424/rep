import { test, expect } from '@playwright/test';

test('add -> perform -> history & xp', async ({ page }) => {
  await page.goto('/');
  await page.click('text=Main');
  await page.click('text=Add');
  await page.fill('input[aria-label="exercise-name"]', 'E2E Test Ex');
  await page.click('text=Save');
  await expect(page.locator('text=E2E Test Ex')).toBeVisible();

  // open perform modal
  await page.click('text=Do');
  await page.fill('input[placeholder="weight"]', '50');
  await page.fill('input[placeholder="reps"]', '5');
  await page.click('text=Save');

  // toast appears with XP (may be async)
  await expect(page.locator('.card:has-text("XP")')).toBeVisible();

  // go to records and check recent
  await page.click('text=Records');
  await expect(page.locator('text=E2E Test Ex')).toBeVisible();
});
