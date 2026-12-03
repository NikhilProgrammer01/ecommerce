// Journey: example (docs/journeys/example.md)
// One file per journey. One test per path: happy first, then each unhappy path.
import { test, expect } from '@playwright/test';

test.describe('journey: example', () => {
  test('happy: the home screen loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('01-home.png') });
  });
});
