"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { createTransactionAction, type ActionResult } from "@/app/(app)/actions";
import { SurfaceCard } from "@/components/ui/Card";
import type { Account, TransactionType } from "@/types/finance";

export function TransactionForm({ accounts }: { accounts: readonly Account[] }) {
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(createTransactionAction, null);
  const [txType, setTxType] = useState<TransactionType>("expense");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <SurfaceCard accent>
      <h2 className="text-base font-semibold text-ivory-100">
        Record Transaction
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        Balances update atomically. Internal transfers move funds between two
        accounts without inflating income or spending totals.
      </p>

      {accounts.length === 0 ? (
        <p className="mt-4 rounded-xl border border-obsidian-700 bg-obsidian-900/70 px-4 py-3 text-xs text-slate-400">
          Add at least one account before recording transactions.
        </p>
      ) : (
        <form
          ref={formRef}
          action={formAction}
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <label className="block text-xs font-medium text-ivory-300">
            Type
            <select
              name="type"
              value={txType}
              onChange={(e) => setTxType(e.target.value as TransactionType)}
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
              <option value="transfer" disabled={accounts.length < 2}>
                Transfer {accounts.length < 2 ? "(Need 2+ accounts)" : ""}
              </option>
            </select>
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            Description
            <input
              name="title"
              type="text"
              required
              placeholder={
                txType === "transfer"
                  ? "Credit card bill payment"
                  : txType === "income"
                  ? "Monthly Salary"
                  : "Fresh Groceries"
              }
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
            />
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            Amount (₹)
            <input
              name="amount"
              type="text"
              inputMode="decimal"
              required
              placeholder="1250.50"
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums placeholder:text-slate-500 outline-none focus:border-gold-400/60"
            />
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            Category
            <input
              name="category"
              type="text"
              required
              defaultValue={txType === "transfer" ? "Transfer" : ""}
              placeholder={txType === "income" ? "Salary" : "Groceries"}
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
            />
          </label>

          <label className="block text-xs font-medium text-ivory-300">
            {txType === "transfer" ? "From Account" : "Account"}
            <select
              name="accountId"
              required
              defaultValue={accounts[0]?.id}
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.institution})
                </option>
              ))}
            </select>
          </label>

          {txType === "transfer" ? (
            <label className="block text-xs font-medium text-ivory-300">
              To Account
              <select
                name="toAccountId"
                required
                defaultValue={accounts[1]?.id ?? ""}
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.institution})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="block text-xs font-medium text-ivory-300">
              Date
              <input
                name="date"
                type="date"
                required
                defaultValue={today}
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
              />
            </label>
          )}

          {txType === "transfer" ? (
            <label className="block text-xs font-medium text-ivory-300">
              Date
              <input
                name="date"
                type="date"
                required
                defaultValue={today}
                className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
              />
            </label>
          ) : null}

          <label className="block text-xs font-medium text-ivory-300 sm:col-span-2">
            Note (Optional)
            <input
              name="note"
              type="text"
              maxLength={240}
              placeholder="Optional reference or UPI memo"
              className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-3 pt-1">
            {state ? (
              <p
                className={`text-xs ${
                  state.ok ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {state.message}
              </p>
            ) : (
              <span />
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
              <span>Record Transaction</span>
            </button>
          </div>
        </form>
      )}
    </SurfaceCard>
  );
}
