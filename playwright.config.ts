import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  reporter: "list",
  timeout: 35000,
  use: {
    baseURL: "http://127.0.0.1:3210",
    channel: "chrome",
    locale: "fr-FR",
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    trace: "off",
    screenshot: "off",
    video: "off",
    launchOptions: { args: ["--mute-audio"] },
  },
  webServer: {
    command: "npm run dev -- --port 3210",
    url: "http://127.0.0.1:3210",
    reuseExistingServer: true,
    timeout: 90000,
  },
});
