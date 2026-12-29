import { defineConfig, devices } from "@playwright/test";

// Another port gives another database, so two runs can go side by side.
const PORT = Number(process.env.E2E_PORT ?? 8799);
const STATE = `.wrangler/e2e-${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: `test-results/${PORT}`,
  forbidOnly: Boolean(process.env.CI),
  workers: 1, // The tests share one local database.
  // The full browser: the reduced headless shell draws the fixed map incorrectly.
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", channel: "chromium" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `node tests/e2e/server.mjs ${PORT} ${STATE}`,
    port: PORT,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 2000 },
  },
});
