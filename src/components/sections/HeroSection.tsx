import ShowcaseSection from "@/components/sections/ShowcaseSection";
import HeroSpotlight from "@/components/shared/HeroSpotlight";
import type { CmsContent } from "@/lib/site-content";
import { coreImage, coreText, coreUnoptimized } from "@/lib/site-content-core";

export default function HeroSection({ content }: { content: CmsContent }) {
  const background = coreImage(content, "home.hero.photo");
  return (
    <HeroSpotlight background={background} unoptimized={coreUnoptimized(background.src)}>
      <div className="px-5 text-center sm:px-8">
        <h1
          id="hero-heading"
          className="hero-title mx-auto max-w-4xl text-4xl font-bold leading-[1.1] tracking-[-.055em]"
        >
          {coreText(content, "home.hero.line1")}
          <br className="hidden sm:block" />{" "}
          {coreText(content, "home.hero.line2")}{" "}
          <span className="hero-highlight ml-2 inline-block rounded-2xl px-3.5 pb-1 pt-0 leading-none tracking-tight text-primary sm:px-4">
            {coreText(content, "home.hero.accent")}
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-5 text-ink/75 sm:text-sm">
          {coreText(content, "home.hero.description1")}
          <br className="hidden sm:block" />{" "}
          {coreText(content, "home.hero.description2")}
        </p>
      </div>
      <ShowcaseSection content={content} />
    </HeroSpotlight>
  );
}
