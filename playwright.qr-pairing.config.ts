import { defineConfig } from "@playwright/test";
import smoke, { smokeWebServer } from "./playwright.config";

// QR device pairing (add-qr-device-pairing, TC-QRP-23 (e)). Same port as the default smoke run, so the
// two configs run one after the other; the default smoke keeps VITE_QR_PAIRING off.
export default defineConfig({
  ...smoke,
  testDir: "./tests/qr-pairing",
  fullyParallel: false,
  workers: 1,
  projects: smoke.projects?.filter(project => project.name === "desktop"),
  webServer: {
    ...smokeWebServer,
    env: { ...smokeWebServer.env, VITE_QR_PAIRING: "1" },
  },
});
