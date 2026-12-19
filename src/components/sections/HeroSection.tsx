import ShowcaseSection from "@/components/sections/ShowcaseSection";
import HeroSpotlight from "@/components/shared/HeroSpotlight";
import HeroHeadingText from "@/components/shared/HeroHeadingText";
import type { CmsContent } from "@/lib/site-content";
import { coreImage, coreUnoptimized, getHomeHeroDescription, getHomeHeroHeading } from "@/lib/site-content-core";

export default function HeroSection({ content }: { content: CmsContent }) {
  const background = coreImage(content, "home.hero.photo");
  return (
    <HeroSpotlight background={background} unoptimized={coreUnoptimized(background.src)}>
      <div className="px-5 text-center sm:px-8">
        <h1
          id="hero-heading"
          className="hero-title mx-auto max-w-4xl text-4xl font-bold leading-[1.1] tracking-[-.055em]"
        >
          <HeroHeadingText {...getHomeHeroHeading(content)} />
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-5 text-ink/75 sm:whitespace-pre-line sm:text-sm">
          {getHomeHeroDescription(content)}
        </p>
      </div>
      <ShowcaseSection content={content} />
    </HeroSpotlight>
  );
}
