import { afterEach, describe, expect, it, vi } from "vitest";
import { copyText } from "./copyText";

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
const originalExecCommand = document.execCommand;

function setClipboard(value: unknown) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value });
}

afterEach(() => {
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else delete (navigator as { clipboard?: unknown }).clipboard;
  document.execCommand = originalExecCommand;
  document.body.innerHTML = "";
});

describe("copyText", () => {
  it("uses the Clipboard API when it is allowed", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    const execCommand = vi.fn(() => true);
    document.execCommand = execCommand;

    await expect(copyText("51-KEY")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("51-KEY");
    expect(execCommand).not.toHaveBeenCalled();
  });

  it("falls back to the copy command when clipboard write permission is denied", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new DOMException("Write permission denied.", "NotAllowedError")) });
    const button = document.createElement("button");
    document.body.appendChild(button);
    button.focus();
    let copied = "";
    document.execCommand = vi.fn(() => {
      const area = document.querySelector("textarea")!;
      copied = area.value.slice(area.selectionStart, area.selectionEnd);
      return true;
    });

    await expect(copyText("51-KEY")).resolves.toBe(true);
    expect(copied).toBe("51-KEY");
    expect(document.querySelector("textarea")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("falls back when the Clipboard API is missing", async () => {
    setClipboard(undefined);
    document.execCommand = vi.fn(() => true);

    await expect(copyText("51-KEY")).resolves.toBe(true);
    expect(document.execCommand).toHaveBeenCalledWith("copy");
  });

  it("reports failure when neither path copies", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    document.execCommand = vi.fn(() => false);
    await expect(copyText("51-KEY")).resolves.toBe(false);

    document.execCommand = vi.fn(() => { throw new Error("blocked"); });
    await expect(copyText("51-KEY")).resolves.toBe(false);
    expect(document.querySelector("textarea")).toBeNull();
  });
});
