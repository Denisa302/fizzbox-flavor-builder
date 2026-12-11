import type { InputHTMLAttributes } from "react";

export function Field({ label, error, ...props }: { label: string; error?: string | undefined } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input {...props} className="mt-1 w-full rounded-xl border bg-card px-3 py-2.5 outline-hidden focus:ring-2 focus:ring-ring" />
      {error && <span className="mt-1 block text-sm text-destructive">{error}</span>}
    </label>
  );
}

export const btnPrimary = "rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-soft hover:opacity-90 disabled:opacity-40";
export const btnSoft = "rounded-full bg-muted px-6 py-3 font-semibold hover:bg-secondary disabled:opacity-40";
