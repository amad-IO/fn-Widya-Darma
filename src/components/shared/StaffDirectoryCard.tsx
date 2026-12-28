import Image from "next/image";
import type { Staff } from "@/lib/school";
import { coreUnoptimized } from "@/lib/site-content-core";

type StaffDirectoryCardProps = {
  person: Pick<Staff, "name" | "role" | "image" | "alumni">;
};

export default function StaffDirectoryCard({ person }: StaffDirectoryCardProps) {
  const alumni = person.alumni?.trim();

  return (
    <article className="group flex h-full min-w-0 items-start gap-3 rounded-[1.5rem] sm:gap-4 border border-slate-200/90 bg-white p-3 shadow-[0_8px_24px_-20px_rgba(15,44,70,0.35)] transition-[border-color,box-shadow] duration-300 hover:border-blue-200 hover:shadow-[0_14px_32px_-20px_rgba(7,82,140,0.35)]">
      <div className="relative aspect-[4/5] w-[36%] max-w-36 shrink-0 overflow-hidden rounded-[1rem] bg-blue-50">
        <Image
          src={person.image}
          alt={person.name}
          fill
          sizes="(max-width: 639px) 34vw, 144px"
          unoptimized={coreUnoptimized(person.image)}
          className="object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035]"
        />
      </div>

      <div className="flex min-w-0 flex-1 self-stretch flex-col justify-center py-1 pr-1">
        <h3 className="break-words text-sm font-bold leading-snug tracking-tight text-ink sm:text-base">
          {person.name}
        </h3>
        <p className="mt-1 break-words text-xs font-medium leading-snug text-primary sm:text-sm">
          {person.role}
        </p>
        {alumni && (
          <p className="mt-2 break-words text-xs leading-relaxed text-muted">
            {alumni}
          </p>
        )}

      </div>
    </article>
  );
}
