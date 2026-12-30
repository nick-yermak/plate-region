import { expect, test, type Locator, type Page } from '@playwright/test';

const PAGES = [
  '/',
  '/plate/GD12345',
  '/registry',
  '/registry/mazowieckie',
  '/charts',
  '/about',
] as const;

const LANGS = ['en', 'pl'] as const;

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

async function setLanguage(page: Page, lang: 'en' | 'pl'): Promise<void> {
  await page.addInitScript((language: 'en' | 'pl') => {
    localStorage.setItem('pr-lang', language);
  }, lang);
}

async function ready(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await expect(
    page.locator('[role="main"]:not([aria-busy="true"])'),
  ).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('heading', { level: 1 }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (url.startsWith('/plate/')) {
    await expect(page.locator('.country-map-box')).toBeVisible();
  }
  if (url === '/registry' || url.startsWith('/registry/')) {
    await expect(
      page.locator('app-codes-table tbody tr').first(),
    ).toBeVisible();
  }
}

function pageOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const { documentElement } = document;
    return documentElement.scrollWidth - documentElement.clientWidth;
  });
}

for (const lang of LANGS) {
  for (const url of PAGES) {
    test(
      `responsive-overflow-${lang} ${url}`,
      { tag: ['@mobile', '@tablet', '@desktop'] },
      async ({ page }) => {
        await setLanguage(page, lang);
        await ready(page, url);
        expect(await pageOverflow(page)).toBe(0);
      },
    );

    test(
      `responsive-overflow-320-${lang} ${url}`,
      { tag: '@mobile' },
      async ({ page }) => {
        await setLanguage(page, lang);
        await page.setViewportSize({ width: 320, height: 568 });
        await ready(page, url);
        expect(await pageOverflow(page)).toBe(0);

        const viewport = page.viewportSize();
        expect(viewport).toEqual({ width: 320, height: 568 });
        const burger = await boxOf(page.locator('.header-burger'));
        expect(burger.x).toBeGreaterThanOrEqual(0);
        expect(burger.y).toBeGreaterThanOrEqual(0);
        expect(burger.x + burger.width).toBeLessThanOrEqual(320);
        expect(burger.y + burger.height).toBeLessThanOrEqual(568);

        const actions = await boxOf(page.locator('.header-actions'));
        const logo = await boxOf(page.locator('.header-brand > img'));
        expect(actions.x - (logo.x + logo.width)).toBeGreaterThanOrEqual(8);

        await page.locator('.header-burger').click();
        await expect(page.locator('.pr-drawer-nav a')).toHaveCount(4);
      },
    );
  }

  test(
    `responsive-registry-map-icon-${lang}`,
    { tag: ['@mobile', '@tablet'] },
    async ({ page }) => {
      await setLanguage(page, lang);
      await ready(page, '/registry/pomorskie');
      await expect(page.locator('.map-button')).toHaveCount(20);
      const alone = await page.evaluate(() => {
        const buttons = [...document.querySelectorAll('.map-button')];
        return buttons.flatMap((button) => {
          const cell = button.closest('td');
          if (cell === null) {
            return ['missing-cell'];
          }
          const range = document.createRange();
          range.setStart(cell, 0);
          range.setEndBefore(button);
          const rects = [...range.getClientRects()].filter(
            (rect) => rect.width > 1,
          );
          const lastRect = rects[rects.length - 1];
          if (lastRect === undefined) {
            return [cell.textContent?.trim() ?? 'empty-cell'];
          }
          const buttonTop = button.getBoundingClientRect().top;
          return buttonTop >= lastRect.bottom - 2
            ? [cell.textContent?.trim() ?? 'empty-cell']
            : [];
        });
      });
      expect(alone).toEqual([]);
    },
  );
}

test('responsive-result-card-edges', { tag: '@mobile' }, async ({ page }) => {
  await ready(page, '/plate/GD12345');
  const left = await page
    .locator('.car-card-body')
    .evaluate((el) => el.getBoundingClientRect().left);
  expect(Math.abs(left - 33)).toBeLessThanOrEqual(0.5);
});

test('responsive-result-label-inset', { tag: '@mobile' }, async ({ page }) => {
  await ready(page, '/plate/GD12345');
  const label = page.locator('text.seat-label-narrow', {
    hasText: 'Szczecin (ZS)',
  });
  await expect(label).toBeVisible();
  const mapBox = await boxOf(page.locator('.country-map-box'));
  // boundingBox() adds the halo stroke of SVG text; the client rect does not.
  const labelLeft = await label.evaluate(
    (el) => el.getBoundingClientRect().left,
  );
  // Text width depends on glyph rounding: the inset is 5.4 or 7.5 px, and
  // was 1.4 or 3.5 px without the 4 px margin (D-64 Update #99).
  expect(labelLeft - mapBox.x).toBeGreaterThanOrEqual(4.5);
});
