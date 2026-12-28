import Image from "next/image";
import type { Staff } from "@/lib/school";
import { coreUnoptimized } from "@/lib/site-content-core";

type StaffDirectoryCardProps = {
  person: Pick<Staff, "name" | "role" | "image" | "code" | "alumni">;
  codeLabel: string;
};

export default function StaffDirectoryCard({ person, codeLabel }: StaffDirectoryCardProps) {
  const alumni = person.alumni?.trim();

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-[1.75rem] border border-slate-200/90 bg-white p-3 shadow-[0_8px_24px_-20px_rgba(15,44,70,0.35)] transition-[border-color,box-shadow] duration-300 hover:border-blue-200 hover:shadow-[0_14px_32px_-20px_rgba(7,82,140,0.35)]">
      <div className="relative aspect-[20/21] w-full overflow-hidden rounded-[1.2rem] bg-blue-50">
        <Image
          src={person.image}
          alt={person.name}
          fill
          sizes="(max-width: 639px) calc(100vw - 80px), (max-width: 1023px) 42vw, (max-width: 1279px) 28vw, 260px"
          unoptimized={coreUnoptimized(person.image)}
          className="object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035]"
        />
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-5 sm:px-3">
        <h3 className="break-words text-base font-bold leading-snug tracking-tight text-ink sm:text-lg">
          {person.name}
        </h3>
        <p className="mt-1 break-words text-sm font-medium leading-snug text-primary">
          {person.role}
        </p>
        {alumni && (
          <p className="mt-2 break-words text-xs leading-relaxed text-muted">
            {alumni}
          </p>
        )}

        {person.code != null && person.code !== "" && (
          <div className="mt-auto pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
              <span className="text-muted">{codeLabel}</span>
              <span className="break-all rounded-lg bg-blue-50 px-2.5 py-1 font-semibold tabular-nums text-primary">
                {person.code}
              </span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
