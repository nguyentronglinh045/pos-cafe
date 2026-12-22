import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { readReceipt, useResendSeconds } from "./ownerActionFeedback";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

// performance.now() is fractional: for this reading, (now + 30000) - now is slightly more than 30000.
const receivedAt = 8376.489684079319;
const receipt = { challengeRef: "a0786513-16da-45a5-8ce0-8e70a05fbac9", serverNow: 1_000, resendNotBefore: 31_000 };

it("shows exactly the server wait despite clock rounding", () => {
  vi.spyOn(performance, "now").mockReturnValue(receivedAt);
  const { resendAt } = readReceipt(receipt);
  expect(resendAt - receivedAt).toBeGreaterThan(30_000);
  expect(renderHook(() => useResendSeconds(resendAt)).result.current).toBe(30);
});

it.each([
  { left: 0.2, seconds: 1 },
  { left: 0, seconds: 0 },
])("shows $seconds with $left ms left, so resend never opens before the deadline", ({ left, seconds }) => {
  const resendAt = receivedAt + 30_000;
  vi.spyOn(performance, "now").mockReturnValue(resendAt - left);
  expect(renderHook(() => useResendSeconds(resendAt)).result.current).toBe(seconds);
});
