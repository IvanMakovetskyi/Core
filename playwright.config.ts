import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: {
    baseURL: "http://localhost:3147",
    channel: process.env.ORBIT_BROWSER || "chrome",
    viewport: { width: 1440, height: 960 },
  },
  webServer: {
    command: "npm run start -- -p 3147",
    env: { ORBIT_DEMO: "1" },
    url: "http://localhost:3147",
    reuseExistingServer: false,
  },
});
