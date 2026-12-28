import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AdminSectionLayoutProps<T extends string> = {
  label: string;
  items: readonly { id: T; label: string }[];
  activeId: T;
  disabled?: boolean;
  hideLabel?: boolean;
  scrollContent?: boolean;
  onSelect: (id: T) => void;
  footer?: ReactNode;
  children: ReactNode;
};

export default function AdminSectionLayout<T extends string>({
  label,
  items,
  activeId,
  disabled,
  hideLabel,
  scrollContent,
  onSelect,
  footer,
  children,
}: AdminSectionLayoutProps<T>) {
  return (
    <div className={cn("@container min-w-0", scrollContent && "flex min-h-0 flex-1 flex-col")}>
      <div className={cn(
        "grid min-w-0 items-start gap-4 @3xl:grid-cols-[13rem_minmax(0,1fr)] @4xl:gap-6 @5xl:grid-cols-[15rem_minmax(0,1fr)]",
        scrollContent && "min-h-0 flex-1 lg:grid-rows-[auto_minmax(0,1fr)] gap-3 lg:@3xl:grid-rows-[minmax(0,1fr)]",
      )}>
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/80 p-2.5 lg:@3xl:sticky @3xl:top-5">
          <nav aria-label={label} className={cn(
            "space-y-1",
            scrollContent && "grid grid-cols-2 gap-1 space-y-0 @3xl:block @3xl:space-y-1",
          )}>
            {!hideLabel && <h3 className="col-span-full mb-2 rounded-xl bg-gradient-to-r from-[#07528c] via-[#0b639f] to-[#07528c] px-3 py-2.5 text-center text-sm font-bold tracking-wide text-white shadow-sm">{label}</h3>}
            {items.map(({ id, label: itemLabel }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeId === id}
                disabled={disabled}
                onClick={() => onSelect(id)}
                className="block min-h-11 w-full rounded-xl border border-transparent px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-blue-200 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:shadow-sm disabled:opacity-60"
              >
                {itemLabel}
              </button>
            ))}
          </nav>
          {footer && <div className="mt-3 border-t border-slate-200 px-2.5 pb-1 pt-3">{footer}</div>}
        </div>
        <div
          role={scrollContent ? "region" : undefined}
          aria-label={scrollContent ? label + " · konten" : undefined}
          tabIndex={scrollContent ? 0 : undefined}
          className={cn(
            "@container min-w-0",
            scrollContent && "min-h-0 self-stretch lg:overflow-y-auto lg:overscroll-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
