import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    testTimeout: 30_000,
    // Files share a worker, so Postgres starts twice and not once for every file.
    isolate: false,
    maxWorkers: 2,
  },
});
