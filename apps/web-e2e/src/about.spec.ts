import { expect, test, type Page } from '@playwright/test';

const HEADINGS_EN = [
  'The project',
  'How to read a plate',
  'Sources',
  'Technology',
  'Fonts',
];
const HEADINGS_PL = [
  'O projekcie',
  'Jak czytać tablicę',
  'Źródła',
  'Technologie',
  'Czcionki',
];

function pageOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const { documentElement } = document;
    return documentElement.scrollWidth - documentElement.clientWidth;
  });
}

async function cardLeftEdges(page: Page): Promise<number[]> {
  return page
    .getByRole('main')
    .locator('app-card')
    .evaluateAll((cards) =>
      cards.map((card) => Math.round(card.getBoundingClientRect().left)),
    );
}

test('about-sections-visible', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/about');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(HEADINGS_EN);
  await expect(main.getByText('KR 12345', { exact: true })).toBeVisible();
  await expect(main.getByText('Legal state as of 2026-12-31.')).toBeVisible();
  await expect(main.getByText('Państwowy Rejestr Granic (PRG)')).toBeVisible();
  await expect(main.getByText('DINish Condensed 4.007')).toBeVisible();
  await expect(main.getByText('Inter 4.1')).toBeVisible();

  const licences = main.getByRole('link', {
    name: 'SIL Open Font License 1.1',
  });
  await expect(licences).toHaveCount(2);
  // An unknown path returns the app page, so the status alone proves nothing.
  for (const licence of await licences.all()) {
    await expect(licence).toHaveAttribute(
      'href',
      /^\/fonts\/(dinish|inter)\/OFL\.txt$/,
    );
    const href = await licence.getAttribute('href');
    const response = await page.request.get(href as string);
    expect(await response.text()).toContain('SIL Open Font License');
  }
});

test('about-mobile-layout', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/about');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(HEADINGS_EN);
  expect(await cardLeftEdges(page)).toEqual([16, 16, 16, 16, 16]);
  expect(await pageOverflow(page)).toBe(0);

  await page.getByRole('button', { name: 'Polski' }).click();
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(HEADINGS_PL);
  expect(await cardLeftEdges(page)).toEqual([16, 16, 16, 16, 16]);
  expect(await pageOverflow(page)).toBe(0);
});

test('about-desktop-layout', { tag: '@desktop' }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(HEADINGS_EN);

  const boxes = await main.locator('app-card').evaluateAll((cards) =>
    cards.map((card) => {
      const box = card.getBoundingClientRect();
      return {
        left: Math.round(box.left),
        top: Math.round(box.top),
        bottom: Math.round(box.bottom),
      };
    }),
  );
  const [project, read, sources, stack, fonts] = boxes;
  expect([project.left, read.left, stack.left]).toEqual([50, 50, 50]);
  expect([sources.left, fonts.left]).toEqual([728, 728]);
  expect(sources.top).toBe(project.top);
  expect(sources.bottom).toBe(read.bottom);
  expect(fonts.top).toBe(stack.top);
  expect(fonts.bottom).toBe(stack.bottom);
});

test('about-i18n-switch', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/about');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(HEADINGS_EN);

  await page.getByRole('button', { name: 'Polski' }).click();
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(HEADINGS_PL);
  await expect(main.getByText('Stan prawny na 2026-12-31.')).toBeVisible();
  await expect(main.getByText('How to read a plate')).toHaveCount(0);
});
