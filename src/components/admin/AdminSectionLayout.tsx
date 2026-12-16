import type { ReactNode } from "react";

type AdminSectionLayoutProps<T extends string> = {
  label: string;
  items: readonly { id: T; label: string }[];
  activeId: T;
  onSelect: (id: T) => void;
  footer?: ReactNode;
  children: ReactNode;
};

export default function AdminSectionLayout<T extends string>({
  label,
  items,
  activeId,
  onSelect,
  footer,
  children,
}: AdminSectionLayoutProps<T>) {
  return (
    <div className="@container min-w-0">
      <div className="grid min-w-0 items-start gap-4 @3xl:grid-cols-[13rem_minmax(0,1fr)] @4xl:gap-6 @5xl:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/80 p-2.5 @3xl:sticky @3xl:top-5">
          <nav aria-label={label} className="space-y-1">
            <p className="px-2.5 pb-1 pt-1 text-sm font-medium text-slate-600">{label}</p>
            {items.map(({ id, label: itemLabel }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeId === id}
                onClick={() => onSelect(id)}
                className="block min-h-11 w-full rounded-xl border border-transparent px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-blue-200 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:shadow-sm disabled:opacity-60"
              >
                {itemLabel}
              </button>
            ))}
          </nav>
          {footer && <div className="mt-3 border-t border-slate-200 px-2.5 pb-1 pt-3">{footer}</div>}
        </div>
        <div className="@container min-w-0">{children}</div>
      </div>
    </div>
  );
}
