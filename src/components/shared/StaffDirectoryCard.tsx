import Image from "next/image";
import type { Staff } from "@/lib/school";
import { coreUnoptimized } from "@/lib/site-content-core";

type StaffDirectoryCardProps = {
  person: Pick<Staff, "name" | "role" | "image" | "badge" | "code" | "alumni" | "experience">;
  codeLabel: string;
};

export default function StaffDirectoryCard({ person, codeLabel }: StaffDirectoryCardProps) {
  const isTendik =
    person.badge?.toLowerCase().includes("tenaga kependidikan") ||
    person.role.toLowerCase().includes("sarana");

  return (
    <article className="group flex h-full gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all duration-300 hover:border-blue-200 hover:shadow-md">
      <div className="flex w-32 shrink-0 flex-col sm:w-36">
        <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-blue-100">
          <Image
            src={person.image}
            alt={`${person.name} — ${person.role}`}
            fill
            sizes="144px"
            unoptimized={coreUnoptimized(person.image)}
            className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </div>

        <div className="mt-2.5">
          <span
            className={
              isTendik
                ? "inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                : "inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-primary"
            }
          >
            {person.badge ?? person.role}
          </span>

          <h3 className="mt-1.5 break-words text-xs font-bold leading-snug tracking-tight text-ink sm:text-[13px]">
            {person.name}
          </h3>
        </div>
      </div>

      <div className="min-w-0 flex-1 break-words border-l border-slate-100 pl-4">
        {person.code && (
          <p className="text-[11px] font-semibold text-ink/85 sm:text-xs">
            {codeLabel} {person.code}
          </p>
        )}
        {person.alumni && (
          <p className="text-xs text-ink/85 [&:not(:first-child)]:mt-2">
            {person.alumni}
          </p>
        )}
        {person.experience && (
          <p className="text-xs leading-relaxed text-muted [&:not(:first-child)]:mt-1.5">
            {person.experience}
          </p>
        )}
      </div>
    </article>
  );
}
