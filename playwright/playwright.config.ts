import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4173';
const parsedBaseURL = new URL(baseURL);
const normalizedHostname = parsedBaseURL.hostname.replace(/^\[|\]$/g, '');
const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(normalizedHostname);
const isLocalHTTP = parsedBaseURL.protocol === 'http:' || parsedBaseURL.protocol === 'https:';

if (!isLocalHTTP || !isLocalHost) {
  throw new Error('Playwright E2E requires an HTTP(S) loopback URL; set PLAYWRIGHT_BASE_URL to a local test server.');
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_EXTERNAL_SERVER
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});

