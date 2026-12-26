import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import type { ThemeMode } from "@/src/lib/theme";

type TopNavProps = {
  accentHex: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onRequestAllocation: () => void;
};

const NAV_LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#engineering", label: "Engineering" },
  { href: "#gallery", label: "Finishes" },
  { href: "#specifications", label: "Specifications" },
] as const;

export function TopNav({
  accentHex,
  theme,
  onToggleTheme,
  onRequestAllocation,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLightMode = theme === "light";
  const nextThemeLabel = isLightMode
    ? "Switch to dark mode"
    : "Switch to light mode";

  const textPrimary = mobileOpen
    ? "text-[#141413] dark:text-[#f5f5f5]"
    : "text-[#f5f5f5]";
  const textMuted = mobileOpen
    ? "text-[#141413]/72 hover:text-[#141413] dark:text-[#f5f5f5]/75 dark:hover:text-[#f5f5f5]"
    : "text-[#f5f5f5]/78 hover:text-[#f5f5f5]";
  const iconButtonClass = mobileOpen
    ? "border-black/15 text-[#141413] hover:bg-black/5 dark:border-white/15 dark:text-[#f5f5f5] dark:hover:bg-white/10 focus-visible:ring-[#141413]/50 dark:focus-visible:ring-white/70"
    : "border-white/25 text-[#f5f5f5] hover:bg-white/10 focus-visible:ring-white/75";

  return (
    <header
      className={`absolute inset-x-0 top-0 z-50 transition-colors duration-300 ${
        mobileOpen
          ? "border-b border-black/10 bg-[#f6f6f4]/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0a0a0a]/95"
          : "border-b border-white/0 bg-gradient-to-b from-black/60 via-black/25 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-12">
        {/* Zone 1: Single wordmark */}
        <a
          href="#top"
          className={`font-display-hero text-base font-normal tracking-tight whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 ${textPrimary} ${
            mobileOpen
              ? "focus-visible:ring-[#141413]/50 dark:focus-visible:ring-white/60"
              : "focus-visible:ring-white/60"
          }`}
        >
          Amalfi
        </a>

        {/* Zone 2: 4 single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 ${textMuted} ${
                mobileOpen
                  ? "focus-visible:ring-[#141413]/50 dark:focus-visible:ring-white/60"
                  : "focus-visible:ring-white/60"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme switcher + primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
            data-testid="theme-toggle"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${iconButtonClass}`}
          >
            {isLightMode ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onRequestAllocation}
            style={{ backgroundColor: accentHex }}
            className="hidden sm:inline-flex items-center justify-center rounded-md px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer"
          >
            Request Allocation
          </button>

          <button
            type="button"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-md border md:hidden focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${iconButtonClass}`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-black/10 bg-[#f6f6f4] px-6 py-4 dark:border-white/10 dark:bg-[#0a0a0a] md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-sm font-medium text-[#141413]/85 hover:text-[#141413] dark:text-[#f5f5f5]/85 dark:hover:text-[#f5f5f5]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestAllocation();
              }}
              style={{ backgroundColor: accentHex }}
              className="mt-2 inline-flex w-full items-center justify-center rounded-md px-4 py-3 text-sm font-semibold text-white cursor-pointer"
            >
              Request Allocation
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
