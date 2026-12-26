import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  computeFrameIndex,
  computeImmerseScale,
  findNearestLoadedFrame,
  formatFrameUrl,
  validateAllocationForm,
} from "./heroScrubMath";

test("clamp bounds values cleanly and guards NaN", () => {
  assert.equal(clamp(0.5, 0, 1), 0.5);
  assert.equal(clamp(-2, 0, 1), 0);
  assert.equal(clamp(4, 0, 1), 1);
  assert.equal(clamp(Number.NaN, 0.2, 0.8), 0.2);
});

test("computeFrameIndex maps scroll progress accurately across 300 frames", () => {
  assert.equal(computeFrameIndex(0, 300), 0);
  assert.equal(computeFrameIndex(0.15, 300), 0);
  assert.equal(computeFrameIndex(0.465, 300), 150);
  assert.equal(computeFrameIndex(0.78, 300), 299);
  assert.equal(computeFrameIndex(1, 300), 299);
  assert.equal(computeFrameIndex(0.5, 0), 0);
});

test("computeImmerseScale covers viewport with overfill margin", () => {
  const desktopScale = computeImmerseScale(1440, 900, 16 / 9, 1.04);
  assert.ok(desktopScale > 1.25 && desktopScale < 1.7);

  const mobileScale = computeImmerseScale(390, 844, 16 / 9, 1.04);
  assert.ok(mobileScale > 2.5);

  assert.equal(computeImmerseScale(0, 900, 16 / 9), 1.5);
});

test("findNearestLoadedFrame chooses closest available frame", () => {
  assert.equal(findNearestLoadedFrame(3, [false, true, false, false, true]), 4);
  assert.equal(findNearestLoadedFrame(2, [true, true, false, false, true]), 1);
  assert.equal(findNearestLoadedFrame(0, [false, false, false]), -1);
  assert.equal(findNearestLoadedFrame(1, []), -1);
});

test("formatFrameUrl zero-pads 1-based frame index and trims trailing slash", () => {
  assert.equal(
    formatFrameUrl(
      "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main/",
      0
    ),
    "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main/0001.webp"
  );
  assert.equal(
    formatFrameUrl(
      "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main",
      299
    ),
    "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main/0300.webp"
  );
});

test("validateAllocationForm enforces required fields and email format", () => {
  const emptyResult = validateAllocationForm({
    fullName: "",
    email: "not-an-email",
    showroom: "",
    finishId: "",
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.fullName);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.showroom);
  assert.ok(emptyResult.errors.finishId);

  const validResult = validateAllocationForm({
    fullName: "Marco Bellini",
    email: "marco.bellini@example.com",
    showroom: "Milan — Via Solferino",
    finishId: "verde-amalfi",
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});
