import Link from "next/link";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import SchoolLogo from "@/components/shared/SchoolLogo";
import { ArrowUpRight } from "@/components/shared/Svg";
import { coreFooterLinks, coreLink, coreMediaPath, coreTemplate, coreText, siteContact } from "@/lib/site-content-core";
import { getSiteContent } from "@/lib/site-content-server";

export default async function Footer() {
  const content = await getSiteContent();
  const contact = siteContact(content);
  const name = coreText(content, "school.shortName");

  return (
    <footer
      id="kontak"
      aria-label="Kontak dan informasi sekolah"
      className="relative w-full border-t border-slate-200/80 bg-gradient-to-b from-[#083359] to-[#041d33] text-white"
    >
      <div className="container-width py-12 sm:py-14">
        {/* Grid Konten Utama */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Kolom 1: Identitas Sekolah (4 Kolom) */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white"
            >
              <SchoolLogo size={36} src={coreMediaPath(content, "school.logoFooter") || undefined} />
              {name}
            </Link>
            <p className="mt-3.5 max-w-sm text-xs leading-relaxed text-blue-100/75">
              {coreText(content, "footer.description")}
            </p>

          </div>

          {/* Kolom 2: Navigasi (2 Kolom) */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              {coreText(content, "footer.navigationLabel")}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs">
              {coreFooterLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={coreLink(content, `footer.links.${item.id}.href`)}
                    className="group inline-flex items-center gap-1 text-blue-100/80 transition hover:text-white"
                  >
                    <span>{coreText(content, `footer.links.${item.id}`)}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Kontak & Alamat (3 Kolom) */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              {coreText(content, "footer.contactTitle")}
            </p>
            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="font-semibold text-blue-200/80">{coreText(content, "contact.labelAddress")}</dt>
                <dd className="mt-1 leading-relaxed text-blue-50/90">
                  {contact.address}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-blue-200/80">{coreText(content, "contact.labelEmail")}</dt>
                <dd className="mt-1 break-words text-blue-50/90">
                  <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-blue-200/80">{coreText(content, "contact.labelWhatsApp")}</dt>
                <dd className="mt-1 font-semibold text-white">
                  <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{contact.whatsappDisplay}</a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Kolom 4: Bantuan & Layanan (3 Kolom) */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              {coreText(content, "footer.helpTitle")}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-blue-100/75">
              {coreText(content, "footer.helpText")}
            </p>
            <div className="mt-4">
              <WhatsAppButton href={contact.whatsappUrl} label={contact.whatsappLabel} className="w-full justify-center rounded-xl bg-white text-xs font-semibold text-primary shadow-sm hover:bg-blue-50" />
            </div>
            <ul aria-label={coreText(content, "footer.socialLabel")} className="mt-5 space-y-3 text-xs">
              {contact.socialMedia.map((social, index) => (
                <li key={`${social.url}-${index}`}>
                  <a href={social.url} target="_blank" rel="noopener noreferrer" className="inline-flex flex-wrap gap-x-2 gap-y-1 text-blue-100/80 hover:text-white hover:underline">
                    <span className="font-semibold">{social.label}</span>
                    <span className="break-words">{social.account}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Baris Bawah: Copyright */}
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-blue-200/60 sm:flex-row sm:items-center">
          <p>{coreTemplate(content, "footer.copyright", { sekolah: name })}</p>
          <div className="flex flex-wrap items-center gap-4 text-blue-200/50">
            <span>{coreText(content, "school.labelAccreditation")} {coreText(content, "school.accreditation")}</span>
            <span>·</span>
            <span>{coreText(content, "school.motto")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
