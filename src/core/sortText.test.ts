import { describe, expect, it } from "vitest";
import { compareCodeUnits } from "./sortText";

describe("compareCodeUnits", () => {
  it("cho cùng thứ tự với sort() mặc định của chuỗi", () => {
    const values = ["b", "B", "a", "A", "10", "9", "_x", "đ", "e", "Ă", "a", "z-1", "z_1", "😀", "\uffff", ""];
    expect([...values].sort(compareCodeUnits)).toEqual([...values].sort());
  });

  it("trả 0 với hai chuỗi bằng nhau và dấu ngược khi đảo vế", () => {
    expect(compareCodeUnits("x", "x")).toBe(0);
    expect(compareCodeUnits("a", "b")).toBeLessThan(0);
    expect(compareCodeUnits("b", "a")).toBeGreaterThan(0);
  });
});
