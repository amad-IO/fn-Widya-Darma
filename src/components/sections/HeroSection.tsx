import Link from "next/link";
import type { CmsContent } from "@/lib/site-content";
import { coreText } from "@/lib/site-content-core";
import styles from "./HeroSection.module.css";

export default function HeroSection({ content }: { content: CmsContent }) {
  const motto = coreText(content, "school.motto").replace(/^EPIC\s*\((.+)\)$/i, "$1");
  const curriculum = coreText(content, "school.curriculum");
  const chapters = [
    {
      id: "epic-karakter",
      label: "Karakter",
      title: coreText(content, "profile.vision.quote"),
      description: "Kami menanamkan nilai tanggung jawab, disiplin, kejujuran, dan sikap religius dalam pembelajaran dan keseharian siswa.",
      href: "/visi-misi",
      link: "Kenali Visi & Misi",
    },
    {
      id: "epic-belajar",
      label: "Pembelajaran",
      title: "Belajar aktif, kenali potensimu.",
      description: `Dengan ${curriculum}, siswa belajar secara aktif dan mendapat bimbingan untuk mengenali serta mengembangkan potensi diri.`,
      href: "/spmb",
      link: "Lihat informasi penerimaan siswa",
    },
    {
      id: "epic-kegiatan",
      label: "Kegiatan",
      title: "Temukan minatmu di luar kelas.",
      description: "Dari Pramuka, Karawitan, dan olahraga hingga English Club, kegiatan sekolah memberi ruang bagi siswa untuk mencoba hal baru dan belajar bekerja sama.",
      href: "/ekstrakurikuler",
      link: "Lihat ekstrakurikuler",
    },
  ];

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={`container-width ${styles.layout}`}>
        <header className={styles.brand}>
          <div className={styles.identity}>
            <p className={styles.schoolName}>{coreText(content, "school.name")}</p>
            <h1 id="hero-heading" className={styles.wordmark}>
              <span className={styles.epic}>EPIC</span>{" "}
              <span className={styles.school}>School</span>
            </h1>
            <p className={styles.motto}>{motto}</p>
          </div>

          <nav aria-label="Isi pengantar EPIC School" className={styles.chapterNav}>
            {chapters.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
        </header>

        <div className={styles.chapters}>
          {chapters.map(({ id, label, title, description, href, link }) => (
            <article id={id} key={id} className={styles.chapter} aria-labelledby={`${id}-title`}>
              <p className={styles.chapterLabel}>{label}</p>
              <h2 id={`${id}-title`} className={styles.chapterTitle}>{title}</h2>
              <p className={styles.description}>{description}</p>
              <Link href={href} className={styles.chapterLink}>
                {link} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
