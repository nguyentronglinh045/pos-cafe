import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import * as supabase from "@/adapters/supabase";
import { createAppPorts, qrPairingPublicOrigin } from "./runtimePorts";
import { AppProviders } from "./AppProviders";

describe("production runtime ports", () => {
  it("từ chối link xem thử khi mode không phải mock trước khi mở Supabase", () => {
    const createClient = vi.spyOn(supabase, "createSupabaseBrowserClient");
    const initialUrl = window.location.href;
    try {
      expect(() => createAppPorts({ mode: "supabase", ownerCreateMock: true })).toThrow("yêu cầu cấu hình mock");
      expect(() => createAppPorts({ ownerCreateMock: true })).toThrow("yêu cầu cấu hình mock");
      vi.stubEnv("VITE_DATA_MODE", "supabase");
      window.history.replaceState(null, "", "/?owner-create-mock=1");
      const app = render(createElement(AppProviders, { children: "POS app" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Bản xem thử tạo quán yêu cầu cấu hình mock.");
      expect(screen.queryByText("POS app")).not.toBeInTheDocument();
      app.unmount();
      expect(createClient).not.toHaveBeenCalled();
      expect(createAppPorts({ mode: "mock", ownerCreateMock: true }).storeProvisioning).toBeDefined();
    } finally {
      window.history.replaceState(null, "", initialUrl);
      vi.unstubAllEnvs();
      createClient.mockRestore();
    }
  });

  it("always exposes the complete candidate permission bundle in mock mode", async () => {
    const ports = createAppPorts({ mode: "mock" });
    expect(Object.keys(ports).sort()).toEqual(["auth", "permission", "print", "seed", "write"]);
    expect(ports.permission).toMatchObject({
      authority: expect.any(Object), employeeAdmin: expect.any(Object), read: expect.any(Object),
      session: expect.any(Object), changes: expect.any(Object), signals: expect.any(Object),
      menuImages: expect.any(Object), print: expect.any(Object),
    });
    await ports.auth.pairStore("0001-X8F3QA");
    const roster = await ports.permission!.authority.listRoster();
    const owner = roster[0];
    const cashier = roster[2];
    await expect(ports.permission!.session.startSession(owner.id, "123456")).resolves.toBeTruthy();
    await ports.permission!.session.revokeSession();
    await expect(ports.permission!.session.startSession(cashier.id, "111111")).resolves.toBeTruthy();
  });

  it("adds the QR pairing port only when VITE_QR_PAIRING is on", () => {
    expect(createAppPorts({ mode: "mock" }).devicePairing).toBeUndefined();
    expect(createAppPorts({ mode: "mock", qrPairing: true }).devicePairing).toBeDefined();
    const supabase = { mode: "supabase" as const, supabaseUrl: "https://qrpairflag.supabase.co", supabaseAnonKey: "anon-test-key" };
    expect(createAppPorts(supabase).devicePairing).toBeUndefined();
    expect(createAppPorts({ ...supabase, qrPairing: true }).devicePairing).toBeDefined();
  });

  it("accepts only an exact http or https origin for VITE_PUBLIC_APP_ORIGIN", () => {
    expect(qrPairingPublicOrigin("https://pos-cafe-azure.vercel.app")).toBe("https://pos-cafe-azure.vercel.app");
    for (const value of [undefined, "", "https://pos-cafe-azure.vercel.app/", "https://a.test/path", "javascript:alert(1)",
      "ftp://a.test", "not a url", 42]) {
      expect(qrPairingPublicOrigin(value)).toBeUndefined();
    }
  });

  it("only adds the synthetic recovery port in explicit mock mode", () => {
    expect(createAppPorts({ ownerRecoveryMock: true }).ownerRecovery).toBeUndefined();
    expect(createAppPorts({ mode: "mock", ownerRecovery: true }).ownerRecovery).toBeUndefined();
    expect(createAppPorts({ mode: "mock", ownerRecoveryMock: true }).ownerRecovery).toBeDefined();
  });
});
