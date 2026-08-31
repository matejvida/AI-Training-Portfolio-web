import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end test configuration.
 *
 * The suite runs against its own server instance, deliberately isolated from
 * the database and password you develop with:
 *
 * - `PORTFOLIO_DB_PATH` points at a throwaway database (deleted before each
 *   run by `global-setup.ts`, so content assertions start from the known
 *   seed data in `data/*.ts`).
 * - `ADMIN_PASSWORD` is a fixed test value. Explicitly-passed env vars take
 *   precedence over `.env.local`, so your real password is never involved.
 * - `ANTHROPIC_API_KEY` is blanked so the chat widget takes its deterministic
 *   "not configured" path instead of making billed API calls.
 *
 * Tests share one database, so they run in a single worker rather than in
 * parallel - correctness over speed for a suite this size.
 */

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",

  // One worker: every test shares the single SQLite database, and the admin
  // login throttle is per-server-process.
  fullyParallel: false,
  workers: 1,

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],

  expect: {
    // Generous enough to cover entrance animations settling.
    timeout: 10_000,
  },
  timeout: 60_000,

  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },

  /**
   * Three ordered stages, because all tests share one database and one server
   * process:
   *
   * 1. `pages` - read-only specs. They assert against the pristine seed data,
   *    so they must run before anything writes to the database.
   * 2. `admin` - the write path. Each test cleans up after itself, but running
   *    after stage 1 means a missed cleanup can't break unrelated specs.
   * 3. `security` - last, because the rate-limit test deliberately locks the
   *    login for the remaining life of the server process.
   */
  projects: [
    // These patterns are anchored to the path separator and end of filename on
    // purpose: an unanchored /projects\.spec\.ts/ also matches
    // "admin-projects.spec.ts", which would run the admin specs twice and in
    // the wrong stage.
    {
      name: "pages",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /[\\/](cv|blog|projects|navigation|chat|responsive|sidebar|footer)\.spec\.ts$/,
    },
    {
      name: "admin",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /[\\/]admin-[a-z]+\.spec\.ts$/,
      dependencies: ["pages"],
    },
    {
      name: "security",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /[\\/]security\.spec\.ts$/,
      dependencies: ["admin"],
    },
  ],

  webServer: {
    // Production build: this is what real visitors get, and dev-mode
    // compilation makes animation timing unrepresentative.
    command: `npm run build && npx next start --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "pipe",
    stderr: "pipe",
    env: {
      PORTFOLIO_DB_PATH: "db/e2e-test.db",
      ADMIN_PASSWORD: "playwright-e2e-password",
      ANTHROPIC_API_KEY: "",
      NODE_ENV: "production",
    },
  },
});
