import Image from "next/image";

export default function SchoolLogo({ size, src = "/images/logo.webp" }: { size: number; src?: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-md"
      unoptimized
    />
  );
}
