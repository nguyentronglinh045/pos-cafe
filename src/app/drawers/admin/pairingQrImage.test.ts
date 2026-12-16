import { describe, expect, it, vi } from "vitest";
import {
  paintPairingImage, pairingQrModules, PAIRING_IMAGE_HEIGHT, PAIRING_IMAGE_QR_MIN_PX, PAIRING_IMAGE_WIDTH, PAIRING_INSTRUCTIONS,
  PAIRING_QR_MARGIN, renderPairingImage, wrapCanvasText,
} from "./pairingQrImage";

const token = "Q".repeat(43);
/** Average glyph width of half the font size: enough to exercise wrapping. */
function fakeContext() {
  const texts: string[] = [];
  const rects: Array<[number, number, number, number]> = [];
  const context = {
    font: "16px x", fillStyle: "", textAlign: "", textBaseline: "",
    measureText(text: string) { return { width: text.length * (parseInt(/(\d+)px/.exec(context.font)![1], 10) / 2) }; },
    fillText(text: string) { texts.push(text); },
    fillRect(x: number, y: number, w: number, h: number) { rects.push([x, y, w, h]); },
  };
  return { context: context as unknown as CanvasRenderingContext2D, texts, rects };
}

describe("pairing QR image", () => {
  it("encodes level M with the smallest fitting version", () => {
    const modules = pairingQrModules(`https://pos-cafe-azure.vercel.app/#pair-token=${token}`);
    expect(modules.length).toBe(41);
    expect(modules.every(row => row.length === 41)).toBe(true);
    // Finder pattern corners are dark.
    expect([modules[0][0], modules[0][40], modules[40][0]]).toEqual([true, true, true]);
  });

  it("wraps words, breaks a long word, and ends a cut text with …", () => {
    const measure = (text: string) => text.length;
    expect(wrapCanvasText(measure, "Quán  cà phê   nhỏ", 9, 2)).toEqual(["Quán cà", "phê nhỏ"]);
    expect(wrapCanvasText(measure, "Abcdefghijklmnop", 6, 3)).toEqual(["Abcdef", "ghijkl", "mnop"]);
    const cut = wrapCanvasText(measure, "một hai ba bốn năm sáu bảy tám", 10, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1].endsWith("…")).toBe(true);
    expect(cut[1].length).toBeLessThanOrEqual(10);
  });

  it("TC-QRP-05: 720 × 960 with a QR of at least 480 px, title “Ghép máy vào quán <tên quán>” in 2 lines at most, expiry and instructions", () => {
    for (const origin of ["https://pos-cafe-azure.vercel.app", `https://pos-cafe-git-${"x".repeat(40)}.vercel.app`]) {
      for (const storeName of ["Quán Thử", "Cà phê Sữa Đá ".repeat(9).slice(0, 120)]) {
        const { context, texts, rects } = fakeContext();
        const modules = pairingQrModules(`${origin}/#pair-token=${token}`);
        const layout = paintPairingImage(context, modules, { storeName, expiryLine: "Hết hạn lúc 15:05 06/12/2026" });
        expect(rects[0]).toEqual([0, 0, PAIRING_IMAGE_WIDTH, PAIRING_IMAGE_HEIGHT]);
        expect(layout.qr.size).toBeGreaterThanOrEqual(PAIRING_IMAGE_QR_MIN_PX);
        expect(layout.qr.size % (modules.length + PAIRING_QR_MARGIN * 2)).toBe(0);
        expect(layout.qr.x + layout.qr.size).toBeLessThanOrEqual(PAIRING_IMAGE_WIDTH);
        expect(layout.bottom).toBeLessThanOrEqual(PAIRING_IMAGE_HEIGHT);
        // UC-QRP-02 step 2 (CA-01): the title is the literal "Ghép máy vào quán <tên quán>", 2 lines at most.
        expect(layout.titleLines.length).toBeLessThanOrEqual(2);
        expect(layout.titleLines[0].startsWith("Ghép máy vào quán ")).toBe(true);
        if (storeName.length > 100) expect(layout.titleLines[1].endsWith("…")).toBe(true);
        else expect(layout.titleLines.join(" ")).toBe(`Ghép máy vào quán ${storeName}`);
        expect(texts).toContain("Hết hạn lúc 15:05 06/12/2026");
        expect(layout.instructionLines.join(" ")).toBe(PAIRING_INSTRUCTIONS);
        // TC-QRP-21: the only text drawn is the title, the expiry line and the instructions.
        expect(texts).toEqual([...layout.titleLines, "Hết hạn lúc 15:05 06/12/2026", ...layout.instructionLines]);
      }
    }
  });

  it("waits for the fonts before drawing and exports image/png", async () => {
    const order: string[] = [];
    const { context } = fakeContext();
    const fillText = context.fillText.bind(context);
    context.fillText = ((text: string, x: number, y: number) => { order.push("draw"); fillText(text, x, y); }) as typeof context.fillText;
    let fontsReady!: () => void;
    const canvas = {
      width: 0, height: 0, getContext: () => context,
      toBlob: vi.fn((done: (blob: Blob | null) => void, type: string) => done(new Blob(["x"], { type }))),
    };
    const doc = {
      fonts: { ready: new Promise<void>(resolve => { fontsReady = () => { order.push("fonts"); resolve(); }; }) },
      createElement: () => canvas,
      body: {},
      defaultView: { getComputedStyle: () => ({ fontFamily: "Inter" }) },
    } as unknown as Document;
    const pending = renderPairingImage({ link: `https://a.test/#pair-token=${token}`, storeName: "Quán", expiryLine: "Hết hạn lúc 15:05 06/12/2026" }, doc);
    await Promise.resolve();
    expect(order).toEqual([]);
    fontsReady();
    const blob = await pending;
    expect(order[0]).toBe("fonts");
    expect(order).toContain("draw");
    expect(blob.type).toBe("image/png");
    expect([canvas.width, canvas.height]).toEqual([720, 960]);
    expect(canvas.toBlob.mock.calls[0][1]).toBe("image/png");
  });
});
