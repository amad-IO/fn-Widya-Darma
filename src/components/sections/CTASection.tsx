import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import { ArrowUpRight, Flower } from "@/components/shared/Svg";
import { Button } from "@/components/ui/button";
export default function CTASection({
  label = "Kontak sekolah",
  title = "Butuh informasi lebih lanjut?",
  accent = "Hubungi kami.",
  body = "Tim sekolah dapat membantu menjawab pertanyaan tentang kegiatan dan pendaftaran.",
  button = "Hubungi sekolah",
  href = "/kontak",
}: {
  label?: string;
  title?: string;
  accent?: string;
  body?: string;
  button?: string;
  href?: string;
}) {
  return (
    <section className="panel -mt-12 overflow-hidden bg-[#dceaff]">
      <div className="container-width relative">
        <Flower className="rotate-slow absolute -right-8 top-0 hidden h-64 w-64 text-blue-200/80 sm:block" />
        <Reveal className="relative">
          <p className="eyebrow mb-6 text-primary">{label}</p>
          <h2 className="section-heading max-w-2xl">
            {title}
            <br />
            <span className="font-normal italic text-primary">{accent}</span>
          </h2>
          <p className="body-copy mt-6 max-w-md">{body}</p>
          <Button asChild size="lg" className="mt-8">
            <Link href={href}>
              {button}
              <ArrowUpRight className="ml-3 h-4 w-4" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
