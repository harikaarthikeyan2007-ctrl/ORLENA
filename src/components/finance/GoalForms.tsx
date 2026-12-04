"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Plus, Target } from "lucide-react";
import {
  createSavingsGoalAction,
  recordGoalContributionAction,
  type ActionResult,
} from "@/app/(app)/actions";
import { SurfaceCard } from "@/components/ui/Card";
import type { Account, SavingsGoal } from "@/types/finance";

export function GoalForms({
  goals,
  accounts,
}: {
  goals: readonly SavingsGoal[];
  accounts: readonly Account[];
}) {
  const [goalState, createGoalAction, goalPending] = useActionState<
    ActionResult | null,
    FormData
  >(createSavingsGoalAction, null);

  const [contribState, recordContribAction, contribPending] = useActionState<
    ActionResult | null,
    FormData
  >(recordGoalContributionAction, null);

  const goalFormRef = useRef<HTMLFormElement>(null);
  const contribFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (goalState?.ok) goalFormRef.current?.reset();
  }, [goalState]);

  useEffect(() => {
    if (contribState?.ok) contribFormRef.current?.reset();
  }, [contribState]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <SurfaceCard accent>
        <h2 className="text-base font-semibold text-ivory-100">
          Create Savings Goal
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Define a target milestone in INR. Goal tracking stays separate from
          your account balances.
        </p>

        <form ref={goalFormRef} action={createGoalAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-ivory-300">
            Goal Name
            <input
              name="name"
              type="text"
              required
              placeholder="6-Month Emergency Fund"
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
            />
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            Category
            <select
              name="category"
              defaultValue="emergency"
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
            >
              <option value="emergency">Emergency Reserve</option>
              <option value="investment">Investment / PPF</option>
              <option value="purchase">Planned Purchase</option>
              <option value="education">Education</option>
              <option value="travel">Travel</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            Target Amount (₹)
            <input
              name="target"
              type="text"
              inputMode="decimal"
              required
              placeholder="300000"
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums placeholder:text-slate-500 outline-none focus:border-gold-400/60"
            />
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            Target Date (Optional)
            <input
              name="targetDate"
              type="date"
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
            />
          </label>

          <input type="hidden" name="saved" value="0" />

          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 pt-1">
            {goalState ? (
              <p
                className={`text-xs ${
                  goalState.ok ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {goalState.message}
              </p>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={goalPending}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gold-400/40 bg-gold-400/15 px-4 py-2 text-xs font-semibold text-gold-300 hover:bg-gold-400/25 disabled:opacity-50"
            >
              {goalPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>Create Goal</span>
            </button>
          </div>
        </form>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-base font-semibold text-ivory-100">
          Log Goal Contribution
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Records progress toward a goal without changing bank or wallet
          balances.
        </p>

        {goals.length === 0 ? (
          <p className="mt-4 rounded-xl border border-obsidian-700 bg-obsidian-900/70 px-4 py-3 text-xs text-slate-400">
            Create a savings goal first to log contributions.
          </p>
        ) : (
          <form
            ref={contribFormRef}
            action={recordContribAction}
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            <label className="block text-xs font-medium text-ivory-300">
              Savings Goal
              <select
                name="goalId"
                required
                defaultValue={goals[0]?.id}
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
              >
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-ivory-300">
              Contribution (₹)
              <input
                name="amount"
                type="text"
                inputMode="decimal"
                required
                placeholder="10000.00"
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums placeholder:text-slate-500 outline-none focus:border-gold-400/60"
              />
            </label>

            <label className="block text-xs font-medium text-ivory-300">
              Date
              <input
                name="contributedOn"
                type="date"
                required
                defaultValue={today}
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
              />
            </label>

            <label className="block text-xs font-medium text-ivory-300">
              Reference Account (Optional)
              <select
                name="accountId"
                defaultValue=""
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
              >
                <option value="">None (Earmark only)</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 pt-1">
              {contribState ? (
                <p
                  className={`text-xs ${
                    contribState.ok ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {contribState.message}
                </p>
              ) : (
                <span />
              )}

              <button
                type="submit"
                disabled={contribPending}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-50"
              >
                {contribPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Target className="h-3.5 w-3.5" />
                )}
                <span>Add Contribution</span>
              </button>
            </div>
          </form>
        )}
      </SurfaceCard>
    </div>
  );
}
