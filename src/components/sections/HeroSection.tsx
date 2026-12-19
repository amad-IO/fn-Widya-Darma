import Link from "next/link";
import ShowcaseSection from "@/components/sections/ShowcaseSection";
import HeroSpotlight from "@/components/shared/HeroSpotlight";
import HeroHeadingText from "@/components/shared/HeroHeadingText";
import type { CmsContent } from "@/lib/site-content";
import { coreImage, coreText, coreUnoptimized, getHomeHeroDescription, getHomeHeroHeading } from "@/lib/site-content-core";
import HeroScrollPin from "./HeroScrollPin";
import styles from "./HeroScrollPin.module.css";

export default function HeroSection({ content }: { content: CmsContent }) {
  const background = coreImage(content, "home.hero.photo");
  const motto = coreText(content, "school.motto").replace(/^EPIC\s*\((.+)\)$/i, "$1");
  return (
    <HeroScrollPin
      epic={
        <section className={styles.epic} aria-labelledby="epic-school-heading">
          <div className={styles.epicContent}>
            <h2 id="epic-school-heading" className={styles.wordmark}>
              <span className={styles.epicName}>EPIC</span>{" "}
              <span className={styles.school}>School</span>
            </h2>
            <p className={styles.motto}>{motto}</p>
            <p className={styles.description}>
              Di SMA Widya Darma, siswa belajar aktif, mengenali potensi diri, dan membiasakan sikap
              bertanggung jawab, disiplin, jujur, dan religius.
            </p>
            <Link href="/visi-misi" className={styles.visionLink}>
              Visi &amp; Misi Sekolah <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      }
    >
      <HeroSpotlight background={background} unoptimized={coreUnoptimized(background.src)}>
        <div className={`px-5 text-center sm:px-8 ${styles.intro}`}>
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
    </HeroScrollPin>
  );
}
