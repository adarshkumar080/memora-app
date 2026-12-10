import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FreeformStickerCropper } from "@/components/album/FreeformStickerCropper";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("FreeformStickerCropper", () => {
  it("only saves after tracing and confirming a freehand cutout", () => {
    const image = {
      naturalWidth: 100,
      naturalHeight: 100,
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
    } as unknown as HTMLImageElement;
    Object.defineProperty(image, "src", {
      set: () => image.onload?.(new Event("load")),
    });
    vi.stubGlobal(
      "Image",
      vi.fn(function MockImage() {
        return image;
      }),
    );

    const context = {
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      stroke: vi.fn(),
      clip: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,cutout",
    );
    Object.defineProperty(HTMLCanvasElement.prototype, "setPointerCapture", {
      configurable: true,
      value: vi.fn(),
    });

    const onSave = vi.fn();
    render(
      <FreeformStickerCropper
        imageSrc="data:image/png;base64,source"
        onCancel={() => {}}
        onSave={onSave}
      />,
    );

    const canvas = screen.getByLabelText("Draw a freehand outline around the sticker");
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 100,
      bottom: 100,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    });

    expect(screen.getByRole("button", { name: "Cut out" })).toBeDisabled();
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 80, clientY: 10 });
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 80, clientY: 80 });
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 10, clientY: 80 });

    fireEvent.click(screen.getByRole("button", { name: "Cut out" }));
    fireEvent.click(screen.getByRole("button", { name: "Save & Add Sticker" }));

    expect(context.clip).toHaveBeenCalledOnce();
    expect(onSave).toHaveBeenCalledWith("data:image/png;base64,cutout");
  });
});
