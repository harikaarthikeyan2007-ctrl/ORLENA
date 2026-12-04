"use client";

import { useState, useTransition } from "react";
import { Archive, Loader2, Trash2 } from "lucide-react";
import {
  archiveAccountAction,
  deleteBudgetAction,
  deleteGoalContributionAction,
  deleteTransactionAction,
} from "@/app/(app)/actions";

export function RowActionButton({
  kind,
  id,
  label,
}: {
  kind: "archive-account" | "delete-transaction" | "delete-budget" | "delete-contribution";
  id: string;
  label: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result =
        kind === "archive-account"
          ? await archiveAccountAction(id)
          : kind === "delete-transaction"
          ? await deleteTransactionAction(id)
          : kind === "delete-budget"
          ? await deleteBudgetAction(id)
          : await deleteGoalContributionAction(id);

      if (!result.ok) {
        setError(result.message);
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        title={label}
        aria-label={label}
        className="inline-flex items-center gap-1 rounded-lg border border-obsidian-700 bg-obsidian-900 px-2 py-1 text-[11px] text-slate-400 transition-colors hover:border-rose-400/40 hover:text-rose-400 disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : kind === "archive-account" ? (
          <Archive className="h-3 w-3" />
        ) : (
          <Trash2 className="h-3 w-3" />
        )}
        <span className="sr-only sm:not-sr-only">
          {kind === "archive-account" ? "Archive" : "Delete"}
        </span>
      </button>
      {error ? <span className="mt-1 text-[10px] text-rose-400">{error}</span> : null}
    </div>
  );
}
