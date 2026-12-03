// Journey: counter (docs/journeys/counter.md)
// One file per journey. One test per path: happy first, then each unhappy path.
import { test, expect } from '@playwright/test';

test.describe('journey: counter', () => {
  test('happy: clicking "Click me" adds 1 to the count', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Click me' });
    await expect(button).toBeVisible();
    await expect(page.getByText('Count: 0')).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('01-start.png') });

    await button.click();
    await button.click();
    await expect(page.getByText('Count: 2')).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('02-clicked-twice.png') });
  });
});
