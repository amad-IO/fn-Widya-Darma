"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

type RoundedSelectProps = {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  className?: string;
};

export default function RoundedSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  required,
  invalid,
  className,
}: RoundedSelectProps) {
  return (
    <Select.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <Select.Trigger
        id={id}
        aria-required={required}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-slate-800 transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 data-[placeholder]:text-slate-500 disabled:cursor-not-allowed disabled:opacity-60",
          className,
        )}
      >
        <span className="min-w-0 flex-1 truncate"><Select.Value placeholder={placeholder} /></span>
        <Select.Icon asChild><ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-500" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-[80] max-h-[min(18rem,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-lg"
        >
          <Select.ScrollUpButton className="flex justify-center py-1 text-slate-500">
            <ChevronUp aria-hidden="true" className="size-4" />
          </Select.ScrollUpButton>
          <Select.Viewport className="p-1.5">
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                className="flex cursor-default select-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-blue-50 data-[state=checked]:font-semibold data-[state=checked]:text-primary"
              >
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator className="shrink-0"><Check aria-hidden="true" className="size-4" /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="flex justify-center py-1 text-slate-500">
            <ChevronDown aria-hidden="true" className="size-4" />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
