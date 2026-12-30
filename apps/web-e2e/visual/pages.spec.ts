import { expect, test } from '@playwright/test';

// The registry tables are long; their first screen shows every kind of cell.
const PAGES = [
  { name: 'home', url: '/', heading: 'Decode a Polish plate', fullPage: true },
  { name: 'result', url: '/plate/GD12345', heading: 'Gdańsk', fullPage: true },
  { name: 'registry', url: '/registry', heading: 'Registry', fullPage: false },
  {
    name: 'voivodeship',
    url: '/registry/pomorskie',
    heading: 'Pomeranian Voivodeship',
    fullPage: false,
  },
  { name: 'charts', url: '/charts', heading: 'Charts', fullPage: true },
  { name: 'about', url: '/about', heading: 'About', fullPage: true },
];

for (const { name, url, heading, fullPage } of PAGES) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(
      `visual-${name}-${colorScheme}`,
      { tag: ['@desktop', '@mobile'] },
      async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(url);
        await expect(
          page.getByRole('main').getByRole('heading', { level: 1 }),
        ).toHaveText(heading);
        await expect(page).toHaveScreenshot(`${name}-${colorScheme}.png`, {
          fullPage,
        });
      },
    );
  }
}
