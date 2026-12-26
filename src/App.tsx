import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, ArrowUpRight, Check, Moon, Sun } from "lucide-react";
import { HeroScrub } from "@/components/ui/hero-scrub";
import { TopNav } from "@/src/components/TopNav";
import { RecoloredImage } from "@/src/components/RecoloredImage";
import { SpecificationsLedger } from "@/src/components/SpecificationsLedger";
import { PrivateInvitationSection } from "@/src/components/PrivateInvitationSection";
import {
  EXTERIOR_FINISHES,
  GENERATED_ASSETS,
  HEADLINE_METRICS,
  HERO_FRAME_BASE_URL,
  HERO_FRAME_COUNT,
  SHOWROOM_LOCATIONS,
  type ExteriorFinish,
  type SpecCategoryId,
} from "@/src/data/amalfi";
import { formatFrameUrl } from "@/src/lib/heroScrubMath";
import {
  getNextTheme,
  persistTheme,
  readStoredTheme,
  type ThemeMode,
} from "@/src/lib/theme";

gsap.registerPlugin(ScrollTrigger);

function MediaFrame({
  src,
  alt,
  caption,
  aspectClass,
  objectPositionClass = "object-center",
}: {
  src: string;
  alt: string;
  caption: string;
  aspectClass: string;
  objectPositionClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure
      data-reveal
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-black/10 bg-white transition-colors duration-300 dark:border-white/10 dark:bg-[#161616]"
    >
      <div
        className={`relative w-full overflow-hidden bg-[#e5e5e0] dark:bg-[#121212] ${aspectClass}`}
      >
        {!failed ? (
          <img
            data-parallax-img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`h-[116%] w-full -translate-y-[8%] object-cover will-change-transform transition-transform duration-700 ease-out group-hover:scale-[1.03] ${objectPositionClass}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e2e2dd] to-[#cfcfc9] px-6 text-center text-sm text-[#141413]/70 dark:from-[#1f2423] dark:to-[#0e1010] dark:text-[#f5f5f5]/60">
            {alt}
          </div>
        )}
      </div>
      <figcaption className="mt-auto border-t border-black/8 px-5 py-3.5 text-xs text-[#141413]/70 dark:border-white/8 dark:text-[#f5f5f5]/68">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function App() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "dark";
    return readStoredTheme(window.localStorage);
  });
  const [selectedFinish, setSelectedFinish] = useState<ExteriorFinish>(
    EXTERIOR_FINISHES[0]
  );
  const [activeSpecTab, setActiveSpecTab] =
    useState<SpecCategoryId>("powertrain");
  const [selectedShowroom, setSelectedShowroom] = useState<string>(
    SHOWROOM_LOCATIONS[0]
  );

  // Keep <html class="dark">, color-scheme, data-theme, and localStorage in sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.style.colorScheme = theme;
    root.dataset.theme = theme;
    persistTheme(theme, window.localStorage);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => getNextTheme(prev));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Cohesive GSAP ScrollTrigger reveals & parallax depth across all below-hero sections
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const root = pageRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Hairline horizontal rule draw triggers
      gsap.utils.toArray<HTMLElement>("[data-draw-rule]").forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: rule,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      // Staggered quiet editorial reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      // Staggered performance metrics row
      const metricItems = gsap.utils.toArray<HTMLElement>("[data-metric-item]");
      if (metricItems.length > 0) {
        gsap.fromTo(
          metricItems,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: metricItems[0],
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // Smooth scroll-linked parallax inside every showcase photograph frame
      gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((img) => {
        const container = img.parentElement;
        if (!container) return;
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
            },
          }
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const isLight = theme === "light";

  return (
    <div
      id="top"
      ref={pageRef}
      className="min-h-screen bg-[#f6f6f4] text-[#141413] transition-colors duration-300 dark:bg-[#0a0a0a] dark:text-[#f5f5f5]"
    >
      <TopNav
        accentHex={selectedFinish.hex}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onRequestAllocation={() => scrollToSection("inquire")}
      />

      <main>
        {/* Full-Width Multi-Act Scroll-Scrubbed Hero */}
        <HeroScrub
          frameCount={HERO_FRAME_COUNT}
          frameUrl={(i) => formatFrameUrl(HERO_FRAME_BASE_URL, i)}
          titleTop="Ferrari"
          titleBottom="Amalfi"
          eyebrow="Maranello · Twin-Turbo V8"
          tagline="Pure proportions sculpted by airflow rather than wings."
          accentHex={selectedFinish.hex}
          paintFinishId={selectedFinish.id}
          finishes={EXTERIOR_FINISHES}
          onSelectFinish={(finish) => {
            const found = EXTERIOR_FINISHES.find(
              (item) => item.id === finish.id
            );
            if (found) setSelectedFinish(found);
          }}
          fallbackImageUrl={GENERATED_ASSETS.heroPoster}
          fallbackImageAlt="Ferrari Amalfi grand tourer inside an architectural dark concrete studio"
          onExplore={() => scrollToSection("engineering")}
        />

        {/* Editorial Overview & Key Performance Strip */}
        <section
          id="overview"
          className="border-t border-black/10 bg-[#f6f6f4] px-6 py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#0a0a0a] lg:px-10 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div data-reveal className="lg:col-span-8">
                <p className="text-xs font-medium text-[#141413]/60 dark:text-[#f5f5f5]/60">
                  Maranello · Grand Touring Coupe
                </p>
                <h2
                  className="mt-4 font-semibold tracking-tight text-[#141413] dark:text-[#f5f5f5]"
                  style={{
                    fontSize: "clamp(2rem, 3.8vw, 3.25rem)",
                    lineHeight: 1.08,
                    textWrap: "balance",
                  }}
                >
                  Pure V8 proportions shaped by airflow rather than wings.
                </h2>
              </div>
              <div data-reveal className="lg:col-span-4">
                <p className="text-[15px] leading-relaxed text-[#141413]/72 dark:text-[#f5f5f5]/72">
                  The Amalfi pairs a front-mid twin-turbo V8 with an active
                  three-stage rear diffuser, delivering quiet composure along
                  coastal roads and instantaneous balance under load.
                </p>
              </div>
            </div>

            {/* Full-width 4-column performance strip with animated hairline draw */}
            <div className="mt-16">
              <div
                data-draw-rule
                className="h-px w-full bg-black/15 dark:bg-white/15"
              />
              <dl className="grid grid-cols-2 lg:grid-cols-4">
                {HEADLINE_METRICS.map((metric, idx) => (
                  <div
                    key={metric.label}
                    data-metric-item
                    className={`flex flex-col gap-1.5 py-7 ${
                      idx % 2 === 1 ? "pl-6 sm:pl-8" : "pr-6"
                    } ${
                      idx > 1
                        ? "border-t border-black/10 dark:border-white/10 lg:border-t-0"
                        : ""
                    } ${
                      idx > 0
                        ? "lg:border-l lg:border-black/10 lg:pl-8 lg:dark:border-white/10"
                        : ""
                    }`}
                  >
                    <dt className="text-xs text-[#141413]/58 dark:text-[#f5f5f5]/58">
                      {metric.label}
                    </dt>
                    <dd className="font-tech-mono text-2xl font-medium tracking-tight text-[#141413] sm:text-3xl dark:text-[#f5f5f5]">
                      {metric.value}
                    </dd>
                    <dd className="text-xs text-[#141413]/55 dark:text-[#f5f5f5]/55">
                      {metric.note}
                    </dd>
                  </div>
                ))}
              </dl>
              <div
                data-draw-rule
                className="h-px w-full bg-black/15 dark:bg-white/15"
              />
            </div>
          </div>
        </section>

        {/* Asymmetric Engineering & Craft Showcase (unique mechanical & studio imagery) */}
        <section
          id="engineering"
          className="border-t border-black/10 bg-[#ecece8] px-6 py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#0d0d0d] lg:px-10 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div
              data-reveal
              className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#141413]/60 dark:text-[#f5f5f5]/60">
                  Powertrain & Dynamics
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141413] dark:text-[#f5f5f5]">
                  Engineered beneath the surface
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-[#141413]/70 dark:text-[#f5f5f5]/68">
                Carbon-fiber intake plenums, cross-drilled carbon-ceramic discs,
                and an active rear diffuser work as one balanced system.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-7">
                <MediaFrame
                  src={GENERATED_ASSETS.v8Engine}
                  alt="Exposed twin-turbo 90-degree V8 engine bay with carbon-fiber plenums and crimson valve covers"
                  caption="01. Twin-turbo 3.9L V8 featuring carbon-fiber intake plenums, crimson valve covers, and titanium shielding."
                  aspectClass="aspect-[16/9] lg:flex-1 lg:aspect-auto"
                />
              </div>

              <div className="flex flex-col gap-6 lg:col-span-5">
                <MediaFrame
                  src={GENERATED_ASSETS.wheelCaliper}
                  alt="Forged satin dark five-spoke wheel with cross-drilled carbon-ceramic brake rotor and bronze caliper"
                  caption="02. Forged five-spoke wheels framing 390 mm carbon-ceramic discs and anodized bronze calipers."
                  aspectClass="aspect-[4/3]"
                />
                <MediaFrame
                  src={GENERATED_ASSETS.rearDiffuser}
                  alt="Rear three-quarter view showing horizontal LED taillight blade and dual-channel carbon diffuser"
                  caption="03. Horizontal taillight blades frame the dual-channel carbon diffuser and titanium exhaust exits."
                  aspectClass="aspect-[4/3]"
                />
              </div>
            </div>

            {/* Distinct second editorial row: Profile & Interior Craft (no duplicate images) */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-6">
                <MediaFrame
                  src={GENERATED_ASSETS.profileDetail}
                  alt="Side profile macro highlighting sculpted fender air duct and forged bronze wheel"
                  caption="04. Side profile air curtain routing cool pressure directly along the door crease."
                  aspectClass="aspect-[16/10]"
                  objectPositionClass="object-[22%_center]"
                />
              </div>
              <div className="lg:col-span-6">
                <MediaFrame
                  src={GENERATED_ASSETS.interiorCockpit}
                  alt="Italian grand tourer interior cockpit trimmed in hand-stitched saddle leather and charcoal Alcantara"
                  caption="05. Driver-centric cabin finished in full-grain saddle leather, Alcantara, and carbon fiber."
                  aspectClass="aspect-[16/10]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Atelier Palette: Dedicated Architectural Gallery Photo (distinct from Hero!) */}
        <section
          id="gallery"
          className="border-t border-black/10 bg-[#f6f6f4] px-6 py-20 transition-colors duration-300 dark:border-white/10 dark:bg-[#0a0a0a] lg:px-10 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
              <div
                data-reveal
                className="flex flex-col justify-between gap-8 lg:col-span-5"
              >
                <div>
                  <p className="text-xs font-medium text-[#141413]/60 dark:text-[#f5f5f5]/60">
                    Atelier Palette
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141413] dark:text-[#f5f5f5]">
                    Select a studio finish
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#141413]/72 dark:text-[#f5f5f5]/72">
                    Choosing a lacquer selectively recolors both this gallery
                    coupe and the full-width scroll-scrubbed hero stage above.
                  </p>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Exterior paint finishes"
                  className="flex flex-col divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10"
                >
                  {EXTERIOR_FINISHES.map((finish) => {
                    const isActive = finish.id === selectedFinish.id;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => setSelectedFinish(finish)}
                        className={`flex items-center justify-between gap-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]/50 dark:focus-visible:ring-white/60 cursor-pointer ${
                          isActive
                            ? "text-[#141413] dark:text-[#f5f5f5]"
                            : "text-[#141413]/62 hover:text-[#141413] dark:text-[#f5f5f5]/65 dark:hover:text-[#f5f5f5]"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span
                            className={`h-8 w-8 shrink-0 rounded-full ring-1 transition-transform ${
                              isActive
                                ? "scale-105 ring-[#141413]/75 dark:ring-white/80"
                                : "ring-black/15 dark:ring-white/20"
                            }`}
                            style={{ backgroundColor: finish.hex }}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="text-sm font-medium">
                              {finish.name}
                            </div>
                            <div className="text-xs text-[#141413]/55 dark:text-[#f5f5f5]/52">
                              {finish.finishType} ·{" "}
                              <span className="font-tech-mono">
                                {finish.code}
                              </span>
                            </div>
                          </div>
                        </div>
                        {isActive && (
                          <Check
                            className="h-4 w-4 shrink-0 text-[#141413] dark:text-[#f5f5f5]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => scrollToSection("top")}
                    className="inline-flex items-center gap-2 border-b border-black/35 pb-1 text-sm font-medium text-[#141413] transition-colors hover:border-[#141413] dark:border-white/35 dark:text-[#f5f5f5] dark:hover:border-white cursor-pointer"
                  >
                    <span>Preview {selectedFinish.name} in hero</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div data-reveal className="lg:col-span-7">
                <div
                  className="relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden rounded-lg border border-black/10 p-6 transition-colors duration-700 sm:p-8 dark:border-white/12"
                  style={{
                    background: isLight
                      ? `radial-gradient(ellipse at 50% 25%, ${selectedFinish.hex}24 0%, ${selectedFinish.surfaceTint}10 55%, #eae9e4 100%)`
                      : `radial-gradient(ellipse at 50% 25%, ${selectedFinish.hex}4d 0%, ${selectedFinish.surfaceTint}30 55%, #111111 100%)`,
                  }}
                >
                  <div className="relative z-10 aspect-[16/9] w-full overflow-hidden rounded-md border border-black/12 bg-black/5 dark:border-white/12 dark:bg-black/50">
                    <div
                      data-parallax-img
                      className="h-[116%] w-full -translate-y-[8%] will-change-transform"
                    >
                      <RecoloredImage
                        src={GENERATED_ASSETS.atelierStudioCoupe}
                        alt={`${selectedFinish.name} elevated gallery preview of the coupe inside a minimalist concrete pavilion`}
                        finishId={selectedFinish.id}
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <p className="text-base font-medium text-[#141413] dark:text-[#f5f5f5]">
                      {selectedFinish.name}
                    </p>
                    <p className="font-tech-mono text-xs text-[#141413]/62 dark:text-[#f5f5f5]/60">
                      {selectedFinish.hex.toUpperCase()}
                    </p>
                  </div>
                  <p className="mt-2 max-w-[58ch] text-sm text-[#141413]/72 dark:text-[#f5f5f5]/72">
                    {selectedFinish.notes}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Redesigned Section 5: Architectural Technical Ledger */}
        <SpecificationsLedger
          activeTab={activeSpecTab}
          onSelectTab={setActiveSpecTab}
          accentHex={selectedFinish.hex}
        />

        {/* Redesigned Section 6: Full-Bleed Split Atelier Invitation */}
        <PrivateInvitationSection
          selectedFinish={selectedFinish}
          onSelectFinish={setSelectedFinish}
          showroom={selectedShowroom}
          onSelectShowroom={setSelectedShowroom}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-black/10 bg-[#f6f6f4] px-6 py-10 transition-colors duration-300 dark:border-white/10 dark:bg-[#0a0a0a] lg:px-10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#141413]/58 dark:text-[#f5f5f5]/58">
            <span className="font-display-hero text-sm text-[#141413] dark:text-[#f5f5f5]">
              Amalfi
            </span>
            <span aria-hidden="true">·</span>
            <span>Interactive Hero Scrub Showcase</span>
            <span aria-hidden="true">·</span>
            <span>2026 Edition</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={handleToggleTheme}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#141413]/72 transition-colors hover:text-[#141413] dark:text-[#f5f5f5]/72 dark:hover:text-[#f5f5f5] cursor-pointer"
            >
              {isLight ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isLight ? "Dark mode" : "Light mode"}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("top")}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#141413]/72 transition-colors hover:text-[#141413] dark:text-[#f5f5f5]/72 dark:hover:text-[#f5f5f5] cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
