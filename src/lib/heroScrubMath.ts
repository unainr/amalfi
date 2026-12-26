export const IMMERSE_OVERFILL = 1.04;
export const SCRUB_START_PROGRESS = 0.15;
export const SCRUB_SPAN_PROGRESS = 0.63;

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeFrameIndex(
  progress: number,
  frameCount: number,
  start: number = SCRUB_START_PROGRESS,
  span: number = SCRUB_SPAN_PROGRESS
): number {
  if (frameCount <= 0) return 0;
  if (span <= 0) return 0;
  const mapped = clamp((progress - start) / span, 0, 1);
  return Math.min(frameCount - 1, Math.floor(mapped * frameCount));
}

export function computeImmerseScale(
  vw: number,
  vh: number,
  aspect: number,
  overfill: number = IMMERSE_OVERFILL
): number {
  if (vw <= 0 || vh <= 0 || aspect <= 0) return 1.5;
  const baseW = Math.min(vw * 0.96, vh * 0.72 * aspect);
  const baseH = Math.min(vh * 0.72, (vw * 0.96) / aspect);
  if (baseW <= 0 || baseH <= 0) return 1.5;
  return Math.max(vw / baseW, vh / baseH) * overfill;
}

export function findNearestLoadedFrame(
  targetIndex: number,
  loadedFlags: boolean[]
): number {
  const len = loadedFlags.length;
  if (len === 0) return -1;
  const safeIdx = clamp(Math.floor(targetIndex), 0, len - 1);
  if (loadedFlags[safeIdx]) return safeIdx;
  for (let d = 1; d < len; d++) {
    if (safeIdx - d >= 0 && loadedFlags[safeIdx - d]) return safeIdx - d;
    if (safeIdx + d < len && loadedFlags[safeIdx + d]) return safeIdx + d;
  }
  return -1;
}

export function formatFrameUrl(
  baseUrl: string,
  index: number,
  padLength: number = 4,
  extension: string = "webp"
): string {
  const trimmed = baseUrl.replace(/\/+$/, "");
  const frameNumber = String(Math.max(0, Math.floor(index)) + 1).padStart(
    padLength,
    "0"
  );
  return `${trimmed}/${frameNumber}.${extension}`;
}

export type AllocationFormInput = {
  fullName: string;
  email: string;
  showroom: string;
  finishId: string;
};

export type AllocationValidationErrors = Partial<
  Record<keyof AllocationFormInput, string>
>;

export type ValidationResult = {
  valid: boolean;
  errors: AllocationValidationErrors;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateAllocationForm(
  input: AllocationFormInput
): ValidationResult {
  const errors: AllocationValidationErrors = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = "Enter your full name (at least 2 characters).";
  }

  if (!input.email || !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!input.showroom || input.showroom.trim().length === 0) {
    errors.showroom = "Select a preferred showroom.";
  }

  if (!input.finishId || input.finishId.trim().length === 0) {
    errors.finishId = "Select an exterior finish.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
