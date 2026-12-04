"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Plus } from "lucide-react";
import { createAccountAction, type ActionResult } from "@/app/(app)/actions";
import { SurfaceCard } from "@/components/ui/Card";

export function AccountForm() {
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(createAccountAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <SurfaceCard accent>
      <h2 className="text-base font-semibold text-ivory-100">
        Add Financial Account
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        For credit cards and loans, enter the current outstanding debt owed in INR.
      </p>

      <form ref={formRef} action={formAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block text-xs font-medium text-ivory-300">
          Account Name
          <input
            name="name"
            type="text"
            required
            placeholder="Primary Savings"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
          />
        </label>

        <label className="block text-xs font-medium text-ivory-300">
          Institution
          <input
            name="institution"
            type="text"
            required
            placeholder="HDFC Bank"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60"
          />
        </label>

        <label className="block text-xs font-medium text-ivory-300">
          Account Type
          <select
            name="type"
            defaultValue="bank"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 outline-none focus:border-gold-400/60"
          >
            <option value="bank">Bank Account</option>
            <option value="upi_wallet">UPI Wallet</option>
            <option value="cash">Cash</option>
            <option value="investment">Investment</option>
            <option value="credit_card">Credit Card (Debt Owed)</option>
            <option value="loan">Loan (Debt Owed)</option>
          </select>
        </label>

        <label className="block text-xs font-medium text-ivory-300">
          Opening Balance (₹)
          <input
            name="openingBalance"
            type="text"
            inputMode="decimal"
            required
            defaultValue="0.00"
            placeholder="25000.00"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums placeholder:text-slate-500 outline-none focus:border-gold-400/60"
          />
        </label>

        <label className="block text-xs font-medium text-ivory-300">
          Last 4 Digits (Optional)
          <input
            name="lastFourDigits"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="4821"
            className="mt-1 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums placeholder:text-slate-500 outline-none focus:border-gold-400/60"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-5 pt-1">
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
              Stored in integer paise (₹1 = 100 paise)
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
            <span>Add Account</span>
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
