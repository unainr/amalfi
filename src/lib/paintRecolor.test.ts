import test from "node:test";
import assert from "node:assert/strict";
import {
  applyPaintRecolorToImageData,
  computePaintWeight,
  hslToRgb,
  rgbToHsl,
} from "./paintRecolor";

test("rgbToHsl and hslToRgb round-trip accurately", () => {
  const [h, s, l] = rgbToHsl(40, 155, 138);
  assert.ok(h > 165 && h < 178, `expected teal hue, got ${h}`);
  assert.ok(s > 0.5 && s < 0.7);
  const [r, g, b] = hslToRgb(h, s, l);
  assert.ok(Math.abs(r - 40) <= 1);
  assert.ok(Math.abs(g - 155) <= 1);
  assert.ok(Math.abs(b - 138) <= 1);
});

test("computePaintWeight isolates teal paint while rejecting gray concrete, yellow shield, and blue sky", () => {
  // Verde Amalfi metallic paint
  const paint = computePaintWeight(171, 0.62, 0.38);
  assert.ok(paint > 0.9, `expected high weight on teal paint, got ${paint}`);

  // Neutral gray concrete
  assert.equal(computePaintWeight(170, 0.08, 0.55), 0);

  // Yellow Scuderia badge
  assert.equal(computePaintWeight(52, 0.92, 0.52), 0);

  // Cool blue ocean/sky
  assert.equal(computePaintWeight(212, 0.32, 0.45), 0);
});

test("applyPaintRecolorToImageData leaves native verde-amalfi untouched", () => {
  const data = new Uint8ClampedArray([30, 148, 130, 255]);
  const changed = applyPaintRecolorToImageData(data, "verde-amalfi");
  assert.equal(changed, false);
  assert.deepEqual(Array.from(data), [30, 148, 130, 255]);
});

test("applyPaintRecolorToImageData shifts teal to crimson without altering neutral gray or yellow pixels", () => {
  // Pixel 0: Verde Amalfi teal paint
  // Pixel 1: Neutral gray concrete
  // Pixel 2: Yellow badge
  const data = new Uint8ClampedArray([
    26, 145, 128, 255,
    132, 134, 136, 255,
    240, 200, 30, 255,
  ]);
  const changed = applyPaintRecolorToImageData(data, "rosso-corsa");
  assert.equal(changed, true);

  // Paint pixel should now be strongly red-dominant
  assert.ok(data[0] > data[1] + 50, `expected crimson red > green, got ${Array.from(data.slice(0, 4))}`);
  assert.ok(data[0] > data[2] + 50, `expected crimson red > blue, got ${Array.from(data.slice(0, 4))}`);

  // Concrete pixel untouched
  assert.deepEqual(Array.from(data.slice(4, 8)), [132, 134, 136, 255]);

  // Yellow badge untouched
  assert.deepEqual(Array.from(data.slice(8, 12)), [240, 200, 30, 255]);
});

test("applyPaintRecolorToImageData shifts teal to deep blue and darkens for obsidian finish", () => {
  const blueData = new Uint8ClampedArray([26, 145, 128, 255]);
  applyPaintRecolorToImageData(blueData, "blu-corsa");
  assert.ok(blueData[2] > blueData[0] + 40);

  const blackData = new Uint8ClampedArray([26, 145, 128, 255]);
  applyPaintRecolorToImageData(blackData, "nero-daytona");
  const blackLum = (blackData[0] + blackData[1] + blackData[2]) / 3;
  assert.ok(blackLum < 70, `expected darkened obsidian luminance, got ${blackLum}`);
});
