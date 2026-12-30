import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

if (process.env['VISUAL_IN_DOCKER'] !== '1') {
  throw new Error(
    'Visual tests run only in the Playwright Docker image: npx nx run web-e2e:visual',
  );
}

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url));

export default defineConfig({
  testDir: './visual',
  outputDir: '../../dist/.playwright/apps/web-e2e/visual',
  snapshotPathTemplate: '{testDir}/baselines/{projectName}/{arg}{ext}',
  // A missing baseline fails; only web-e2e:visual-update writes baselines.
  updateSnapshots: 'none',
  forbidOnly: true,
  fullyParallel: true,
  reporter: [['list']],
  expect: {
    // The default threshold (0.2) does not see #8c8c8c become #999999 (D-70).
    toHaveScreenshot: { maxDiffPixels: 0, threshold: 0 },
  },
  use: {
    baseURL: 'http://localhost:4300',
    locale: 'en-US',
    timezoneId: 'Europe/Warsaw',
  },
  // No Nx here: the mounted node_modules hold the host's native binaries.
  webServer: {
    command:
      'node_modules/.bin/http-server dist/apps/web/browser -p 4300 -c-1 -s -P "http://localhost:4300?"',
    url: 'http://localhost:4300',
    cwd: workspaceRoot,
    reuseExistingServer: false,
  },
  projects: [
    {
      name: 'desktop',
      grep: /@desktop/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'mobile',
      grep: /@mobile/,
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 360, height: 740 },
        screen: { width: 360, height: 740 },
        deviceScaleFactor: 1,
      },
    },
  ],
});
