import { expect, test, type Locator, type Page } from '@playwright/test';

async function boxOf(locator: Locator): Promise<{
  x: number;
  y: number;
  width: number;
  height: number;
}> {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error('bounding box missing');
  }
  return box;
}

async function openRowMap(page: Page, code: string): Promise<Locator> {
  const row = page.getByRole('main').locator(`tr:has(#${code})`);
  const button = row.locator('button.map-button');
  await expect(button).toBeVisible();
  await button.click();
  const dialog = page.locator('.pr-voivodeship-map-dialog-wrap .ant-modal');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('map-voivodeship-row-dialog', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/voivodeship/podlaskie');
  const row = page.getByRole('main').locator('tr:has(#BIA)');
  const button = row.locator('button.map-button');
  const dialog = await openRowMap(page, 'BIA');
  await expect(dialog.locator('.area-filled')).toHaveCount(1);
  await expect(dialog.locator('.area-filled')).toHaveAttribute(
    'data-id',
    'BIA',
  );
  await expect(dialog.locator('.map-dialog-panel')).toContainText('BIA, BIB');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 10_000 });
  await expect(button).toBeFocused();
});

test(
  'map-voivodeship-row-dialog-mobile',
  { tag: '@mobile' },
  async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('pr-lang', 'pl');
    });
    await page.goto('/voivodeship/podlaskie');
    const dialog = await openRowMap(page, 'BIA');
    const box = await boxOf(dialog);
    const viewport = page.viewportSize();
    expect(viewport).toEqual({ width: 360, height: 740 });
    expect(Math.abs(box.width - 360)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.height - 740)).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 10_000 });

    const main = page.getByRole('main');
    const hrefs = await main
      .getByRole('navigation', { name: 'Województwa' })
      .getByRole('link')
      .evaluateAll((links) =>
        links.map((link) => {
          const href = (link as HTMLAnchorElement).getAttribute('href');
          if (href === null) {
            throw new Error('voivodeship tab link missing href');
          }
          return href;
        }),
      );
    expect(hrefs).toHaveLength(17);
    expect(hrefs[0]).toBe('/registry');
    for (const href of hrefs.slice(1)) {
      await page.goto(href);
      const buttons = main.locator('button.map-button');
      await expect(buttons.first()).toBeVisible();
      for (const button of await buttons.all()) {
        const cell = button.locator('xpath=ancestor::td[1]');
        const buttonBox = await boxOf(button);
        const cellBox = await boxOf(cell);
        expect(buttonBox.width).toBeGreaterThanOrEqual(24 - 0.5);
        expect(buttonBox.height).toBeGreaterThanOrEqual(24 - 0.5);
        expect(buttonBox.x).toBeGreaterThanOrEqual(cellBox.x - 0.5);
        expect(buttonBox.y).toBeGreaterThanOrEqual(cellBox.y - 0.5);
        expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(
          cellBox.x + cellBox.width + 0.5,
        );
        expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(
          cellBox.y + cellBox.height + 0.5,
        );
      }
      expect(
        await page.evaluate(() => {
          const { documentElement } = document;
          return documentElement.scrollWidth <= documentElement.clientWidth;
        }),
      ).toBe(true);
    }
  },
);

test('map-voivodeship-row-warsaw', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/voivodeship/mazowieckie');
  const dialog = await openRowMap(page, 'WW');
  await expect(dialog.locator('.area-filled')).toHaveCount(3);
  await expect(dialog.locator('.map-dialog-panel')).toContainText('Rembertów');
});

test(
  'map-voivodeship-row-table-link',
  { tag: ['@desktop', '@mobile'] },
  async ({ page }) => {
    await page.goto('/voivodeship/mazowieckie');
    await followWlsFromWci(page);
    await expect(page).toHaveURL(/#WLS$/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await followWlsFromWci(page);
    await expect(page).toHaveURL(/#WLS$/);
  },
);

async function followWlsFromWci(page: Page): Promise<void> {
  const dialog = await openRowMap(page, 'WCI');
  const point = await boxOf(
    dialog.locator('circle.seat-dot[data-area-id="WLS"]'),
  );
  await page.mouse.click(point.x + point.width / 2, point.y + point.height / 2);
  await expect(dialog.locator('.map-dialog-panel')).toContainText('WLS');
  await dialog
    .getByRole('link', { name: 'Show on the voivodeship page' })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 10_000 });
  await expect(page).toHaveURL(/#WLS$/);
  const row = page.getByRole('main').locator('tr:has(#WLS)');
  await expect(row).toBeInViewport();
  await expect(page.locator('a#WLS')).toBeFocused();
}

test('map-voivodeship-row-back', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/voivodeship/opolskie');
  await page
    .getByRole('main')
    .getByRole('navigation', { name: 'Voivodeships' })
    .getByRole('link', { name: 'Podlaskie' })
    .click();
  await expect(page).toHaveURL(/\/voivodeship\/podlaskie$/);
  await openRowMap(page, 'BIA');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Opole Voivodeship',
  );
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('app-voivodeship-map-dialog nz-modal')).toHaveCount(
    0,
  );
});
