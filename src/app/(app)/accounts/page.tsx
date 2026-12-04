import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard, SurfaceCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AccountForm } from "@/components/finance/AccountForm";
import { RowActionButton } from "@/components/finance/RowActionButton";
import { calculateNetWorth, isLiabilityAccount } from "@/lib/calculations";
import { getUserAccounts } from "@/lib/finance-data";
import { formatPaiseToINR } from "@/lib/money";

const ACCOUNT_TYPE_LABELS = {
  bank: "Bank Account",
  upi_wallet: "UPI Wallet",
  cash: "Cash",
  investment: "Investment",
  credit_card: "Credit Card",
  loan: "Loan",
} as const;

async function AccountsContent() {
  const accounts = await getUserAccounts();
  const netWorth = calculateNetWorth(accounts);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Assets"
          value={formatPaiseToINR(netWorth.assetsPaise)}
          tone="emerald"
        />
        <StatCard
          label="Total Debt Owed"
          value={formatPaiseToINR(netWorth.liabilitiesPaise)}
          tone="rose"
        />
        <StatCard
          label="Net Worth"
          value={formatPaiseToINR(netWorth.netWorthPaise)}
          tone="gold"
        />
      </div>

      <AccountForm />

      {accounts.length === 0 ? (
        <SurfaceCard>
          <p className="text-sm font-medium text-ivory-100">No accounts yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Add your first bank account, UPI wallet, investment, or credit card
            above to start tracking balances.
          </p>
        </SurfaceCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => {
            const liability = isLiabilityAccount(account.type);
            return (
              <SurfaceCard
                key={account.id}
                accent={!liability && account.type === "investment"}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ivory-100">
                      {account.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {account.institution}
                      {account.lastFourDigits
                        ? ` · •••• ${account.lastFourDigits}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={liability ? "rose" : "neutral"}>
                      {ACCOUNT_TYPE_LABELS[account.type]}
                    </Badge>
                    <RowActionButton
                      kind="archive-account"
                      id={account.id}
                      label={`Archive ${account.name}`}
                    />
                  </div>
                </div>
                <p
                  className={`mt-5 text-2xl font-semibold tabular-nums ${
                    liability ? "text-rose-400" : "text-ivory-100"
                  }`}
                >
                  {liability
                    ? `${formatPaiseToINR(account.balancePaise)} owed`
                    : formatPaiseToINR(account.balancePaise)}
                </p>
              </SurfaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AccountsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Accounts & Balances"
        description="Track your bank accounts, UPI wallets, investments, and credit card/loan debt owed in one private ledger."
      />

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70" />
        }
      >
        <AccountsContent />
      </Suspense>
    </div>
  );
}
