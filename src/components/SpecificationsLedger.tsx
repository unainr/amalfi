import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import {
  SPEC_CATEGORIES,
  type SpecCategoryId,
} from "@/src/data/amalfi";

type SpecificationsLedgerProps = {
  activeTab: SpecCategoryId;
  onSelectTab: (tab: SpecCategoryId) => void;
  accentHex: string;
  sectionRef?: RefObject<HTMLElement | null>;
};

type SpotlightFigure = {
  label: string;
  value: string;
  detail: string;
};

const SPOTLIGHT_FIGURES: Record<SpecCategoryId, [SpotlightFigure, SpotlightFigure]> = {
  powertrain: [
    { label: "Maximum Power", value: "640 cv", detail: "471 kW · at 7,500 rpm" },
    { label: "Peak Torque", value: "760 Nm", detail: "Between 3,000 and 5,750 rpm" },
  ],
  aerodynamics: [
    { label: "Peak Downforce", value: "+110 kg", detail: "At 250 km/h · High Downforce" },
    { label: "Drag Efficiency", value: "0.29 Cd", detail: "Closed active grille shutters" },
  ],
  chassis: [
    { label: "Dry Weight", value: "1,470 kg", detail: "49% F / 51% R balance" },
    { label: "100–0 km/h Stop", value: "30.8 m", detail: "Carbon-ceramic · ABS Evo" },
  ],
};

export function SpecificationsLedger({
  activeTab,
  onSelectTab,
  accentHex,
}: SpecificationsLedgerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const activeCategory =
    SPEC_CATEGORIES.find((cat) => cat.id === activeTab) ?? SPEC_CATEGORIES[0];
  const activeIndex = SPEC_CATEGORIES.findIndex(
    (cat) => cat.id === activeCategory.id
  );
  const spotlights = SPOTLIGHT_FIGURES[activeCategory.id];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches || !panelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-spec-animate]",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: "power2.out",
        }
      );
    }, panelRef);
    return () => ctx.revert();
  }, [activeTab]);

  return (
    <section
      id="specifications"
      className="border-t border-black/10 bg-[#ecece8] px-6 py-24 text-[#141413] transition-colors duration-300 dark:border-white/10 dark:bg-[#0c0c0c] dark:text-[#f5f5f5] lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Editorial Chapter Rail */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-16">
              <p className="font-tech-mono text-xs text-[#141413]/58 dark:text-[#f5f5f5]/58">
                Dossier · 0{activeIndex + 1} / 0{SPEC_CATEGORIES.length}
              </p>

              <h2
                className="font-editorial-serif mt-3 text-[#141413] dark:text-[#f5f5f5]"
                style={{
                  fontSize: "clamp(2.5rem, 4.4vw, 3.75rem)",
                  lineHeight: 1.02,
                  textWrap: "balance",
                }}
              >
                Technical Ledger
              </h2>

              <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#141413]/68 dark:text-[#f5f5f5]/68">
                Measured factory figures for powertrain calibration, underbody
                aerodynamics, and aluminum spaceframe dynamics.
              </p>

              {/* Vertical numbered index replacing horizontal pill tabs */}
              <div
                role="tablist"
                aria-label="Specification categories"
                aria-orientation="vertical"
                className="mt-10 flex flex-col divide-y divide-black/12 border-y border-black/12 dark:divide-white/12 dark:border-white/12"
              >
                {SPEC_CATEGORIES.map((category, idx) => {
                  const isActive = category.id === activeTab;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectTab(category.id)}
                      className={`group flex items-center justify-between gap-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]/40 dark:focus-visible:ring-white/50 cursor-pointer ${
                        isActive
                          ? "text-[#141413] dark:text-[#f5f5f5]"
                          : "text-[#141413]/55 hover:text-[#141413] dark:text-[#f5f5f5]/55 dark:hover:text-[#f5f5f5]"
                      }`}
                    >
                      <span className="flex items-baseline gap-4">
                        <span
                          className="font-tech-mono text-xs transition-colors"
                          style={isActive ? { color: accentHex } : undefined}
                        >
                          0{idx + 1}
                        </span>
                        <span className="text-base font-medium tracking-tight whitespace-nowrap">
                          {category.label}
                        </span>
                      </span>

                      <span className="flex items-center gap-3 shrink-0">
                        <span className="font-tech-mono text-[11px] text-[#141413]/48 dark:text-[#f5f5f5]/48">
                          {category.items.length}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-px transition-all duration-300 ${
                            isActive
                              ? "w-7"
                              : "w-3 bg-black/20 group-hover:w-5 dark:bg-white/20"
                          }`}
                          style={
                            isActive
                              ? { backgroundColor: accentHex }
                              : undefined
                          }
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Open Print-Dossier Ledger Sheet */}
          <div
            ref={panelRef}
            role="tabpanel"
            aria-label={activeCategory.label}
            className="lg:col-span-8"
          >
            {/* Twin Oversized Spotlight Readout */}
            <div
              data-spec-animate
              className="grid grid-cols-1 gap-8 border-b border-black/15 pb-10 dark:border-white/15 sm:grid-cols-2"
            >
              {spotlights.map((metric) => (
                <div key={metric.label} className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#141413]/58 dark:text-[#f5f5f5]/58">
                    {metric.label}
                  </span>
                  <span
                    className="font-tech-mono tracking-tight text-[#141413] dark:text-[#f5f5f5]"
                    style={{
                      fontSize: "clamp(1.9rem, 3.2vw, 2.75rem)",
                      lineHeight: 1.05,
                    }}
                  >
                    {metric.value}
                  </span>
                  <span className="text-xs text-[#141413]/58 dark:text-[#f5f5f5]/58">
                    {metric.detail}
                  </span>
                </div>
              ))}
            </div>

            <p
              data-spec-animate
              className="mt-8 max-w-[62ch] text-[15px] leading-relaxed text-[#141413]/75 dark:text-[#f5f5f5]/72"
            >
              {activeCategory.summary}
            </p>

            {/* Full-width numbered single-column ledger */}
            <dl className="mt-8 divide-y divide-black/10 border-t border-b border-black/10 dark:divide-white/10 dark:border-white/10">
              {activeCategory.items.map((item, idx) => (
                <div
                  key={item.label}
                  data-spec-animate
                  className="group grid grid-cols-1 gap-2 py-5 transition-colors hover:bg-black/[0.025] sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-3 dark:hover:bg-white/[0.03]"
                >
                  <div className="flex items-baseline gap-4 sm:col-span-7">
                    <span className="font-tech-mono text-xs text-[#141413]/42 dark:text-[#f5f5f5]/42">
                      0{idx + 1}
                    </span>
                    <div>
                      <dt className="text-sm font-medium text-[#141413] dark:text-[#f5f5f5]">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-xs text-[#141413]/58 dark:text-[#f5f5f5]/55">
                        {item.detail}
                      </dd>
                    </div>
                  </div>
                  <dd className="pl-8 font-tech-mono text-base font-medium tracking-tight text-[#141413] sm:col-span-5 sm:pl-0 sm:text-right dark:text-[#f5f5f5]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
