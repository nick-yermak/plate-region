import {
  expect,
  test,
  type Locator,
  type Page,
  type Route,
} from '@playwright/test';

import {
  contrastRatio,
  resolveCssColor,
  THEME_SCHEMES,
} from './support/contrast';

const CODES_CHART_EN =
  'Bar chart: number of county codes by voivodeship. The table below has the same data.';
const SHARE_CHART_EN =
  'Bar chart: share of two-character and three-character codes by voivodeship. The table below has the same data.';
const CODES_CHART_PL =
  'Wykres słupkowy: liczba kodów powiatów w województwach. Te same dane są w tabeli poniżej.';
const SHARE_CHART_PL =
  'Wykres słupkowy: udział kodów dwuznakowych i trzyznakowych w województwach. Te same dane są w tabeli poniżej.';
const LOAD_FAILED_EN =
  'The chart did not load. The table below has the same data.';
const SUMMARY_EN =
  'Poland has 689 county codes: 158 with two characters and 531 with three.';

const OVERFLOW_TOLERANCE_PX = 1;

function chartByName(page: Page, name: string | RegExp): Locator {
  return page.getByRole('main').getByRole('img', { name });
}

function text(plot: Locator, value: string): Locator {
  return plot.getByText(value, { exact: true });
}

function pageOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const { documentElement } = document;
    return documentElement.scrollWidth - documentElement.clientWidth;
  });
}

/** Difference between the width of each plot and of its drawing, in whole pixels. */
function drawingGaps(plots: Locator): Promise<number[]> {
  return plots.evaluateAll((elements) =>
    elements.map((element) => {
      const drawing = element.querySelector('svg');
      if (drawing === null) {
        throw new Error('the plot has no svg');
      }
      return Math.round(
        Math.abs(
          element.getBoundingClientRect().width -
            drawing.getBoundingClientRect().width,
        ),
      );
    }),
  );
}

async function abortEchartsChunk(route: Route): Promise<void> {
  const response = await route.fetch();
  const body = await response.text();
  if (body.includes('_echarts_instance_')) {
    await route.abort();
    return;
  }
  await route.fulfill({ body, response });
}

async function plotOverflowPx(plot: Locator): Promise<number> {
  return plot.evaluate((element) => {
    const plotBox = element.getBoundingClientRect();
    let overflow = 0;
    for (const node of element.querySelectorAll('svg, text')) {
      const box = node.getBoundingClientRect();
      overflow = Math.max(
        overflow,
        plotBox.left - box.left,
        box.right - plotBox.right,
        plotBox.top - box.top,
        box.bottom - plotBox.bottom,
      );
    }
    return overflow;
  });
}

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

async function distinctPathFills(chart: Locator): Promise<string[]> {
  return chart
    .locator('path')
    .evaluateAll((paths) =>
      [...new Set(paths.map((path) => getComputedStyle(path).fill))].sort(),
    );
}

test('charts-render-series', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/charts');
  const main = page.getByRole('main');
  await expect(main.getByText(SUMMARY_EN)).toBeVisible();

  const codesChart = chartByName(page, CODES_CHART_EN);
  await expect(codesChart.getByText('Masovian', { exact: true })).toBeVisible();
  await expect(codesChart.getByText('124', { exact: true })).toBeVisible();
  await expect(codesChart.getByText('Opole', { exact: true })).toBeVisible();
  await expect(codesChart.getByText('13', { exact: true })).toBeVisible();

  const shareChart = chartByName(page, SHARE_CHART_EN);
  await expect(shareChart.getByText('Silesian', { exact: true })).toBeVisible();
  await expect(shareChart.getByText('40%', { exact: true })).toBeVisible();
  await expect(shareChart.getByText('6%', { exact: true })).toBeVisible();

  const rows = main.locator('tbody tr');
  await expect(rows).toHaveCount(16);
  await expect(rows.first()).toContainText('Masovian');
  await expect(rows.first()).toContainText('124');
  await expect(rows.first()).toContainText('48 (39%)');
});

test('charts-tooltip', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/charts');
  const shareChart = chartByName(page, SHARE_CHART_EN);
  await expect(shareChart).toBeVisible();
  await shareChart.locator('path').first().hover();
  await expect(page.getByText('34', { exact: true })).toBeVisible();
  await expect(page.getByText('52', { exact: true })).toBeVisible();
});

test('charts-language', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/charts');
  await page.getByRole('button', { name: 'Polski' }).click();
  const polishChart = chartByName(page, CODES_CHART_PL);
  await expect(
    polishChart.getByText('mazowieckie', { exact: true }),
  ).toBeVisible();
  await expect(
    chartByName(page, CODES_CHART_EN).getByText('Masovian', { exact: true }),
  ).toHaveCount(0);
});

test('charts-theme', { tag: '@desktop' }, async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/charts');
  const shareChart = chartByName(page, SHARE_CHART_EN);
  await expect(text(shareChart, 'Silesian')).toBeVisible();
  const lightFills = await distinctPathFills(shareChart);

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect
    .poll(() => distinctPathFills(shareChart))
    .not.toEqual(lightFills);

  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect.poll(() => distinctPathFills(shareChart)).toEqual(lightFills);
});

for (const scheme of THEME_SCHEMES) {
  test(`charts-contrast-${scheme}`, { tag: '@desktop' }, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/charts');
    await expect(chartByName(page, SHARE_CHART_EN)).toBeVisible();

    const surface = await resolveCssColor(page, 'var(--pr-surface)');
    const accent = await resolveCssColor(page, 'var(--pr-chart-accent)');
    const muted = await resolveCssColor(page, 'var(--pr-chart-muted)');
    expect(contrastRatio(accent, surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(muted, surface)).toBeGreaterThanOrEqual(3);
  });
}

test('charts-load-failure', { tag: '@desktop' }, async ({ page }) => {
  await page.route('**/chunk-*.js', abortEchartsChunk);
  await page.goto('/charts');
  const main = page.getByRole('main');
  await expect(main.getByText(LOAD_FAILED_EN)).toHaveCount(2);
  await expect(main.locator('tbody tr')).toHaveCount(16);
});

test('charts-resize', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/charts');
  const plots = chartByName(page, /^Bar chart:/);
  await expect(plots).toHaveCount(2);
  await expect(text(plots.first(), 'Masovian')).toBeVisible();
  for (const width of [1000, 768, 360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    // The plot must follow the page, and the drawing must follow the plot.
    await expect
      .poll(() => pageOverflow(page), `page overflow at ${width} px`)
      .toBe(0);
    await expect
      .poll(() => drawingGaps(plots), `drawing width at ${width} px`)
      .toEqual([0, 0]);
  }
});

test('charts-mobile-layout', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/charts');
  const englishCodes = chartByName(page, CODES_CHART_EN);
  const englishShare = chartByName(page, SHARE_CHART_EN);
  await expect(englishCodes).toBeVisible();
  await expect(englishShare).toBeVisible();
  await expect
    .poll(() => plotOverflowPx(englishCodes))
    .toBeLessThanOrEqual(OVERFLOW_TOLERANCE_PX);
  await expect
    .poll(() => plotOverflowPx(englishShare))
    .toBeLessThanOrEqual(OVERFLOW_TOLERANCE_PX);
  const englishCodesBox = await boxOf(englishCodes);
  const englishShareBox = await boxOf(englishShare);
  expect(englishShareBox.y - englishCodesBox.y).toBeGreaterThan(400);
  expect(await pageOverflow(page)).toBe(0);

  await page.getByRole('button', { name: 'Polski' }).click();
  const polishCodes = chartByName(page, CODES_CHART_PL);
  const polishShare = chartByName(page, SHARE_CHART_PL);
  await expect(polishCodes).toBeVisible();
  await expect(polishShare).toBeVisible();
  await expect
    .poll(() => plotOverflowPx(polishCodes))
    .toBeLessThanOrEqual(OVERFLOW_TOLERANCE_PX);
  await expect
    .poll(() => plotOverflowPx(polishShare))
    .toBeLessThanOrEqual(OVERFLOW_TOLERANCE_PX);
  const polishCodesBox = await boxOf(polishCodes);
  const polishShareBox = await boxOf(polishShare);
  expect(polishShareBox.y - polishCodesBox.y).toBeGreaterThan(400);
  expect(await pageOverflow(page)).toBe(0);
});
