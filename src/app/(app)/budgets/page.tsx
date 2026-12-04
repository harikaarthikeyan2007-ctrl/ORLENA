import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard, SurfaceCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BudgetForm } from "@/components/finance/BudgetForm";
import { RowActionButton } from "@/components/finance/RowActionButton";
import { calculateBudgetProgress } from "@/lib/calculations";
import { getCurrentMonthKey, getUserBudgets } from "@/lib/finance-data";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { addPaise, formatPaiseToINR, subtractPaise } from "@/lib/money";

async function BudgetsContent() {
  await requireAuthenticatedUser();
  const month = getCurrentMonthKey();
  const budgets = await getUserBudgets(month);

  const totalLimit = budgets.reduce(
    (sum, b) => addPaise(sum, b.limitPaise),
    0
  );
  const totalSpent = budgets.reduce(
    (sum, b) => addPaise(sum, b.spentPaise),
    0
  );
  const totalRemaining = subtractPaise(totalLimit, totalSpent);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={`Budget Pool (${month})`}
          value={formatPaiseToINR(totalLimit)}
          tone="gold"
        />
        <StatCard
          label="Spent Against Budgets"
          value={formatPaiseToINR(totalSpent)}
        />
        <StatCard
          label="Remaining Headroom"
          value={formatPaiseToINR(totalRemaining)}
          tone={totalRemaining >= 0 ? "emerald" : "rose"}
        />
      </div>

      <BudgetForm defaultMonth={month} />

      {budgets.length === 0 ? (
        <SurfaceCard>
          <p className="text-sm font-medium text-ivory-100">
            No budgets configured for {month}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Create a monthly budget above (for example, Groceries or Dining) to
            track live spending against your ceiling.
          </p>
        </SurfaceCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((budget) => {
            const progress = calculateBudgetProgress(
              budget.limitPaise,
              budget.spentPaise
            );
            const badgeVariant =
              progress.status === "exceeded"
                ? "rose"
                : progress.status === "warning"
                ? "gold"
                : "emerald";

            return (
              <SurfaceCard key={budget.id}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-ivory-100">
                      {budget.category}
                    </h2>
                    <p className="text-xs text-slate-400">
                      Month: {budget.month}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={badgeVariant}>
                      {progress.percentUsed}% used
                    </Badge>
                    <RowActionButton
                      kind="delete-budget"
                      id={budget.id}
                      label={`Delete ${budget.category} budget`}
                    />
                  </div>
                </div>

                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-obsidian-800">
                  <div
                    className={`h-full rounded-full ${
                      progress.status === "exceeded"
                        ? "bg-rose-400"
                        : progress.status === "warning"
                        ? "bg-gold-400"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(100, progress.percentUsed)}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs tabular-nums text-slate-400">
                  <span>Spent: {formatPaiseToINR(progress.spentPaise)}</span>
                  <span>Limit: {formatPaiseToINR(progress.limitPaise)}</span>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BudgetsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Monthly Budgets"
        description="Set category ceilings in INR and monitor live utilization from your recorded expenses."
      />

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70" />
        }
      >
        <BudgetsContent />
      </Suspense>
    </div>
  );
}
