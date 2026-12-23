import type { Page } from '@playwright/test';

const TABLE_WIDTH_TOLERANCE_PX = 0.5;

// The page has 16 px side padding, so a table wider than its container can
// still end inside the viewport: compare it with the container.
export async function codesTableOverflow(page: Page): Promise<string[]> {
  return page.locator('app-codes-table').evaluate((host, tolerance) => {
    const table = host.querySelector('table');
    if (table === null) {
      throw new Error('codes table missing');
    }
    const tableWidth = table.getBoundingClientRect().width;
    const hostWidth = host.getBoundingClientRect().width;
    return tableWidth > hostWidth + tolerance
      ? [`table ${tableWidth.toFixed(2)} > container ${hostWidth.toFixed(2)}`]
      : [];
  }, TABLE_WIDTH_TOLERANCE_PX);
}
