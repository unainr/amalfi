export type PaintRecolorProfile = {
  targetHue: number; // 0..360
  satScale: number;
  satMin?: number;
  satMax: number;
  lightScale: number;
  /** How much specular highlights (high lightness) resist darkening. 0..1 */
  preserveHighlights?: number;
};

/**
 * Paint color profiles keyed by exterior finish ID.
 * `verde-amalfi` is the native studio lacquer of the frame sequence, so null bypasses processing.
 */
export const PAINT_RECOLOR_PROFILES: Record<string, PaintRecolorProfile | null> = {
  "verde-amalfi": null,
  "rosso-corsa": {
    targetHue: 358,
    satScale: 1.18,
    satMin: 0.42,
    satMax: 0.92,
    lightScale: 0.9,
    preserveHighlights: 0.72,
  },
  "blu-corsa": {
    targetHue: 222,
    satScale: 1.08,
    satMin: 0.36,
    satMax: 0.86,
    lightScale: 0.82,
    preserveHighlights: 0.7,
  },
  "grigio-ingrid": {
    targetHue: 36,
    satScale: 0.16,
    satMin: 0.04,
    satMax: 0.2,
    lightScale: 1.08,
    preserveHighlights: 0.85,
  },
  "nero-daytona": {
    targetHue: 220,
    satScale: 0.09,
    satMin: 0.0,
    satMax: 0.12,
    lightScale: 0.38,
    preserveHighlights: 0.88,
  },
};

export function rgbToHsl(
  rByte: number,
  gByte: number,
  bByte: number
): [number, number, number] {
  const r = rByte / 255;
  const g = gByte / 255;
  const b = bByte / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;

  if (d === 0) return [0, 0, l];

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) {
    h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  } else if (max === g) {
    h = ((b - r) / d + 2) / 6;
  } else {
    h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s, l];
}

function hueToRgb(p: number, q: number, t: number): number {
  let nt = t;
  if (nt < 0) nt += 1;
  if (nt > 1) nt -= 1;
  if (nt < 1 / 6) return p + (q - p) * 6 * nt;
  if (nt < 1 / 2) return q;
  if (nt < 2 / 3) return p + (q - p) * (2 / 3 - nt) * 6;
  return p;
}

export function hslToRgb(
  hDeg: number,
  s: number,
  l: number
): [number, number, number] {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const sc = Math.min(1, Math.max(0, s));
  const lc = Math.min(1, Math.max(0, l));

  if (sc === 0) {
    const v = Math.round(lc * 255);
    return [v, v, v];
  }

  const q = lc < 0.5 ? lc * (1 + sc) : lc + sc - lc * sc;
  const p = 2 * lc - q;
  const r = Math.round(hueToRgb(p, q, h + 1 / 3) * 255);
  const g = Math.round(hueToRgb(p, q, h) * 255);
  const b = Math.round(hueToRgb(p, q, h - 1 / 3) * 255);
  return [r, g, b];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes a feathered mask weight (0..1) isolating the Verde Amalfi teal-emerald paint
 * while preserving neutral concrete, wheels, glass, yellow shields, and the blue-gray ocean/sky.
 */
export function computePaintWeight(
  hDeg: number,
  s: number,
  l: number
): number {
  // Hue window: green-teal 130° -> full 146°..198° -> cyan-blue edge 214°
  const hueIn = smoothstep(130, 146, hDeg);
  const hueOut = 1 - smoothstep(198, 214, hDeg);
  const hueWeight = hueIn * hueOut;
  if (hueWeight <= 0) return 0;

  // Raise saturation threshold slightly in the cool cyan band (>190°) so the muted ocean/sky stays untouched
  const cyanBand = smoothstep(190, 206, hDeg);
  const satStart = 0.14 + cyanBand * 0.2;
  const satEnd = 0.26 + cyanBand * 0.2;
  const satWeight = smoothstep(satStart, satEnd, s);
  if (satWeight <= 0) return 0;

  // Lightness gate: protect pure black rubber/crevices and blown white sun speculars
  const darkWeight = smoothstep(0.02, 0.08, l);
  const lightWeight = 1 - smoothstep(0.86, 0.97, l);

  return hueWeight * satWeight * darkWeight * lightWeight;
}

/**
 * Selectively recolors Verde Amalfi paint pixels in-place inside an ImageData buffer.
 * Returns true if any pixel transformation was applied.
 */
export function applyPaintRecolorToImageData(
  data: Uint8ClampedArray,
  finishId: string
): boolean {
  const profile = PAINT_RECOLOR_PROFILES[finishId];
  if (!profile) return false;

  const {
    targetHue,
    satScale,
    satMin = 0,
    satMax,
    lightScale,
    preserveHighlights = 0.75,
  } = profile;

  const len = data.length;
  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Fast reject: Verde Amalfi teal always carries noticeable green/cyan over red
    if (g < r + 5 && b < r + 14) continue;

    const [h, s, l] = rgbToHsl(r, g, b);
    const weight = computePaintWeight(h, s, l);
    if (weight <= 0.004) continue;

    const targetS = Math.min(satMax, Math.max(satMin, s * satScale));
    // Blend lightScale toward 1.0 on bright reflections so metallic clearcoat highlights stay crisp
    const highlightGuard = smoothstep(0.46, 0.88, l) * preserveHighlights;
    const effLightScale = lightScale + (1 - lightScale) * highlightGuard;
    const targetL = Math.min(0.98, Math.max(0.02, l * effLightScale));

    const [nr, ng, nb] = hslToRgb(targetHue, targetS, targetL);
    data[i] = Math.round(r + (nr - r) * weight);
    data[i + 1] = Math.round(g + (ng - g) * weight);
    data[i + 2] = Math.round(b + (nb - b) * weight);
  }

  return true;
}
