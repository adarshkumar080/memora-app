import React from "react";
import { PageElement } from "@/lib/memora-store";

type MaskShape = "none" | "circle" | "star" | "heart";

const HEART_PATH =
  "M50 92 C20 70 4 49 4 29 C4 13 16 3 30 3 C39 3 46 8 50 17 C54 8 61 3 70 3 C84 3 96 13 96 29 C96 49 80 70 50 92 Z";
const STAR_POINTS = "50,2 62,36 98,38 70,60 80,96 50,76 20,96 30,60 2,38 38,36";

function getMask(shape: MaskShape) {
  if (shape === "circle") return <circle cx="50" cy="50" r="49" />;
  if (shape === "star") return <polygon points={STAR_POINTS} />;
  if (shape === "heart") return <path d={HEART_PATH} />;
  return <rect x="0" y="0" width="100" height="100" />;
}

interface CroppedImageProps {
  src: string;
  alt: string;
  element: PageElement;
  maskShape?: MaskShape;
}

export function CroppedImage({ src, alt, element, maskShape }: CroppedImageProps) {
  const shape = maskShape || element.style?.imageShape || "none";
  const fit =
    element.style?.imageFit ||
    (element.kind === "photo" || element.kind === "shape" ? "cover" : "contain");
  const zoom = Math.max(1, element.style?.imageZoom ?? 1);
  const positionX = element.style?.imagePositionX ?? 50;
  const positionY = element.style?.imagePositionY ?? 50;

  if (shape === "none") {
    return (
      <div className="w-full h-full overflow-hidden pointer-events-none">
        <img
          src={src}
          alt={alt}
          className="w-full h-full"
          style={{
            objectFit: fit,
            objectPosition: `${positionX}% ${positionY}%`,
            transform: `scale(${zoom})`,
            transformOrigin: `${positionX}% ${positionY}%`,
          }}
        />
      </div>
    );
  }

  const id = `image-mask-${element.id}`;
  return (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full overflow-hidden pointer-events-none"
      role="img"
      aria-label={alt}
    >
      <defs>
        <clipPath id={id}>{getMask(shape)}</clipPath>
      </defs>
      <foreignObject x="0" y="0" width="100" height="100" clipPath={`url(#${id})`}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
          <img
            src={src}
            alt=""
            style={{
              width: "100%",
              height: "100%",
              objectFit: fit,
              objectPosition: `${positionX}% ${positionY}%`,
              transform: `scale(${zoom})`,
              transformOrigin: `${positionX}% ${positionY}%`,
            }}
          />
        </div>
      </foreignObject>
    </svg>
  );
}

export function ShapeArtwork({ element }: { element: PageElement }) {
  const shape = element.style?.shapeType || "rect";
  const fill = element.style?.backgroundColor || "#e07a5f";
  const borderColor = element.style?.borderColor || "transparent";
  const borderWidth = element.style?.borderWidth ?? 0;
  const imageFill = element.style?.imageFill;

  if (shape === "line") {
    return <div className="w-full h-full rounded-full" style={{ backgroundColor: fill }} />;
  }

  if (imageFill) {
    const maskShape: MaskShape =
      shape === "circle" || shape === "heart" || shape === "star" ? shape : "none";
    return (
      <div
        className="relative w-full h-full overflow-hidden"
        style={{
          borderRadius:
            shape === "circle"
              ? "50%"
              : shape === "rect"
                ? `${element.style?.borderRadius ?? 14}px`
                : undefined,
          border: borderWidth ? `${borderWidth}px solid ${borderColor}` : undefined,
          boxShadow: element.style?.shadow ? "0 8px 20px rgba(0,0,0,0.08)" : undefined,
        }}
      >
        <CroppedImage
          src={imageFill}
          alt="Photo inside shape"
          element={element}
          maskShape={maskShape}
        />
        {(shape === "heart" || shape === "star") && borderWidth > 0 && (
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
            <g fill="none" stroke={borderColor} strokeWidth={borderWidth}>
              {shape === "heart" ? getMask("heart") : getMask("star")}
            </g>
          </svg>
        )}
      </div>
    );
  }

  if (shape === "rect" || shape === "circle") {
    return (
      <div
        className="relative w-full h-full overflow-hidden"
        style={{
          backgroundColor: fill,
          borderRadius: shape === "circle" ? "50%" : `${element.style?.borderRadius ?? 14}px`,
          border: borderWidth ? `${borderWidth}px solid ${borderColor}` : undefined,
          boxShadow: element.style?.shadow ? "0 8px 20px rgba(0,0,0,0.08)" : undefined,
        }}
      />
    );
  }

  const id = `shape-mask-${element.id}`;
  const shapeNode = shape === "heart" ? getMask("heart") : getMask("star");
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-full h-full overflow-visible ${element.style?.shadow ? "drop-shadow-sm" : ""}`}
    >
      {imageFill && (
        <defs>
          <clipPath id={id}>{shapeNode}</clipPath>
        </defs>
      )}
      {imageFill ? (
        <image
          href={imageFill}
          x="0"
          y="0"
          width="100"
          height="100"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${id})`}
        />
      ) : (
        React.cloneElement(shapeNode, { fill })
      )}
      <g fill="none" stroke={borderColor} strokeWidth={borderWidth}>
        {shapeNode}
      </g>
    </svg>
  );
}
