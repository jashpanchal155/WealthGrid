import * as React from "react";
import { Label } from "@/components/ui/label";

export const AUTH_INPUT_CLASS =
  "h-10 w-full rounded-xl border border-slate-200/90 bg-[#F8FAFC]/85 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-[#16A36A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#16A36A]/15 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus-visible:bg-[#16263F]";

export const AUTH_PRIMARY_BUTTON_CLASS =
  "h-10 w-full rounded-xl bg-[#1F3A5F] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#162B47] dark:bg-[#16A36A] dark:hover:bg-[#15803D]";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  error,
  rightSlot,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label
          htmlFor={id}
          className="text-xs font-semibold text-[#1F3A5F] dark:text-slate-200"
        >
          {label}
        </Label>
        {rightSlot}
      </div>
      {children}
      {error ? (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
