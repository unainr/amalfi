import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_STORAGE_KEY,
  getNextTheme,
  normalizeTheme,
  persistTheme,
  readStoredTheme,
} from "./theme";

test("normalizeTheme defaults unknown or missing values to dark", () => {
  assert.equal(normalizeTheme("light"), "light");
  assert.equal(normalizeTheme("dark"), "dark");
  assert.equal(normalizeTheme(null), "dark");
  assert.equal(normalizeTheme(undefined), "dark");
  assert.equal(normalizeTheme("sepia"), "dark");
});

test("getNextTheme flips cleanly between dark and light", () => {
  assert.equal(getNextTheme("dark"), "light");
  assert.equal(getNextTheme("light"), "dark");
});

test("readStoredTheme and persistTheme round-trip via storage adapter", () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };

  assert.equal(readStoredTheme(mockStorage), "dark");
  persistTheme("light", mockStorage);
  assert.equal(map.get(THEME_STORAGE_KEY), "light");
  assert.equal(readStoredTheme(mockStorage), "light");
});

test("storage helpers fail safely when storage throws", () => {
  const broken = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };

  assert.equal(readStoredTheme(broken), "dark");
  assert.doesNotThrow(() => persistTheme("light", broken));
});
