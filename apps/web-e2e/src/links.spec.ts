import { expect, test, type Locator } from '@playwright/test';

import {
  composeOver,
  contrastRatio,
  parseCssColor,
  resolveCssColor,
  THEME_SCHEMES,
} from './support/contrast';

async function underlineColor(link: Locator): Promise<string> {
  return link.evaluate((el) => getComputedStyle(el).textDecorationColor);
}

test('links-text-underlined', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/plate/VJA');
  await expect
    .soft(page.locator('app-candidates-list').getByRole('link'))
    .toHaveCSS('text-decoration-line', 'underline');

  await page.goto('/registry');
  await expect
    .soft(page.getByRole('link', { name: 'DW', exact: true }))
    .toHaveCSS('text-decoration-line', 'underline');

  await page.goto('/plate/GMB%202397T');
  await page.locator('button.map-dialog-open').click();
  await expect
    .soft(page.locator('.map-dialog-panel').getByRole('link'))
    .toHaveCSS('text-decoration-line', 'underline');

  await page.goto('/plate/HA12345');
  await expect
    .soft(page.locator('.car-card-content').getByRole('link'))
    .toHaveCSS('text-decoration-line', 'underline');

  await page.goto('/voivodeship/nope');
  await expect
    .soft(page.getByRole('main').getByRole('link'))
    .toHaveCSS('text-decoration-line', 'underline');
});

test('links-controls-not-underlined', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/registry');
  const banner = page.getByRole('banner');
  await expect
    .soft(banner.getByRole('link', { name: 'Tablicomat' }))
    .toHaveCSS('text-decoration-line', 'none');
  await expect
    .soft(banner.getByRole('link', { name: 'Registry' }))
    .toHaveCSS('text-decoration-line', 'none');
  await expect
    .soft(page.locator('.ant-tabs-tab').getByRole('link').first())
    .toHaveCSS('text-decoration-line', 'none');

  // At 1280 px the last voivodeships are only in the tabs overflow menu.
  await page.locator('.ant-tabs-nav-more').hover();
  await expect
    .soft(page.locator('.nz-tabs-dropdown a').last())
    .toHaveCSS('text-decoration-line', 'none');

  await page.goto('/plate/GMB%202397T');
  await expect
    .soft(page.locator('app-voivodeship-codes-link').getByRole('link'))
    .toHaveCSS('text-decoration-line', 'none');
  await expect
    .soft(page.locator('.main-codes-tag').first())
    .toHaveCSS('text-decoration-line', 'none');
});

test('links-underline-contrast', { tag: '@desktop' }, async ({ page }) => {
  for (const colorScheme of THEME_SCHEMES) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/registry');
    const link = page.getByRole('link', { name: 'DW', exact: true });
    await expect(link).toHaveCSS('text-decoration-line', 'underline');

    const line = parseCssColor(await underlineColor(link));
    const surface = await resolveCssColor(page, 'var(--pr-surface)');
    const backgrounds = {
      page: await resolveCssColor(page, 'var(--pr-bg)'),
      card: surface,
      targetRow: composeOver(
        await resolveCssColor(page, 'var(--pr-row-target-bg)'),
        surface,
      ),
    };
    for (const [name, background] of Object.entries(backgrounds)) {
      expect
        .soft(contrastRatio(line, background), `${colorScheme} ${name}`)
        .toBeGreaterThanOrEqual(3);
    }
  }
});

test('links-underline-hover', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/registry');
  const link = page.getByRole('link', { name: 'DW', exact: true });
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  expect(parseCssColor(await underlineColor(link)).a).toBe(0.7);

  await link.hover();
  await expect
    .poll(async () => parseCssColor(await underlineColor(link)).a)
    .toBe(1);
});
