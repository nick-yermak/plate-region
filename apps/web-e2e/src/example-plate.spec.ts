import { expect, test } from '@playwright/test';

import { waitForPlateFont } from './support/plate';
import {
  contrastRatio,
  parseCssColor,
  THEME_SCHEMES,
} from './support/contrast';

test(
  'example-plate-code-only',
  { tag: ['@desktop', '@mobile'] },
  async ({ page }) => {
    await page.goto('/plate/DJA');
    const figure = page.getByRole('figure', { name: 'Example plate' });
    await expect(figure.locator('app-plate')).toHaveText('DJA 5753V');
    await expect(page).toHaveURL('/plate/DJA');
    await waitForPlateFont(page);
    const boxes = await page.evaluate(() => {
      const caption = document.querySelector('figcaption');
      const car = document.querySelector('app-car-illustration');
      const card = caption?.closest('app-card');
      if (
        caption === null ||
        car === null ||
        card === null ||
        card === undefined
      ) {
        throw new Error('caption, car or card missing');
      }
      const captionBox = caption.getBoundingClientRect();
      const carBox = car.getBoundingClientRect();
      const cardBox = card.getBoundingClientRect();
      return {
        captionTop: captionBox.top,
        carBottom: carBox.bottom,
        captionLeft: captionBox.left,
        captionRight: captionBox.right,
        captionBottom: captionBox.bottom,
        cardLeft: cardBox.left,
        cardRight: cardBox.right,
        cardBottom: cardBox.bottom,
      };
    });
    expect(boxes.captionTop).toBeGreaterThanOrEqual(boxes.carBottom);
    expect(boxes.captionLeft).toBeGreaterThanOrEqual(boxes.cardLeft);
    expect(boxes.captionRight).toBeLessThanOrEqual(boxes.cardRight);
    expect(boxes.captionBottom).toBeLessThanOrEqual(boxes.cardBottom);
  },
);

test('example-plate-contrast', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/plate/DJA');
  const caption = page.locator('figcaption');
  await expect(caption).toBeVisible();
  for (const scheme of THEME_SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    const measured = await caption.evaluate((el) => {
      const card = el.closest('app-card');
      if (card === null) {
        throw new Error('figcaption is not inside app-card');
      }
      return {
        color: getComputedStyle(el).color,
        background: getComputedStyle(card).backgroundColor,
      };
    });
    expect
      .soft(
        contrastRatio(
          parseCssColor(measured.color),
          parseCssColor(measured.background),
        ),
      )
      .toBeGreaterThanOrEqual(4.5);
  }
});
