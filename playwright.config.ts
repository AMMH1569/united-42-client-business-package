import { defineConfig } from "@playwright/test";

const storageState = process.env.SMOKE_STORAGE_STATE;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  reporter: "list",
  timeout: 45_000,
  use: {
    baseURL: process.env.SMOKE_BASE_URL ?? "http://localhost:8082",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
    headless: true,
    trace: "retain-on-failure",
    ...(storageState ? { storageState } : {}),
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 8082",
    url: "http://localhost:8082",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
