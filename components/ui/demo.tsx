import { HeroScrub } from "@/components/ui/hero-scrub";
import { GENERATED_ASSETS, HERO_FRAME_BASE_URL, HERO_FRAME_COUNT } from "@/src/data/amalfi";
import { formatFrameUrl } from "@/src/lib/heroScrubMath";

export default function Demo() {
  return (
    <HeroScrub
      frameCount={HERO_FRAME_COUNT}
      frameUrl={(i) => formatFrameUrl(HERO_FRAME_BASE_URL, i)}
      titleTop="Ferrari"
      titleBottom="Amalfi"
      accentHex="#3a9b8a"
      fallbackImageUrl={GENERATED_ASSETS.heroPoster}
      fallbackImageAlt="Ferrari Amalfi coupe painted in Verde Amalfi inside an architectural dark studio"
    />
  );
}
