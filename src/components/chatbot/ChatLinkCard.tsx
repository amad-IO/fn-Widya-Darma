import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/shared/Svg";
import { cn } from "@/lib/utils";

export default function ChatLinkCard({ href, title, caption, description, icon, external = false }: {
  href: string;
  title: string;
  caption: string;
  description: string;
  icon: ReactNode;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/60"
    >
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg",
        external ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-primary")}>
        {icon}
      </span>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="block text-[11px] font-medium text-slate-600">{caption}</span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-600">{description}</span>
      </span>
      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 self-center text-primary" />
      {external && <span className="sr-only"> (buka di tab baru)</span>}
    </Link>
  );
}
