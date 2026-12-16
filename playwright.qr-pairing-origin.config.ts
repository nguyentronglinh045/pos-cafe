import { defineConfig } from "@playwright/test";
import smoke, { smokeWebServer } from "./playwright.config";

// TC-QRP-28 (a), (c): the app opened at http://localhost:4173 with VITE_PUBLIC_APP_ORIGIN set to
// another origin. The dev server stands in for the build so the mock test plan stays available.
const ORIGIN_SERVER = "http://localhost:4173";

export default defineConfig({
  ...smoke,
  testDir: "./tests/qr-pairing-origin",
  fullyParallel: false,
  workers: 1,
  use: { ...smoke.use, baseURL: ORIGIN_SERVER },
  projects: smoke.projects?.filter(project => project.name === "desktop"),
  webServer: {
    ...smokeWebServer,
    command: "npm run dev -- --host localhost --port 4173 --strictPort",
    url: ORIGIN_SERVER,
    env: { ...smokeWebServer.env, VITE_QR_PAIRING: "1", VITE_PUBLIC_APP_ORIGIN: "https://pos.example.test" },
  },
});
