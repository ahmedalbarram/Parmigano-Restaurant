import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  retries: 0,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:3210",
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3210",
    url: "http://127.0.0.1:3210/ar",
    reuseExistingServer: true,
  },
});
