import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard, SurfaceCard } from "@/components/ui/Card";
import {
  calculateCashFlowSummary,
  calculateFiftyThirtyTwenty,
} from "@/lib/calculations";
import { getCurrentMonthKey, getUserTransactions } from "@/lib/finance-data";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { addPaise, formatPaiseToINR } from "@/lib/money";

async function ReportsContent() {
  await requireAuthenticatedUser();
  const month = getCurrentMonthKey();
  const transactions = await getUserTransactions({ month });
  const cashFlow = calculateCashFlowSummary(transactions);
  const idealSplit = calculateFiftyThirtyTwenty(cashFlow.incomePaise);

  const expensesByCategory = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.type === "expense") {
      const current = expensesByCategory.get(tx.category) ?? 0;
      expensesByCategory.set(tx.category, addPaise(current, tx.amountPaise));
    }
  }

  const categoryEntries = Array.from(expensesByCategory.entries()).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={`Monthly Income (${month})`}
          value={formatPaiseToINR(cashFlow.incomePaise)}
          tone="emerald"
        />
        <StatCard
          label={`Tracked Spending (${month})`}
          value={formatPaiseToINR(cashFlow.expensePaise)}
        />
        <StatCard
          label="Net Savings"
          value={formatPaiseToINR(cashFlow.netSavingsPaise)}
          sublabel={`${cashFlow.savingsRatePercent}% savings rate`}
          tone={cashFlow.netSavingsPaise >= 0 ? "gold" : "rose"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-base font-semibold text-ivory-100">
            Spending by Category ({month})
          </h2>
          {categoryEntries.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">
              No expense transactions recorded for {month} yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {categoryEntries.map(([category, amountPaise]) => {
                const share =
                  cashFlow.expensePaise > 0
                    ? Math.round((amountPaise / cashFlow.expensePaise) * 1000) /
                      10
                    : 0;
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-ivory-100">
                        {category}
                      </span>
                      <span className="tabular-nums text-slate-400">
                        {formatPaiseToINR(amountPaise)} ({share}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-obsidian-800">
                      <div
                        className="h-full rounded-full bg-gold-400"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard accent>
          <h2 className="text-base font-semibold text-ivory-100">
            50 / 30 / 20 Salary Benchmark
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Exact paise allocation based on{" "}
            {formatPaiseToINR(cashFlow.incomePaise)} recorded income in {month}:
          </p>
          <dl className="mt-5 space-y-3 text-sm tabular-nums">
            <div className="flex items-center justify-between rounded-xl border border-obsidian-700/70 bg-obsidian-900/60 px-4 py-3">
              <dt className="text-ivory-300">50% Essentials (Needs)</dt>
              <dd className="font-semibold text-ivory-100">
                {formatPaiseToINR(idealSplit.needsPaise)}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-obsidian-700/70 bg-obsidian-900/60 px-4 py-3">
              <dt className="text-ivory-300">30% Lifestyle (Wants)</dt>
              <dd className="font-semibold text-gold-300">
                {formatPaiseToINR(idealSplit.wantsPaise)}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
              <dt className="text-emerald-300">20% Savings &amp; SIPs</dt>
              <dd className="font-semibold text-emerald-400">
                {formatPaiseToINR(idealSplit.savingsPaise)}
              </dd>
            </div>
          </dl>
        </SurfaceCard>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Financial Reports"
        description="Live category spending breakdown and 50/30/20 benchmark calculated from your ledger."
      />

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70" />
        }
      >
        <ReportsContent />
      </Suspense>
    </div>
  );
}
