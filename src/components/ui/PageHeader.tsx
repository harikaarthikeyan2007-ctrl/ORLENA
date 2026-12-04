import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";

interface PageHeaderProps {
  title: string;
  description: string;
  badgeText?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  badgeText = "Live Ledger",
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-obsidian-700/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-ivory-100 sm:text-3xl">
            {title}
          </h1>
          <Badge variant="gold">{badgeText}</Badge>
        </div>
        <p className="max-w-2xl text-sm text-slate-400">{description}</p>
      </div>
      {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
    </header>
  );
}
