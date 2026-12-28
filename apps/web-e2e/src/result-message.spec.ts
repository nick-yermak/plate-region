import { expect, test, type Locator, type Page } from '@playwright/test';

const MESSAGE_PLATES = [
  ['not in registry', '/plate/HA12345', 'This code is not in the registry.'],
  ['service series', '/plate/HPN12AA', 'Service plate: Police'],
  ['invalid format', '/plate/2A12345', 'This is not a Polish plate format.'],
  [
    'invalid characters',
    '/plate/DW%2012345!',
    'Not allowed on Polish plates: !',
  ],
  ['empty', '/plate/%20', 'There is no plate number in this link.'],
] as const;

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error('bounding box missing');
  }
  return box;
}

async function cardBoxes(page: Page, path: string) {
  await page.goto(path);
  const mapCard = page.locator('app-card.map-card');
  await expect(mapCard.locator('svg[role="img"]')).toBeVisible();
  return {
    heading: await boxOf(page.getByRole('heading', { level: 1 })),
    map: await boxOf(mapCard),
    mapBox: await boxOf(page.locator('.country-map-box')),
    car: await boxOf(page.locator('app-card.car-card')),
  };
}

for (const [state, path, heading] of MESSAGE_PLATES) {
  test(`result-message-map ${state}`, { tag: '@desktop' }, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    const map = page.locator('app-card.map-card app-county-map');
    await expect(
      map.getByRole('img', { name: 'Map of Poland', exact: true }),
    ).toBeVisible();
    await expect(map.locator('circle.capital-marker')).toHaveCount(18);
    await expect(map.locator('path.borders')).toHaveCount(1);
    await expect(
      map.locator('.area-tinted, .area-filled, circle.marker'),
    ).toHaveCount(0);
    await expect(
      map.locator('a, button, [tabindex], [role="button"]'),
    ).toHaveCount(0);
  });
}

test('result-message-map-polish', { tag: '@desktop' }, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('pr-lang', 'pl'));
  await page.goto('/plate/HA12345');
  const card = page.locator('app-card.map-card');
  await expect(
    card.getByRole('img', { name: 'Mapa Polski', exact: true }),
  ).toBeVisible();
  await expect(card.getByText('podświetlone')).toHaveCount(0);
});

for (const width of [1200, 1280, 1920] as const) {
  test(
    `result-message-columns-${width}`,
    { tag: '@desktop' },
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const message = await cardBoxes(page, '/plate/HA12345');
      expect(message.map.y).toBeGreaterThan(
        message.heading.y + message.heading.height - 1,
      );
      expect(Math.abs(message.map.y - message.car.y)).toBeLessThanOrEqual(1);
      expect(message.map.x + message.map.width).toBeLessThan(message.car.x);

      const resolved = await cardBoxes(page, '/plate/GMB%202397T');
      for (const key of ['x', 'width'] as const) {
        expect(
          Math.abs(message.mapBox[key] - resolved.mapBox[key]),
        ).toBeLessThanOrEqual(0.5);
        expect(
          Math.abs(message.car[key] - resolved.car[key]),
        ).toBeLessThanOrEqual(0.5);
      }
    },
  );
}

for (const [name, tag, width] of [
  ['mobile', '@mobile', 360],
  ['1199', '@desktop', 1199],
] as const) {
  test(`result-message-stacked-${name}`, { tag }, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const { car, map } = await cardBoxes(page, '/plate/HA12345');
    expect(map.y).toBeGreaterThan(car.y + car.height);
    expect(Math.abs(map.x - car.x)).toBeLessThanOrEqual(0.5);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
