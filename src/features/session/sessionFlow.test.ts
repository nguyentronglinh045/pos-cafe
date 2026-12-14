import { describe, expect, it, vi } from "vitest";
import type { AppPorts } from "@/ports";
import { createAppPorts } from "@/app/runtimePorts";
import { createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";
import { AppError } from "@/core/appError";
import {
  loadStoreSession,
  pairStoreByCodeForSession,
  pairStoreForSession,
  retrySeedForSession,
  verifyEmployeeForSession,
} from "./sessionFlow";

describe("sessionFlow", () => {
  it("loads unpaired session by default from auth repo", async () => {
    const ports = createAppPorts({ mode: "mock" }); await ports.auth.unpairStore();

    await expect(loadStoreSession(ports)).resolves.toEqual({
      status: "unpaired",
      session: null,
    });
  });

  it("pairs store and returns a StoreSession without raw store key", async () => {
    const ports = createAppPorts({ mode: "mock" }); await ports.auth.unpairStore();
    const session = await pairStoreForSession(ports, "0007-X8F3QA");

    expect(session).toEqual({ storeId: "30000000-0000-4000-8000-000000000001", storeNo: 7 });
    expect(session).not.toHaveProperty("storeKey");
  });

  it("delegates seed retry and PIN verification through ports", async () => {
    const { ports, owner } = await createCandidateRuntimeFixture({ demoCredentials: true });
    const retrySpy = vi.spyOn(ports.seed, "retrySeedDemo");

    await retrySeedForSession(ports, { storeId: "e572ea5f-9adf-493c-8d84-dca3cd86e1eb", storeNo: 1 });
    const employee = await verifyEmployeeForSession(ports, owner.id, "123456");

    expect(retrySpy).toHaveBeenCalledWith("e572ea5f-9adf-493c-8d84-dca3cd86e1eb");
    expect(employee.kind).toBe("normal");
    if (employee.kind !== "normal") throw new Error("Expected established fixture to return a normal session");
    expect(employee.authority.snapshot.role).toBe("owner");
  });

  it("fails if pairStore does not produce a session", async () => {
    const ports = createAppPorts({ mode: "mock" }) as AppPorts;
    vi.spyOn(ports.auth, "getStoreSession").mockResolvedValue(null);

    await expect(pairStoreForSession(ports, "0007-X8F3QA")).rejects.toMatchObject({
      code: "AUTH_REQUIRED",
    });
  });

  describe("pairStoreByCodeForSession", () => {
    const TOKEN = "Q".repeat(20) + "r-_" + "z".repeat(20);
    const storeA = { storeId: "30000000-0000-4000-8000-0000000000a1", storeNo: 11 };
    const storeB = { storeId: "30000000-0000-4000-8000-0000000000b2", storeNo: 22 };
    const qrPorts = () => createAppPorts({ mode: "mock", qrPairing: true }) as AppPorts & Required<Pick<AppPorts, "devicePairing">>;

    it("TC-QRP-14 (e): a device paired with store B never redeems the code", async () => {
      const ports = qrPorts();
      vi.spyOn(ports.auth, "getStoreSession").mockResolvedValue(storeB);
      const redeem = vi.spyOn(ports.devicePairing, "redeemCode");
      const unpair = vi.spyOn(ports.auth, "unpairStore");

      await expect(pairStoreByCodeForSession(ports, TOKEN)).rejects.toMatchObject({ code: "PAIRING_ALREADY_PAIRED" });
      expect(redeem).not.toHaveBeenCalled();
      expect(unpair).not.toHaveBeenCalled();
    });

    it("redeems on an unpaired device and returns the new store session", async () => {
      const ports = qrPorts();
      vi.spyOn(ports.auth, "getStoreSession").mockResolvedValueOnce(null).mockResolvedValueOnce(storeA);
      const redeem = vi.spyOn(ports.devicePairing, "redeemCode").mockResolvedValue({ storeNo: 11 });

      await expect(pairStoreByCodeForSession(ports, TOKEN)).resolves.toEqual(storeA);
      expect(redeem).toHaveBeenCalledExactlyOnceWith(TOKEN);
    });

    it("reports PAIRING_UNAVAILABLE without the port or when the store session check fails", async () => {
      const off = createAppPorts({ mode: "mock" }) as AppPorts;
      await expect(pairStoreByCodeForSession(off, TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });

      const ports = qrPorts();
      const redeem = vi.spyOn(ports.devicePairing, "redeemCode");
      const read = vi.spyOn(ports.auth, "getStoreSession").mockRejectedValueOnce(new AppError("AUTH_REQUIRED", "x"));
      await expect(pairStoreByCodeForSession(ports, TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
      read.mockRejectedValueOnce(new AppError("WRITE_PROTOCOL_UNSUPPORTED", "x"));
      await expect(pairStoreByCodeForSession(ports, TOKEN)).rejects.toMatchObject({ code: "WRITE_PROTOCOL_UNSUPPORTED" });
      expect(redeem).not.toHaveBeenCalled();
    });
  });
});
