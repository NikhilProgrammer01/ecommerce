// Journey: dark-theme (docs/journeys/dark-theme.md)
// One file per journey. One test per path: happy first, then each unhappy path.
import { test, expect, type Page } from '@playwright/test';

const DARK_PAGE_BG = 'rgb(13, 14, 43)'; // #0D0E2B
const DARK_TEXT = 'rgb(238, 239, 251)'; // #EEEFFB
const LIGHT_PAGE_BG = 'rgb(255, 255, 255)';

const theme = (page: Page) => page.locator('html').getAttribute('data-theme');
const bodyBg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe('journey: dark-theme', () => {
  test('happy: the top bar switch turns the site dark, and it stays dark after a reload', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByTestId('topbar').getByRole('switch', { name: 'Dark theme' });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(await theme(page)).toBe('light');
    await expect(page.getByTestId('featured').getByTestId('product-card').first()).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('01-light.png') });

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(await theme(page)).toBe('dark');
    await expect.poll(() => bodyBg(page)).toBe(DARK_PAGE_BG);
    await expect(page.getByRole('heading', { name: 'Featured Products' })).toHaveCSS('color', DARK_TEXT);
    await page.screenshot({ path: test.info().outputPath('02-dark.png') });
    await page.getByTestId('latest').scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath('03-dark-latest.png') });

    await page.reload();
    expect(await theme(page)).toBe('dark');
    await expect(page.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'true');

    await page.getByRole('switch', { name: 'Dark theme' }).click();
    expect(await theme(page)).toBe('light');
    await expect.poll(() => bodyBg(page)).toBe(LIGHT_PAGE_BG);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('journey: dark-theme (device set to dark)', () => {
  test.use({ colorScheme: 'dark' });

  test('unhappy: first visit follows the device, then the choice is remembered', async ({ page }) => {
    await page.goto('/');
    expect(await theme(page)).toBe('dark');
    const toggle = page.getByRole('switch', { name: 'Dark theme' });
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await page.screenshot({ path: test.info().outputPath('01-device-dark.png') });

    // The shopper picks light: that beats the device setting after a reload.
    await toggle.click();
    await page.reload();
    expect(await theme(page)).toBe('light');
    await expect(page.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'false');
  });
});

test.describe('journey: dark-theme (desktop)', () => {
  test.use({ viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false });

  test('happy: the switch shows its "Dark" label on desktop', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByTestId('topbar').getByRole('switch', { name: 'Dark theme' });
    await expect(toggle.getByText('Dark', { exact: true })).toBeVisible();
    await toggle.click();
    await expect.poll(() => bodyBg(page)).toBe(DARK_PAGE_BG);
    await page.screenshot({ path: test.info().outputPath('01-desktop-dark.png'), fullPage: true });
  });
});
