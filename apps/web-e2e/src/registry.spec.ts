import { expect, test } from '@playwright/test';

import { codesTableOverflow } from './support/codes-table';

test('registry-all-codes', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/registry');
  const main = page.getByRole('main');
  await expect(main.locator('tbody tr')).toHaveCount(394);
  await expect(main.locator('app-plate')).toHaveCount(394);
  const ids = await main
    .locator('a[id]')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.id));
  expect(ids).toHaveLength(689);
  expect(new Set(ids).size).toBe(689);
  await expect(main.getByText('380 counties · 689 codes')).toBeVisible();
  await expect(main.locator('button.map-button')).toHaveCount(0);
});

test('registry-search-url', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Registry' })
    .click();
  await expect(page).toHaveURL(/\/registry$/);
  const search = page.getByRole('searchbox', { name: 'County or code' });
  await search.pressSequentially('nowy sacz');
  await expect(page).toHaveURL('/registry?q=nowy%20sacz');
  const main = page.getByRole('main');
  await expect(main.locator('tbody tr')).toHaveCount(2);
  await expect(main.getByText('2 counties · 4 codes')).toBeVisible();
  await expect(main.locator('[role="tab"][aria-selected="true"]')).toHaveText(
    'All',
  );
  await expect(
    page.getByRole('banner').locator('.ant-menu-item-selected'),
  ).toHaveText('Registry');
  await main.getByRole('link', { name: 'KN', exact: true }).click();
  await expect(page).toHaveURL('/plate/KN');
  await page.goBack();
  await expect(search).toHaveValue('nowy sacz');
  await expect(main.locator('tbody tr')).toHaveCount(2);
  await page.goBack();
  await expect(page).toHaveURL('/');
});

test(
  'registry-tabs-filter',
  { tag: ['@desktop', '@mobile'] },
  async ({ page }) => {
    await page.goto('/registry');
    const main = page.getByRole('main');
    await expect(
      main.getByRole('link', { name: 'All', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await main.getByRole('link', { name: 'Lower Silesian' }).click();
    await expect(page).toHaveURL(/\/voivodeship\/dolnoslaskie$/);
    await expect(main.locator('tbody tr')).toHaveCount(30);
    await main.getByRole('link', { name: 'All', exact: true }).click();
    await expect(page).toHaveURL(/\/registry$/);
    await expect(main.locator('tbody tr')).toHaveCount(394);
  },
);

test(
  'registry-search-clear',
  { tag: ['@desktop', '@mobile'] },
  async ({ page }) => {
    await page.goto('/registry');
    await expect(
      page.getByRole('button', { name: 'Clear the search' }),
    ).toHaveCount(0);
    const search = page.getByRole('searchbox', { name: 'County or code' });
    await search.pressSequentially('lodz');
    await expect(page.getByRole('main').locator('tbody tr')).toHaveCount(2);
    const clear = page.getByRole('button', { name: 'Clear the search' });
    await expect(clear).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/registry$/);
    await expect(search).toHaveValue('');
    await expect(page.getByRole('main').locator('tbody tr')).toHaveCount(394);
    await expect(search).toBeFocused();
    await expect(clear).toHaveCount(0);
  },
);

test('registry-empty', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/registry?q=zzz');
  await expect(
    page.getByRole('main').getByText('Nothing matches “zzz”'),
  ).toBeVisible();
  await expect(page.locator('app-codes-table')).toHaveCount(0);
});

test('registry-mobile-layout-en', { tag: '@mobile' }, async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('pr-lang', 'en');
  });
  await page.goto('/registry');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Registry');
  for (const width of [360, 424] as const) {
    await page.setViewportSize({ width, height: 740 });
    expect(await codesTableOverflow(page)).toEqual([]);
    expect(
      await page.evaluate(() => {
        const { documentElement } = document;
        return documentElement.scrollWidth <= documentElement.clientWidth;
      }),
    ).toBe(true);
  }
});

test('registry-mobile-layout-pl', { tag: '@mobile' }, async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('pr-lang', 'pl');
  });
  await page.goto('/registry');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Rejestr');
  for (const width of [360, 424] as const) {
    await page.setViewportSize({ width, height: 740 });
    expect(await codesTableOverflow(page)).toEqual([]);
    expect(
      await page.evaluate(() => {
        const { documentElement } = document;
        return documentElement.scrollWidth <= documentElement.clientWidth;
      }),
    ).toBe(true);
  }
});
