// @ts-check
const { defineConfig, devices } = require("@playwright/test");

const isCI = !!process.env.CI;

module.exports = defineConfig({
  testDir: "./e2e",
  forbidOnly: isCI,
  // The E2E suite reads the live content backend, which can be slow.
  retries: isCI ? 2 : 0,
  // Locally the dev server compiles the page on its first request, which can exceed 30s.
  timeout: isCI ? 30_000 : 90_000,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // CI tests the production build; locally the dev server needs no build step.
    command: isCI ? "npm run start" : "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
