import type { ReactNode } from "react";

type BadgeVariant = "neutral" | "gold" | "emerald" | "warning" | "rose";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-obsidian-700 bg-obsidian-800 text-ivory-300",
  gold: "border-gold-400/25 bg-gold-400/10 text-gold-300",
  emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  warning: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  rose: "border-rose-400/25 bg-rose-400/10 text-rose-400",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
