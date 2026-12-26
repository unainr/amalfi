"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  computeFrameIndex,
  findNearestLoadedFrame,
} from "@/src/lib/heroScrubMath";
import { applyPaintRecolorToImageData } from "@/src/lib/paintRecolor";
import { RecoloredImage } from "@/src/components/RecoloredImage";

gsap.registerPlugin(ScrollTrigger);

const PIN_VH_MULTIPLE = 3.2;
const ENTRY_DELAY = 0.2;
const MAX_RECOLOR_WIDTH = 1280;

export type HeroPaintFinish = {
  id: string;
  name: string;
  hex: string;
};

export type HeroScrubProps = {
  frameCount: number;
  frameUrl: (index: number) => string;
  titleTop: string;
  titleBottom: string;
  eyebrow?: string;
  tagline?: string;
  bgClassName?: string;
  accentHex?: string;
  paintFinishId?: string;
  finishes?: HeroPaintFinish[];
  onSelectFinish?: (finish: HeroPaintFinish) => void;
  defaultAspect?: number;
  fallbackImageUrl?: string;
  fallbackImageAlt?: string;
  onExplore?: () => void;
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

export function HeroScrub({
  frameCount,
  frameUrl,
  titleTop,
  titleBottom,
  eyebrow = "Maranello · Grand Touring V8",
  tagline = "Pure proportions sculpted by airflow rather than wings.",
  bgClassName = "bg-[#0a0a0a]",
  accentHex = "#3a9b8a",
  paintFinishId = "verde-amalfi",
  finishes,
  onSelectFinish,
  defaultAspect = 16 / 9,
  fallbackImageUrl,
  fallbackImageAlt = `${titleTop} ${titleBottom} studio view`,
  onExplore,
}: HeroScrubProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const lastDrawnRef = useRef<number>(-1);
  const paintFinishIdRef = useRef<string>(paintFinishId);
  const overlayRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const titleTopRef = useRef<HTMLSpanElement>(null);
  const titleBottomRef = useRef<HTMLSpanElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const swatchesRef = useRef<HTMLDivElement>(null);
  const chapterOneRef = useRef<HTMLDivElement>(null);
  const chapterTwoRef = useRef<HTMLDivElement>(null);
  const closingVeilRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);
  const [framesOk, setFramesOk] = useState(true);
  const [aspect, setAspect] = useState<number>(defaultAspect);
  const reduced = usePrefersReducedMotion();

  paintFinishIdRef.current = paintFinishId;

  const paintFromSourceBuffer = useCallback((finishId: string) => {
    const src = sourceCanvasRef.current;
    const dst = canvasRef.current;
    if (!src || !dst || src.width === 0 || src.height === 0) return;
    if (dst.width !== src.width || dst.height !== src.height) {
      dst.width = src.width;
      dst.height = src.height;
    }
    const dstCtx = dst.getContext("2d", { willReadFrequently: true });
    if (!dstCtx) return;

    dstCtx.drawImage(src, 0, 0);
    if (finishId && finishId !== "verde-amalfi") {
      const frame = dstCtx.getImageData(0, 0, dst.width, dst.height);
      if (applyPaintRecolorToImageData(frame.data, finishId)) {
        dstCtx.putImageData(frame, 0, 0);
      }
    }
  }, []);

  const drawRawImageToBuffer = useCallback(
    (img: HTMLImageElement, frameIdx: number) => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      const scale = Math.min(1, MAX_RECOLOR_WIDTH / img.naturalWidth);
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));

      let src = sourceCanvasRef.current;
      if (!src) {
        src = document.createElement("canvas");
        sourceCanvasRef.current = src;
      }
      if (src.width !== w || src.height !== h) {
        src.width = w;
        src.height = h;
      }
      const srcCtx = src.getContext("2d");
      if (!srcCtx) return;
      srcCtx.drawImage(img, 0, 0, w, h);

      lastDrawnRef.current = frameIdx;
      const dst = canvasRef.current;
      if (dst) {
        dst.dataset.currentFrame = String(frameIdx);
        dst.dataset.paintFinish = paintFinishIdRef.current;
      }
      paintFromSourceBuffer(paintFinishIdRef.current);
    },
    [paintFromSourceBuffer]
  );

  // Immediately recolor the currently displayed frame whenever paintFinishId changes
  useEffect(() => {
    if (!ready || !framesOk || reduced) return;
    paintFromSourceBuffer(paintFinishId);
    if (canvasRef.current) {
      canvasRef.current.dataset.paintFinish = paintFinishId;
    }
  }, [paintFinishId, ready, framesOk, reduced, paintFromSourceBuffer]);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let errored = 0;
    const images: HTMLImageElement[] = new Array(frameCount);
    imagesRef.current = images;

    const onFirstReady = (img: HTMLImageElement) => {
      if (cancelled) return;
      if (img.naturalWidth && img.naturalHeight) {
        drawRawImageToBuffer(img, 0);
        setAspect(img.naturalWidth / img.naturalHeight);
      }
      setReady(true);
    };

    const onErr = () => {
      errored++;
      if (!cancelled && errored >= 5) setFramesOk(false);
    };

    const loadOne = (i: number) => {
      const img = new window.Image();
      img.decoding = "async";
      img.crossOrigin = "anonymous";
      if (i < 4) {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority =
          "high";
      }
      img.onerror = onErr;
      if (i === 0) img.onload = () => onFirstReady(img);
      img.src = frameUrl(i);
      images[i] = img;
    };

    const INITIAL = Math.min(20, frameCount);
    for (let i = 0; i < INITIAL; i++) loadOne(i);

    const BATCH = 20;
    let cursor = INITIAL;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const loadNext = () => {
      if (cancelled) return;
      const end = Math.min(frameCount, cursor + BATCH);
      for (let i = cursor; i < end; i++) loadOne(i);
      cursor = end;
      if (cursor < frameCount) timer = setTimeout(loadNext, 80);
    };
    timer = setTimeout(loadNext, 200);

    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && !images[0]?.complete) setFramesOk(false);
    }, 4500);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      window.clearTimeout(fallbackTimer);
    };
  }, [reduced, frameCount, frameUrl, drawRawImageToBuffer]);

  // Refined entry choreography
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: ENTRY_DELAY });
      tl.from(
        stageRef.current,
        { scale: 1.05, opacity: 0.4, duration: 1.3, ease: "power3.out" },
        0
      );
      if (eyebrowRef.current) {
        tl.from(
          eyebrowRef.current,
          { opacity: 0, y: 12, duration: 0.8, ease: "power2.out" },
          0.28
        );
      }
      tl.from(
        titleTopRef.current,
        { opacity: 0, y: 26, duration: 0.9, ease: "expo.out" },
        0.34
      );
      tl.from(
        titleBottomRef.current,
        { opacity: 0, y: 26, duration: 0.9, ease: "expo.out" },
        0.44
      );
      if (taglineRef.current) {
        tl.from(
          taglineRef.current,
          { opacity: 0, y: 12, duration: 0.8, ease: "power2.out" },
          0.56
        );
      }
      if (hintRef.current) {
        tl.from(
          hintRef.current,
          { opacity: 0, y: 8, duration: 0.7, ease: "power2.out" },
          0.7
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  // Full-bleed scroll-driven frame scrubbing & subtle parallax depth
  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const drawFrame = (index: number) => {
        if (!ready || !framesOk) return;
        const loadedFlags = imagesRef.current.map(
          (img) => !!img && img.complete && img.naturalWidth > 0
        );
        const useIdx = findNearestLoadedFrame(index, loadedFlags);
        if (useIdx === -1 || lastDrawnRef.current === useIdx) return;
        const img = imagesRef.current[useIdx];
        if (!img) return;
        drawRawImageToBuffer(img, useIdx);
      };

      const master = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            section.dataset.scrubProgress = p.toFixed(3);
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p})`;
            }
            const frameIdx = computeFrameIndex(p, frameCount, 0.04, 0.9);
            drawFrame(frameIdx);
          },
        },
      });

      master.to(
        stageRef.current,
        { scale: 1.07, ease: "power1.inOut", duration: 0.55 },
        0
      );
      master.to(
        stageRef.current,
        { scale: 1.01, ease: "power2.out", duration: 0.45 },
        0.55
      );

      // Act I exit: clear opening lockup & swatches cleanly so the bodywork owns the viewport
      master.to(
        overlayRef.current,
        { opacity: 0, y: -32, ease: "power2.in", duration: 0.14 },
        0.04
      );
      if (swatchesRef.current) {
        master.to(
          swatchesRef.current,
          { opacity: 0, y: 16, ease: "power2.in", duration: 0.12 },
          0.03
        );
      }
      if (hintRef.current) {
        master.to(
          hintRef.current,
          { opacity: 0, ease: "power1.out", duration: 0.08 },
          0
        );
      }

      // Act II: understated editorial callout over the mid-scrub V8/chassis cutaway
      if (chapterOneRef.current) {
        master.fromTo(
          chapterOneRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.09 },
          0.25
        );
        master.to(
          chapterOneRef.current,
          { opacity: 0, y: -20, ease: "power2.in", duration: 0.09 },
          0.42
        );
      }

      // Act III: right-aligned aero callout during rear profile transition
      if (chapterTwoRef.current) {
        master.fromTo(
          chapterTwoRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.09 },
          0.56
        );
        master.to(
          chapterTwoRef.current,
          { opacity: 0, y: -20, ease: "power2.in", duration: 0.09 },
          0.73
        );
      }

      // Act IV: seamless cinema veil darkening smoothly into #overview below
      if (closingVeilRef.current) {
        master.fromTo(
          closingVeilRef.current,
          { opacity: 0 },
          { opacity: 0.88, ease: "power1.inOut", duration: 0.16 },
          0.84
        );
      }

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, framesOk, reduced, aspect, frameCount, drawRawImageToBuffer]);

  const tallHeight = reduced ? "100svh" : `${(PIN_VH_MULTIPLE + 1) * 100}vh`;
  const frameState = reduced
    ? "reduced"
    : ready && framesOk
    ? "ready"
    : !framesOk
    ? "fallback"
    : "loading";
  const activeFinish = finishes?.find((item) => item.id === paintFinishId);

  return (
    <section
      ref={sectionRef}
      data-testid="hero-scrub-section"
      data-frame-state={frameState}
      data-scrub-progress="0.000"
      className={`relative w-full overflow-clip text-white ${bgClassName}`}
      style={{ height: tallHeight }}
      aria-label={`${titleTop} ${titleBottom} interactive hero`}
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden"
      >
        {/* Full-bleed media stage */}
        <div
          ref={stageRef}
          className="absolute inset-0 z-0 h-full w-full will-change-transform"
        >
          {fallbackImageUrl && (
            <div
              className={`absolute inset-0 z-0 h-full w-full transition-opacity duration-700 ${
                ready && framesOk && !reduced ? "opacity-0" : "opacity-100"
              }`}
            >
              <RecoloredImage
                src={fallbackImageUrl}
                alt={fallbackImageAlt}
                finishId={paintFinishId}
                className="h-full w-full"
              />
            </div>
          )}
          {framesOk && !reduced && (
            <canvas
              ref={canvasRef}
              data-testid="hero-scrub-canvas"
              data-current-frame="0"
              data-paint-finish={paintFinishId}
              aria-hidden
              className={`absolute inset-0 z-10 h-full w-full object-cover object-center transition-opacity duration-700 ${
                ready ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </div>

        {/* Subtle accent ambient tint blended delicately into the edges */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 transition-colors duration-700"
          style={{
            background: `radial-gradient(ellipse 90% 70% at 80% 15%, ${accentHex}24 0%, transparent 60%)`,
          }}
        />

        {/* Cinema scrims for crisp contrast across every scrubbed frame */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(to top, rgba(8,8,8,0.96) 0%, rgba(8,8,8,0.72) 18%, rgba(8,8,8,0.28) 42%, rgba(8,8,8,0.06) 66%, rgba(8,8,8,0.52) 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(to right, rgba(8,8,8,0.72) 0%, rgba(8,8,8,0.25) 44%, transparent 74%)",
          }}
        />

        {/* Editorial hero content anchored bottom-left inside generous full-width container */}
        <div className="relative z-20 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-6 pb-10 pt-24 sm:pb-14 lg:px-12 lg:pb-16">
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div ref={overlayRef} className="max-w-2xl will-change-transform">
              <p
                ref={eyebrowRef}
                className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-[#f5f5f5]/80"
              >
                <span
                  className="inline-block h-px w-8 transition-colors duration-700"
                  style={{ backgroundColor: accentHex }}
                  aria-hidden="true"
                />
                <span>{eyebrow}</span>
              </p>

              <h1
                className="font-display-hero mt-6 flex flex-col gap-3 uppercase text-[#f5f5f5] select-none sm:gap-4"
                style={{
                  fontSize: "clamp(1.85rem, 4.4vw, 3.85rem)",
                  lineHeight: 1.28,
                  letterSpacing: "-0.01em",
                }}
              >
                <span ref={titleTopRef} className="block">
                  {titleTop}
                </span>
                <span
                  ref={titleBottomRef}
                  className="block text-[#f5f5f5]/92"
                >
                  {titleBottom}
                </span>
              </h1>

              <p
                ref={taglineRef}
                className="mt-6 max-w-[44ch] text-sm leading-relaxed text-[#f5f5f5]/80 sm:text-[15px]"
              >
                {tagline}
              </p>

              {onExplore && (
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={onExplore}
                    className="group inline-flex items-center gap-3 border-b border-white/45 pb-1.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#f5f5f5] transition-colors hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 cursor-pointer"
                  >
                    <span>Explore Engineering</span>
                    <span
                      className="inline-block h-px w-5 bg-white/70 transition-all duration-300 group-hover:w-8 group-hover:bg-white"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              )}
            </div>

            {/* Right control rail: understated live exterior paint swatches + scroll cue */}
            <div className="flex flex-col items-start gap-4 md:items-end">
              {finishes && finishes.length > 0 && onSelectFinish && (
                <div
                  ref={swatchesRef}
                  className="flex flex-col gap-2.5 will-change-transform md:items-end"
                >
                  <span className="text-xs font-medium text-[#f5f5f5]/72">
                    {activeFinish?.name ?? "Exterior Finish"}
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Hero exterior paint color"
                    className="flex items-center gap-2.5"
                  >
                    {finishes.map((finish) => {
                      const isActive = finish.id === paintFinishId;
                      return (
                        <button
                          key={finish.id}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          aria-label={`Paint car ${finish.name}`}
                          title={finish.name}
                          onClick={() => onSelectFinish(finish)}
                          className={`group relative flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 cursor-pointer ${
                            isActive
                              ? "scale-105 ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0a]/80"
                              : "ring-1 ring-white/35 hover:scale-105 hover:ring-white/75"
                          }`}
                        >
                          <span
                            className="h-full w-full rounded-full"
                            style={{ backgroundColor: finish.hex }}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {!reduced && (
                <div
                  ref={hintRef}
                  className="hidden items-center gap-3 pt-1 text-xs font-medium tracking-[0.1em] text-[#f5f5f5]/75 md:flex"
                >
                  <span>Scroll to explore</span>
                  <span
                    className="relative h-px w-12 overflow-hidden bg-white/25"
                    aria-hidden="true"
                  >
                    <span
                      className="absolute inset-y-0 left-0 w-1/2"
                      style={{ backgroundColor: accentHex }}
                    />
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Act II: Editorial V8 & Chassis Chapter */}
        {!reduced && (
          <div
            ref={chapterOneRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-14 z-20 mx-auto max-w-[1440px] px-6 opacity-0 will-change-transform lg:bottom-20 lg:px-12"
          >
            <div className="max-w-md border-t border-white/25 pt-4">
              <p className="font-tech-mono text-xs text-[#f5f5f5]/68">
                01 · Powertrain Architecture
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#f5f5f5] sm:text-3xl">
                Front-mid twin-turbo V8
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#f5f5f5]/75">
                Flat-plane 3.9-liter balance positioned behind the front axle for
                49 / 51 static distribution.
              </p>
            </div>
          </div>
        )}

        {/* Act III: Editorial Aero Chapter */}
        {!reduced && (
          <div
            ref={chapterTwoRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-14 z-20 mx-auto flex max-w-[1440px] justify-end px-6 opacity-0 will-change-transform lg:bottom-20 lg:px-12"
          >
            <div className="max-w-md border-t border-white/25 pt-4 text-left md:text-right">
              <p className="font-tech-mono text-xs text-[#f5f5f5]/68">
                02 · Active Underbody Aero
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#f5f5f5] sm:text-3xl">
                Zero fixed wings
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#f5f5f5]/75">
                Three-stage integrated diffuser delivering +110 kg downforce at
                250 km/h while preserving clean fastback lines.
              </p>
            </div>
          </div>
        )}

        {/* Closing seamless fade into Overview section */}
        {!reduced && (
          <div
            ref={closingVeilRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[#f6f6f4] opacity-0 will-change-transform dark:bg-[#0a0a0a]"
          />
        )}

        {/* Hairline scroll-scrub progress bar with subtle chapter notches */}
        {!reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px] bg-white/15"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left scale-x-0 transition-colors duration-700 will-change-transform"
              style={{ backgroundColor: accentHex }}
            />
            <span className="absolute top-0 left-[33%] h-full w-px bg-white/35" />
            <span className="absolute top-0 left-[66%] h-full w-px bg-white/35" />
          </div>
        )}
      </div>
    </section>
  );
}
