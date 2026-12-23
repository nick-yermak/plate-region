import { expect, test } from '@playwright/test';

const SELECTED_TAB = '[role="tab"][aria-selected="true"]';

for (const path of [
  '/registry/lubuskie',
  '/registry/lubuskie?q=lodz',
] as const) {
  test(`registry-url-tab ${path}`, { tag: '@desktop' }, async ({ page }) => {
    await page.goto(path);
    const main = page.getByRole('main');
    const selected = main.locator(SELECTED_TAB);
    await expect(selected).toHaveText(['Lubusz']);
    await expect(selected).toBeVisible();
    await expect(
      page.getByRole('banner').locator('.ant-menu-item-selected'),
    ).toHaveText(['Registry']);
  });
}

test('registry-url-redirect', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/voivodeship/mazowieckie?q=lodz#AZY');
  await expect(page).toHaveURL('/registry/mazowieckie?q=lodz#AZY');
  await expect(page.getByRole('main').locator('tr:has(#AZY)')).toBeInViewport();
});

test('registry-tab-modified-click', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/registry/dolnoslaskie');
  await expect(page.getByRole('main').locator(SELECTED_TAB)).toHaveText([
    'Lower Silesian',
  ]);
  const newPagePromise = page.context().waitForEvent('page');
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Lubusz' })
    .click({ modifiers: ['ControlOrMeta'] });
  const newPage = await newPagePromise;
  await expect(newPage).toHaveURL('/registry/lubuskie');
  await expect(page).toHaveURL('/registry/dolnoslaskie');
  await expect(page.getByRole('main').locator(SELECTED_TAB)).toHaveText([
    'Lower Silesian',
  ]);
});

test(
  'registry-tab-switch',
  { tag: ['@desktop', '@mobile'] },
  async ({ page }) => {
    await page.goto('/registry');
    const main = page.getByRole('main');
    await main.getByRole('link', { name: 'Lower Silesian' }).click();
    await expect(main.locator(SELECTED_TAB)).toHaveText(['Lower Silesian']);
    await main.getByRole('link', { name: 'Kuyavian-Pomeranian' }).click();
    await expect(page).toHaveURL('/registry/kujawsko-pomorskie');
    await expect(main.locator(SELECTED_TAB)).toHaveText([
      'Kuyavian-Pomeranian',
    ]);
    await page.goBack();
    await expect(main.locator(SELECTED_TAB)).toHaveText(['Lower Silesian']);
  },
);

test(
  'registry-tab-more-menu',
  { tag: ['@desktop', '@mobile'] },
  async ({ page }) => {
    await page.goto('/registry/lubuskie');
    const main = page.getByRole('main');
    await main.locator('.ant-tabs-nav-more').hover();
    await page
      .locator('.cdk-overlay-container a')
      .filter({ hasText: 'West Pomeranian' })
      .click();
    await expect(page).toHaveURL('/registry/zachodniopomorskie');
    const selected = main.locator(SELECTED_TAB);
    await expect(selected).toHaveText(['West Pomeranian']);
    await expect(selected).toBeInViewport();
  },
);
