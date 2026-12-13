import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Flower, Arrow } from "@/components/shared/Svg";
import { getSiteContent } from "@/lib/site-content-server";
import { publicImage, publicPhotoAlt, publicText } from "@/lib/site-content-public";

export default async function NotFound() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `not-found.${key}`);
  const illustration = publicImage(t("image"));
  return (
    <main
      id="main-content"
      className="hero-wash flex min-h-dvh flex-col items-center justify-center px-6 pb-28 pt-36 text-center"
    >
      {illustration ? <Image src={illustration} alt={publicPhotoAlt(content, "not-found.image")} width={96} height={96} unoptimized className="mb-8 h-24 w-24 object-contain" /> : <Flower className="mb-8 h-24 w-24 text-primary" />}
      <p className="text-xs tracking-widest text-primary">{t("label")}</p>
      <h1 className="mt-5 text-4xl font-medium tracking-tight sm:text-6xl">
        {t("title")}
      </h1>
      <p className="body-copy mt-6">
        {t("body")}
      </p>
      <Button asChild className="mt-8">
        <Link href="/">
          {t("button")}
          <Arrow className="h-4 w-4" />
        </Link>
      </Button>
    </main>
  );
}
