import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:8796";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL, channel: process.env.BROWSER_CHANNEL || undefined },
  webServer: {
    command: "wrangler pages dev --ip 127.0.0.1 --port 8796 --show-interactive-dev-session=false",
    url: baseURL,
    env: { WRANGLER_SEND_METRICS: "false" },
    timeout: 45000,
  },
});
