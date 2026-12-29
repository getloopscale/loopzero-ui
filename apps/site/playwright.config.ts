import { defineConfig } from "@playwright/test";

const url = "http://localhost:61201";

/** Opens the built site, so run `pnpm build` first. */
export default defineConfig({
  testDir: "tests",
  forbidOnly: true,
  reporter: "list",
  // The Chrome that is already on the machine, as on GitHub's runners.
  use: { baseURL: url, channel: "chrome" },
  webServer: { command: "vite preview --port 61201 --strictPort", url },
});
