import { defineConfig, devices } from '@playwright/test';

const API_PORT = 8788;
const WEB_PORT = 8090;

/** The web build against the real API, with its own database that starts empty. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Every test draws the whole app, and more at once starves them all.
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    locale: 'en-GB',
    timezoneId: 'Europe/London',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
  ],
  webServer: [
    {
      command: 'pnpm --filter @yemoja/api start',
      env: { PORT: String(API_PORT), IN_MEMORY: 'true' },
      url: `http://localhost:${API_PORT}/personas`,
    },
    {
      command: `expo export --platform web --output-dir dist-e2e && vite preview --outDir dist-e2e --port ${WEB_PORT} --strictPort`,
      env: { EXPO_PUBLIC_API_URL: `http://localhost:${API_PORT}` },
      url: `http://localhost:${WEB_PORT}`,
      timeout: 240_000,
    },
  ],
});
