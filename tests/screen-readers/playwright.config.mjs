/* The kit heard with a real screen reader: VoiceOver on macOS, NVDA on Windows, Orca on Linux, whichever the
   machine has (Guidepup). Run by .github/workflows/screen-readers.yml after npm run build. */
import { devices } from "@playwright/test";
import { withGuidepup } from "@guidepup/playwright";
export default withGuidepup({
  testDir: ".",
  timeout: 6 * 60 * 1000,
  retries: 2,
  reportSlowTests: null,
  outputDir: "../../test-results/screen-readers",
  reporter: [["list"], ["json", { outputFile: "../../test-results/screen-readers/report.json" }]],
  use: { baseURL: "http://localhost:4173/", viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" },
  webServer: { command: "node serve.mjs", url: "http://localhost:4173/", reuseExistingServer: true, timeout: 60 * 1000 },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 860 } } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1280, height: 860 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 860 } } }
  ]
});
