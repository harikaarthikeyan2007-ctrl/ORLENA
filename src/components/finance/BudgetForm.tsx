"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Plus } from "lucide-react";
import { createBudgetAction, type ActionResult } from "@/app/(app)/actions";
import { SurfaceCard } from "@/components/ui/Card";

export function BudgetForm({ defaultMonth }: { defaultMonth: string }) {
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(createBudgetAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <SurfaceCard accent>
      <h2 className="text-base font-semibold text-ivory-100">
        Set Monthly Category Budget
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        Spent totals are computed automatically from your expense transactions
        for the matching category and month.
      </p>

      <form
        ref={formRef}
        action={formAction}
        className="mt-4 grid gap-3 sm:grid-cols-3"
      >
        <label className="block text-xs font-medium text-ivory-300">
          Category
          <input
            name="category"
            type="text"
            required
            placeholder="Groceries"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
          />
        </label>

        <label className="block text-xs font-medium text-ivory-300">
          Month (YYYY-MM)
          <input
            name="month"
            type="month"
            required
            defaultValue={defaultMonth}
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
          />
        </label>

        <label className="block text-xs font-medium text-ivory-300">
          Monthly Limit (₹)
          <input
            name="limit"
            type="text"
            inputMode="decimal"
            required
            placeholder="10000.00"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums placeholder:text-slate-500 outline-none focus:border-gold-400/60"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-3 pt-1">
          {state ? (
            <p
              className={`text-xs ${
                state.ok ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {state.message}
            </p>
          ) : (
            <span className="text-[11px] text-slate-500">
              Re-saving an existing category + month updates its limit.
            </span>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold-400/40 bg-gold-400/15 px-4 py-2 text-xs font-semibold text-gold-300 hover:bg-gold-400/25 disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>Save Budget</span>
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
