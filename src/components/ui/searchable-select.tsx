"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

export default function SearchableSelect({ id, value, options, onValueChange, placeholder, disabled, invalid }: {
  id: string;
  value: string;
  options: Option[];
  onValueChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selected = options.find((option) => option.value === value);
  const search = query?.trim().toLocaleLowerCase("id") ?? "";
  const matches = options.filter((option) => option.label.toLocaleLowerCase("id").includes(search));
  const menuOpen = open && !disabled;
  const listId = `${id}-list`;
  const activeOptionId = menuOpen && matches[activeIndex] ? `${listId}-${activeIndex}` : undefined;

  useEffect(() => {
    if (activeOptionId) document.getElementById(activeOptionId)?.scrollIntoView({ block: "nearest" });
  }, [activeOptionId]);

  function choose(option: Option) {
    setQuery(null);
    onValueChange(option.value);
    input.current?.focus({ preventScroll: true });
    setOpen(false);
    setActiveIndex(-1);
  }

  return (
    <div
      className="mt-1 min-w-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
      <div className="relative">
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? listId : undefined}
          aria-activedescendant={activeOptionId}
          aria-required="true"
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={query ?? selected?.label ?? value}
          placeholder={placeholder}
          className="w-full min-w-0 rounded-xl border border-slate-200 bg-white py-2 pl-3.5 pr-10 text-sm text-slate-800 placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          onClick={() => setOpen(true)}
          onFocus={(event) => {
            if (query === null) event.currentTarget.select();
            setOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            onValueChange("");
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              if (matches.length) {
                const direction = event.key === "ArrowDown" ? 1 : -1;
                setActiveIndex((current) => current < 0 ? (direction > 0 ? 0 : matches.length - 1) : (current + direction + matches.length) % matches.length);
              }
            } else if (event.key === "Enter" && menuOpen) {
              event.preventDefault();
              const option = matches[activeIndex] ?? (matches.length === 1 ? matches[0] : undefined);
              if (option) choose(option);
            } else if (event.key === "Escape" && menuOpen) {
              event.preventDefault();
              event.stopPropagation();
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
        />
        <Search aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
      </div>
      {menuOpen && (
        <div className="mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <ul id={listId} role="listbox" aria-labelledby={`${id}-label`} className="max-h-48 overflow-y-auto overscroll-y-contain p-1.5">
            {matches.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                className={cn("flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-slate-800 hover:bg-blue-50",
                  index === activeIndex && "bg-blue-50",
                  option.value === value && "font-semibold text-primary")}
              >
                {option.label}
                {option.value === value && <Check aria-hidden="true" className="size-4 shrink-0" />}
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p role="status" className="px-3 pb-3 text-sm text-slate-500">Nama tidak ditemukan.</p>}
        </div>
      )}
    </div>
  );
}
