import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { coreText, siteContact } from "@/lib/site-content-core";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";

export function generateMetadata() {
  return sitePageMetadata("kontak", "Kontak sekolah");
}

export default async function KontakPage() {
  const content = await getSiteContent();
  const contact = siteContact(content);
  return (
    <section className="school-section py-16 sm:py-24">
      <div className="container-width max-w-5xl">
        <p className="eyebrow text-primary">{coreText(content, "school.name")}</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
          {coreText(content, "contact.pageTitle")}
        </h1>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-blue-100 bg-white p-7">
            <h2 className="text-xl font-semibold">{coreText(content, "contact.infoTitle")}</h2>
            <dl className="mt-6 space-y-5 text-sm">
              <div>
                <dt className="font-semibold text-primary">{coreText(content, "contact.labelAddress")}</dt>
                <dd className="mt-2 leading-7 text-muted">
                  {contact.address}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-primary">{coreText(content, "contact.labelEmail")}</dt>
                <dd className="mt-2 break-words">
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-muted hover:underline"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-primary">{coreText(content, "contact.labelWhatsApp")}</dt>
                <dd className="mt-2">
                  <a
                    href={contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted hover:underline"
                  >
                    {contact.whatsappDisplay}
                  </a>
                </dd>
              </div>
            </dl>
            <div className="mt-7">
              <WhatsAppButton href={contact.whatsappUrl} label={contact.whatsappLabel} />
            </div>
          </div>
          <div className="rounded-3xl border border-blue-100 bg-white p-7">
            <h2 className="text-xl font-semibold">{coreText(content, "contact.socialTitle")}</h2>
            <ul className="mt-6 space-y-5">
              {contact.socialMedia.map((social, index) => (
                <li key={`${social.url}-${index}`}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-xl border border-blue-100 p-4 transition hover:bg-blue-50"
                  >
                    <span className="block text-sm font-semibold text-primary">
                      {social.label}
                    </span>
                    <span className="mt-2 block break-words text-sm text-muted">
                      {social.account}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
