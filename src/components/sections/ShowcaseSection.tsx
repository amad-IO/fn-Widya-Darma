import Image from "next/image";
import Reveal from "@/components/shared/Reveal";
import { cmsValue, type CmsContent } from "@/lib/site-content";
import { coreImage, coreTemplate, coreText, coreUnoptimized } from "@/lib/site-content-core";
import { cn } from "@/lib/utils";

const cards = [
  { id: "profil", style: "showcase-tilt-left", delay: 0.05 },
  { id: "spmb", style: "showcase-center", delay: 0.12 },
  { id: "galeri", style: "showcase-tilt-right", delay: 0.19 },
];

function emphasizedTitle(title: string, emphasis: string) {
  const index = emphasis ? title.indexOf(emphasis) : -1;
  if (index < 0) return title;
  return (
    <>
      {title.slice(0, index)}
      <span className="font-semibold">{emphasis}</span>
      {title.slice(index + emphasis.length)}
    </>
  );
}

export default function ShowcaseSection({ content }: { content: CmsContent }) {
  const admission = {
    tahun: cmsValue(content, "spmb.period.year", "2026/2027"),
    status: cmsValue(content, "spmb.period.status", "Pendaftaran Dibuka"),
    gelombang: cmsValue(content, "spmb.period.wave", "Gel. 01"),
  };

  return (
    <div
      aria-label="Profil, penerimaan siswa, dan galeri kegiatan"
      role="group"
      className="relative w-full sm:px-10"
    >
      <div className="hero-card-row mx-auto flex max-w-[700px] snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden px-6 py-4 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
        {cards.map((card) => {
          const key = `home.cards.${card.id}`;
          const title = coreTemplate(content, `${key}.title`, card.id === "spmb" ? admission : {});
          const emphasis = coreTemplate(content, `${key}.emphasis`, card.id === "spmb" ? admission : {});
          const description = coreTemplate(content, `${key}.description`, card.id === "spmb" ? admission : {});
          const photo = coreImage(content, `${key}.photo`);
          return (
            <Reveal
              key={card.id}
              className={cn(card.style, "w-52 shrink-0 snap-center sm:w-56 lg:w-auto")}
              delay={card.delay}
            >
              <div className="showcase-card group block p-2.5">
                <div className="showcase-illustration aspect-[3/4] w-full overflow-hidden rounded-xl">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    style={{ objectPosition: photo.position }}
                    unoptimized={coreUnoptimized(photo.src)}
                    fill
                    quality={100}
                    sizes="(min-width: 1024px) 220px, 224px"
                    className="object-cover image-zoom"
                    priority
                  />
                </div>
                <div className="relative px-1.5 pt-2.5 pb-1.5">
                  <p className="mb-1 text-[8px] font-medium uppercase tracking-wider text-muted">
                    {coreText(content, `${key}.label`)}
                  </p>
                  <h2 className={cn("text-xs leading-4 tracking-tight sm:text-[13px]", card.id === "profil" ? "font-semibold" : "font-normal")}>
                    {emphasizedTitle(title, emphasis)}
                  </h2>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted">{description}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
