import { useEffect, useRef, useState } from "react";
import { applyPaintRecolorToImageData } from "@/src/lib/paintRecolor";

type RecoloredImageProps = {
  src: string;
  alt: string;
  finishId: string;
  className?: string;
  maxRenderWidth?: number;
};

/**
 * Renders a studio vehicle photograph onto a canvas with selective teal-paint recoloring
 * while keeping the concrete studio, tires, glass, and background neutral.
 */
export function RecoloredImage({
  src,
  alt,
  finishId,
  className = "",
  maxRenderWidth = 1024,
}: RecoloredImageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new window.Image();
    img.decoding = "async";
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (!loaded || !imgRef.current || !canvasRef.current) return;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    const scale = Math.min(1, maxRenderWidth / img.naturalWidth);
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, w, h);
    if (finishId && finishId !== "verde-amalfi") {
      const frame = ctx.getImageData(0, 0, w, h);
      if (applyPaintRecolorToImageData(frame.data, finishId)) {
        ctx.putImageData(frame, 0, 0);
      }
    }
  }, [loaded, finishId, maxRenderWidth]);

  return (
    <div className={`relative overflow-hidden bg-[#121212] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover ${loaded ? "opacity-0" : "opacity-100"}`}
      />
      <canvas
        ref={canvasRef}
        aria-label={alt}
        role="img"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
