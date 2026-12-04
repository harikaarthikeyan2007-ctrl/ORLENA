import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard, SurfaceCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  calculateBudgetProgress,
  calculateCashFlowSummary,
  calculateGoalProgress,
  calculateNetWorth,
} from "@/lib/calculations";
import {
  getCurrentMonthKey,
  getUserAccounts,
  getUserBudgets,
  getUserGoalsWithContributions,
  getUserTransactions,
} from "@/lib/finance-data";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { formatPaiseToINR } from "@/lib/money";

async function DashboardContent() {
  await requireAuthenticatedUser();
  const month = getCurrentMonthKey();
  const [accounts, monthTransactions, budgets, goalsData] = await Promise.all([
    getUserAccounts(),
    getUserTransactions({ month }),
    getUserBudgets(month),
    getUserGoalsWithContributions(),
  ]);

  const netWorth = calculateNetWorth(accounts);
  const cashFlow = calculateCashFlowSummary(monthTransactions);
  const topGoal = goalsData.goals[0];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Net Worth"
          value={formatPaiseToINR(netWorth.netWorthPaise)}
          sublabel={`Assets ${formatPaiseToINR(netWorth.assetsPaise, { showPaise: false })} · Debt ${formatPaiseToINR(netWorth.liabilitiesPaise, { showPaise: false })}`}
          tone="gold"
        />
        <StatCard
          label="Monthly Income"
          value={formatPaiseToINR(cashFlow.incomePaise)}
          sublabel={`${month} · excludes transfers`}
          tone="emerald"
        />
        <StatCard
          label="Monthly Expenses"
          value={formatPaiseToINR(cashFlow.expensePaise)}
          sublabel={`${month} · excludes transfers`}
          tone="default"
        />
        <StatCard
          label="Savings Rate"
          value={`${cashFlow.savingsRatePercent}%`}
          sublabel={`Net surplus ${formatPaiseToINR(cashFlow.netSavingsPaise)}`}
          tone={cashFlow.netSavingsPaise >= 0 ? "emerald" : "rose"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SurfaceCard>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ivory-100">
              Recent Ledger Activity
            </h2>
            <Link
              href="/transactions"
              className="text-xs font-medium text-gold-300 hover:underline"
            >
              Manage ledger
            </Link>
          </div>
          {monthTransactions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-obsidian-700/70 bg-obsidian-900/60 p-4 text-xs text-slate-400">
              No transactions recorded for {month}.{" "}
              <Link href="/transactions" className="text-gold-300 hover:underline">
                Record your first transaction
              </Link>
              .
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-obsidian-700/60">
              {monthTransactions.slice(0, 5).map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-ivory-100">
                      {tx.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {tx.category} · {tx.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        tx.type === "income"
                          ? "text-emerald-400"
                          : tx.type === "transfer"
                          ? "text-gold-300"
                          : "text-ivory-100"
                      }`}
                    >
                      {tx.type === "income"
                        ? formatPaiseToINR(tx.amountPaise, { signed: true })
                        : tx.type === "expense"
                        ? `-${formatPaiseToINR(tx.amountPaise)}`
                        : formatPaiseToINR(tx.amountPaise)}
                    </p>
                    <span className="text-[11px] uppercase tracking-wider text-slate-500">
                      {tx.type}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>

        <div className="space-y-6">
          <SurfaceCard>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ivory-100">
                Monthly Budgets ({month})
              </h2>
              <Link
                href="/budgets"
                className="text-xs font-medium text-gold-300 hover:underline"
              >
                Manage
              </Link>
            </div>
            {budgets.length === 0 ? (
              <div className="mt-4 rounded-xl border border-obsidian-700/70 bg-obsidian-900/60 p-4 text-xs text-slate-400">
                No budgets set for {month}.{" "}
                <Link href="/budgets" className="text-gold-300 hover:underline">
                  Create a budget
                </Link>
                .
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {budgets.slice(0, 3).map((budget) => {
                  const progress = calculateBudgetProgress(
                    budget.limitPaise,
                    budget.spentPaise
                  );
                  return (
                    <div key={budget.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ivory-100">
                          {budget.category}
                        </span>
                        <span className="tabular-nums text-slate-400">
                          {formatPaiseToINR(budget.spentPaise, {
                            showPaise: false,
                          })}{" "}
                          /{" "}
                          {formatPaiseToINR(budget.limitPaise, {
                            showPaise: false,
                          })}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-obsidian-800">
                        <div
                          className={`h-full rounded-full ${
                            progress.status === "exceeded"
                              ? "bg-rose-400"
                              : progress.status === "warning"
                              ? "bg-gold-400"
                              : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${Math.min(100, progress.percentUsed)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ivory-100">
                Top Savings Goal
              </h2>
              {topGoal ? (
                <Badge variant="emerald">Active</Badge>
              ) : (
                <Link
                  href="/goals"
                  className="text-xs font-medium text-gold-300 hover:underline"
                >
                  Create goal
                </Link>
              )}
            </div>
            {topGoal ? (
              (() => {
                const gp = calculateGoalProgress(
                  topGoal.targetPaise,
                  topGoal.savedPaise
                );
                return (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-baseline justify-between">
                      <p className="text-sm font-medium text-ivory-100">
                        {topGoal.name}
                      </p>
                      <span className="text-xs font-semibold tabular-nums text-emerald-400">
                        {gp.percentComplete}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-obsidian-800">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${gp.percentComplete}%` }}
                      />
                    </div>
                    <p className="text-xs tabular-nums text-slate-400">
                      {formatPaiseToINR(gp.savedPaise, { showPaise: false })}{" "}
                      saved of{" "}
                      {formatPaiseToINR(gp.targetPaise, { showPaise: false })}
                    </p>
                  </div>
                );
              })()
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                No savings goals yet. Set an emergency fund or milestone on the
                Goals page.
              </p>
            )}
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Financial Overview"
        description="Your private, integer-accurate view of net worth, monthly cash flow, budgets, and savings milestones."
        actions={
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold-400/30 bg-gold-400/10 px-3.5 py-2 text-xs font-semibold text-gold-300 hover:bg-gold-400/20"
          >
            <span>Open Academy</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70"
              />
            ))}
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
