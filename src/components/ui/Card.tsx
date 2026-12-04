import type { ReactNode } from "react";

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
  accent?: boolean;
}

export function SurfaceCard({
  children,
  className = "",
  accent = false,
}: SurfaceCardProps) {
  return (
    <section
      className={`rounded-2xl border bg-obsidian-850/90 p-5 shadow-lg shadow-black/25 backdrop-blur-sm ${
        accent ? "border-gold-400/25" : "border-obsidian-700/80"
      } ${className}`}
    >
      {children}
    </section>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  sublabel?: string;
  tone?: "default" | "gold" | "emerald" | "rose";
}

const VALUE_TONE_CLASSES = {
  default: "text-ivory-100",
  gold: "text-gold-300",
  emerald: "text-emerald-400",
  rose: "text-rose-400",
};

export function StatCard({
  label,
  value,
  sublabel,
  tone = "default",
}: StatCardProps) {
  return (
    <SurfaceCard accent={tone === "gold"}>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p
        className={`mt-2.5 text-2xl font-semibold tracking-tight tabular-nums sm:text-[1.7rem] ${VALUE_TONE_CLASSES[tone]}`}
      >
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1.5 text-xs text-slate-400">{sublabel}</p>
      ) : null}
    </SurfaceCard>
  );
}
