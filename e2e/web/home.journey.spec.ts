// Journey: home (docs/journeys/home.md)
// One file per journey. One test per path: happy first, then each unhappy path.
// Runs on the phone project (Pixel 7) by default; the last block checks desktop width.
import { test, expect, type Page } from '@playwright/test';

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe('journey: home', () => {
  test('happy: sections 1-6 show their content on a phone', async ({ page }) => {
    await page.goto('/');

    // 1. Top bar
    const topbar = page.getByTestId('topbar');
    await expect(topbar.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(topbar.getByTestId('cart-count')).toHaveText('3');

    // 2. Nav bar: menu sits behind the menu button on a phone
    const navbar = page.getByTestId('navbar');
    await expect(navbar.getByText('Hekto')).toBeVisible();
    const menuButton = navbar.getByRole('button', { name: 'Menu' });
    await expect(menuButton).toBeVisible();
    await expect(navbar.getByRole('link', { name: 'Contact' })).toBeHidden();
    await menuButton.click();
    await expect(navbar.getByRole('link', { name: 'Contact' })).toBeVisible();
    await menuButton.click();
    await page.screenshot({ path: test.info().outputPath('01-top.png') });

    // 3. Hero: dot 2 shows slide 2
    const hero = page.getByTestId('hero');
    await expect(hero.getByRole('heading', { name: 'New Furniture Collection Trends in 2020' })).toBeVisible();
    await hero.getByRole('button', { name: 'Go to slide 2' }).click();
    await expect(hero.getByRole('heading', { name: 'Big Sale On All Products' })).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('02-hero-slide-2.png') });

    // 4. Featured Products: 4 cards
    const featured = page.getByTestId('featured');
    await featured.scrollIntoViewIfNeeded();
    await expect(featured.getByRole('heading', { name: 'Featured Products' })).toBeVisible();
    await expect(featured.getByTestId('product-card')).toHaveCount(4);
    await featured.screenshot({ path: test.info().outputPath('03-featured.png') });

    // 5. Latest Products: 6 cards, tabs switch the products
    const latest = page.getByTestId('latest');
    await latest.scrollIntoViewIfNeeded();
    await expect(latest.getByRole('heading', { name: 'Latest Products' })).toBeVisible();
    await expect(latest.getByRole('tab', { name: 'New Arrival' })).toHaveAttribute('aria-selected', 'true');
    await expect(latest.getByTestId('product-card')).toHaveCount(6);
    const firstBefore = await latest.getByTestId('product-name').first().textContent();
    await latest.getByRole('tab', { name: 'Best Seller' }).click();
    await expect(latest.getByRole('tab', { name: 'Best Seller' })).toHaveAttribute('aria-selected', 'true');
    await expect(latest.getByTestId('product-name').first()).not.toHaveText(firstBefore ?? '');
    await expect(latest.getByTestId('product-card')).toHaveCount(6);
    await latest.screenshot({ path: test.info().outputPath('04-latest-best-seller.png') });

    // 6. What Shopex Offer: 4 cards
    const services = page.getByTestId('services');
    await services.scrollIntoViewIfNeeded();
    await expect(services.getByRole('heading', { name: 'What Shopex Offer!' })).toBeVisible();
    await expect(services.getByTestId('service-card')).toHaveCount(4);
    await expect(services.getByText('24/7 Support')).toBeVisible();
    await services.screenshot({ path: test.info().outputPath('05-services.png') });

    await expectNoSidewaysScroll(page);
  });

  test('happy: search shows suggestions', async ({ page }) => {
    await page.goto('/');
    const search = page.getByRole('combobox', { name: 'Search' });
    await search.fill('chair');
    const list = page.getByRole('listbox', { name: 'Search suggestions' });
    await expect(list.getByRole('option').first()).toBeVisible();
    await expect(list.getByRole('option', { name: /Wing Chair/ })).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('01-search.png') });
  });

  test('unhappy: search with no matches says so', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('combobox', { name: 'Search' }).fill('zzzz');
    await expect(page.getByText('No results')).toBeVisible();
  });

  test('unhappy: a section that fails to load shows Retry, and Retry loads it', async ({ page }) => {
    await page.goto('/?mockFail=featured');
    const featured = page.getByTestId('featured');
    await expect(featured.getByRole('alert')).toContainText("Couldn't load");
    // The rest of the page still works.
    await expect(page.getByTestId('hero').getByRole('heading').first()).toBeVisible();
    await featured.screenshot({ path: test.info().outputPath('01-error.png') });
    await featured.getByRole('button', { name: 'Retry' }).click();
    await expect(featured.getByTestId('product-card')).toHaveCount(4);
  });
});

test.describe('journey: home (desktop)', () => {
  test.use({ viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false });

  test('happy: menu is visible and Featured shows 4 per row', async ({ page }) => {
    await page.goto('/');
    const navbar = page.getByTestId('navbar');
    await expect(navbar.getByRole('link', { name: 'Contact' })).toBeVisible();
    await expect(navbar.getByRole('button', { name: 'Menu' })).toBeHidden();

    const cards = page.getByTestId('featured').getByTestId('product-card');
    await expect(cards).toHaveCount(4);
    const tops = await cards.evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    await expectNoSidewaysScroll(page);
    await page.screenshot({ path: test.info().outputPath('01-desktop.png'), fullPage: true });
  });
});
