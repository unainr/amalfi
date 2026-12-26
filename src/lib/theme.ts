export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "amalfi-theme";

export function normalizeTheme(value: string | null | undefined): ThemeMode {
  return value === "light" ? "light" : "dark";
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === "dark" ? "light" : "dark";
}

export function readStoredTheme(
  storage?: Pick<Storage, "getItem"> | null
): ThemeMode {
  try {
    if (!storage) return "dark";
    return normalizeTheme(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "dark";
  }
}

export function persistTheme(
  theme: ThemeMode,
  storage?: Pick<Storage, "setItem"> | null
): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
