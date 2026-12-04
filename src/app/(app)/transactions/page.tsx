import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard, SurfaceCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { TransactionForm } from "@/components/finance/TransactionForm";
import { RowActionButton } from "@/components/finance/RowActionButton";
import { calculateCashFlowSummary } from "@/lib/calculations";
import { getUserAccounts, getUserTransactions } from "@/lib/finance-data";
import { formatPaiseToINR } from "@/lib/money";

async function TransactionsContent() {
  const [accounts, transactions] = await Promise.all([
    getUserAccounts(),
    getUserTransactions({ limit: 100 }),
  ]);

  const cashFlow = calculateCashFlowSummary(transactions);
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Inflow"
          value={formatPaiseToINR(cashFlow.incomePaise)}
          tone="emerald"
        />
        <StatCard
          label="Total Outflow"
          value={formatPaiseToINR(cashFlow.expensePaise)}
        />
        <StatCard
          label="Internal Transfers"
          value={formatPaiseToINR(cashFlow.transferPaise)}
          sublabel="Excluded from income & spending"
          tone="gold"
        />
      </div>

      <TransactionForm accounts={accounts} />

      <SurfaceCard>
        {transactions.length === 0 ? (
          <p className="text-xs text-slate-400">
            No transactions recorded yet. Use the form above to log income,
            expenses, or transfers between accounts.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-obsidian-700/80 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Description</th>
                  <th className="pb-3 pr-4 font-medium">Category</th>
                  <th className="pb-3 pr-4 font-medium">Account</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 text-right font-medium">Amount</th>
                  <th className="pb-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-700/60">
                {transactions.map((tx) => {
                  const sourceName =
                    accountMap.get(tx.accountId) ?? "Archived account";
                  const destName = tx.toAccountId
                    ? accountMap.get(tx.toAccountId) ?? "Archived account"
                    : null;
                  return (
                    <tr key={tx.id}>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-ivory-100">{tx.title}</p>
                        {tx.note ? (
                          <p className="text-[11px] text-slate-500">{tx.note}</p>
                        ) : null}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          variant={
                            tx.type === "income"
                              ? "emerald"
                              : tx.type === "transfer"
                              ? "gold"
                              : "neutral"
                          }
                        >
                          {tx.category}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-400">
                        {destName ? `${sourceName} → ${destName}` : sourceName}
                      </td>
                      <td className="py-3.5 pr-4 text-xs tabular-nums text-slate-400">
                        {tx.date}
                      </td>
                      <td
                        className={`py-3.5 pr-4 text-right font-semibold tabular-nums ${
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
                      </td>
                      <td className="py-3.5 text-right">
                        <RowActionButton
                          kind="delete-transaction"
                          id={tx.id}
                          label={`Delete ${tx.title}`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Transactions Ledger"
        description="Record income, expenses, and internal transfers—stored in integer paise with atomic balance updates."
      />

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70" />
        }
      >
        <TransactionsContent />
      </Suspense>
    </div>
  );
}
