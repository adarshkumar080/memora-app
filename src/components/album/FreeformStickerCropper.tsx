import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Crop, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";

interface FreeformStickerCropperProps {
  imageSrc: string;
  onCancel: () => void;
  onSave: (croppedImage: string) => void;
}

type Point = { x: number; y: number };
type CropStage = "trace" | "preview";

const MAX_IMAGE_DIMENSION = 1600;

export function FreeformStickerCropper({
  imageSrc,
  onCancel,
  onSave,
}: FreeformStickerCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number } | null>(null);
  const [points, setPoints] = useState<Point[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [stage, setStage] = useState<CropStage>("trace");
  const [croppedImage, setCroppedImage] = useState<string | null>(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(
        1,
        MAX_IMAGE_DIMENSION / image.naturalWidth,
        MAX_IMAGE_DIMENSION / image.naturalHeight,
      );
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      imageRef.current = image;
      setCanvasSize({ width, height });
    };
    image.onerror = () =>
      toast.error("Could not open this image for cutting. Try uploading the image file instead.");
    if (/^https?:\/\//i.test(imageSrc)) image.crossOrigin = "anonymous";
    image.src = imageSrc;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [imageSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !image || !canvasSize || stage !== "trace") return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvasSize.width, canvasSize.height);

    if (points.length > 0) {
      context.beginPath();
      context.moveTo(points[0]!.x, points[0]!.y);
      points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
      if (!isDrawing && points.length > 2) context.closePath();
      context.strokeStyle = "#ff5e48";
      context.lineWidth = Math.max(2, canvasSize.width / 500);
      context.lineJoin = "round";
      context.lineCap = "round";
      context.stroke();
    }
  }, [canvasSize, isDrawing, points, stage]);

  const getCanvasPoint = (event: React.PointerEvent<HTMLCanvasElement>): Point | null => {
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    if (!canvas || !rect || rect.width === 0 || rect.height === 0) return null;

    return {
      x: Math.max(
        0,
        Math.min(canvas.width, ((event.clientX - rect.left) / rect.width) * canvas.width),
      ),
      y: Math.max(
        0,
        Math.min(canvas.height, ((event.clientY - rect.top) / rect.height) * canvas.height),
      ),
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (stage !== "trace") return;
    const point = getCanvasPoint(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setPoints([point]);
    setIsDrawing(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const point = getCanvasPoint(event);
    if (point) setPoints((previous) => [...previous, point]);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const point = getCanvasPoint(event);
    if (point) setPoints((previous) => [...previous, point]);
    setIsDrawing(false);
  };

  const resetCrop = () => {
    setPoints([]);
    setCroppedImage(null);
    setStage("trace");
  };

  const cutOut = useCallback(() => {
    const image = imageRef.current;
    if (!image || !canvasSize || points.length < 3) {
      toast.info("Trace a closed outline around the part you want to keep first.");
      return;
    }

    const minX = Math.max(0, Math.floor(Math.min(...points.map((point) => point.x))));
    const minY = Math.max(0, Math.floor(Math.min(...points.map((point) => point.y))));
    const maxX = Math.min(canvasSize.width, Math.ceil(Math.max(...points.map((point) => point.x))));
    const maxY = Math.min(
      canvasSize.height,
      Math.ceil(Math.max(...points.map((point) => point.y))),
    );
    const width = maxX - minX;
    const height = maxY - minY;
    if (width < 2 || height < 2) {
      toast.info("Make a larger outline around the part you want to keep.");
      return;
    }

    const output = document.createElement("canvas");
    output.width = width;
    output.height = height;
    const context = output.getContext("2d");
    if (!context) {
      toast.error("Your browser could not create the sticker cutout.");
      return;
    }

    try {
      context.beginPath();
      context.moveTo(points[0]!.x - minX, points[0]!.y - minY);
      points.slice(1).forEach((point) => context.lineTo(point.x - minX, point.y - minY));
      context.closePath();
      context.clip();
      context.drawImage(image, -minX, -minY, canvasSize.width, canvasSize.height);

      setCroppedImage(output.toDataURL("image/png"));
      setStage("preview");
    } catch {
      toast.error("The browser could not create a cutout from this image.");
    }
  }, [canvasSize, points]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 p-3 sm:p-6 flex items-center justify-center">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sticker-cutout-title"
        className="w-full max-w-3xl max-h-full overflow-y-auto rounded-2xl bg-[#faf7f2] text-[#2b2118] shadow-2xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e8dfd1] bg-[#faf7f2] p-4">
          <div>
            <h2 id="sticker-cutout-title" className="font-serif font-bold text-lg">
              Freehand sticker cutout
            </h2>
            <p className="text-xs text-[#8c7b6f]">
              {stage === "trace"
                ? "Draw around the part to keep. The outside becomes transparent."
                : "Check the transparent cutout, then save it to your stickers."}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full p-2 text-[#8c7b6f] hover:bg-[#ebdccc] cursor-pointer"
            aria-label="Close sticker cutout"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-3 p-4">
          {stage === "trace" ? (
            <div className="min-h-48 rounded-xl border border-[#e8dfd1] bg-[#eee8df] p-2 flex items-center justify-center">
              {canvasSize ? (
                <canvas
                  ref={canvasRef}
                  width={canvasSize.width}
                  height={canvasSize.height}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="max-h-[55vh] max-w-full touch-none cursor-crosshair"
                  style={{ width: "auto", height: "auto" }}
                  aria-label="Draw a freehand outline around the sticker"
                />
              ) : (
                <p className="text-sm text-[#8c7b6f]">Opening image…</p>
              )}
            </div>
          ) : (
            <div
              className="min-h-48 rounded-xl border border-[#e8dfd1] p-6 flex items-center justify-center"
              style={{
                backgroundImage:
                  "linear-gradient(45deg, #e8dfd1 25%, transparent 25%), linear-gradient(-45deg, #e8dfd1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e8dfd1 75%), linear-gradient(-45deg, transparent 75%, #e8dfd1 75%)",
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
              }}
            >
              {croppedImage && (
                <img
                  src={croppedImage}
                  alt="Preview of freehand sticker cutout"
                  className="max-h-[55vh] max-w-full object-contain drop-shadow-lg"
                />
              )}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            {stage === "trace" ? (
              <>
                <button
                  type="button"
                  onClick={resetCrop}
                  disabled={points.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e8dfd1] bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear outline
                </button>
                <button
                  type="button"
                  onClick={cutOut}
                  disabled={!canvasSize || points.length < 3 || isDrawing}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2b2118] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                >
                  <Crop className="h-3.5 w-3.5" />
                  Cut out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={resetCrop}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e8dfd1] bg-white px-3 py-2 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Adjust cut
                </button>
                <button
                  type="button"
                  onClick={() => croppedImage && onSave(croppedImage)}
                  disabled={!croppedImage}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#e07a5f] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  Save &amp; Add Sticker
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
