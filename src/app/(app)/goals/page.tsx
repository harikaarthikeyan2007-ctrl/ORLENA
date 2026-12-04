import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SurfaceCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { GoalForms } from "@/components/finance/GoalForms";
import { RowActionButton } from "@/components/finance/RowActionButton";
import { calculateGoalProgress } from "@/lib/calculations";
import {
  getUserAccounts,
  getUserGoalsWithContributions,
} from "@/lib/finance-data";
import { formatPaiseToINR } from "@/lib/money";

async function GoalsContent() {
  const [{ goals, contributions }, accounts] = await Promise.all([
    getUserGoalsWithContributions(),
    getUserAccounts(),
  ]);

  const goalMap = new Map(goals.map((g) => [g.id, g.name]));

  return (
    <div className="space-y-8">
      <GoalForms goals={goals} accounts={accounts} />

      {goals.length === 0 ? (
        <SurfaceCard>
          <p className="text-sm font-medium text-ivory-100">
            No savings goals yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Create your first milestone above—such as a 6-month emergency buffer
            or annual PPF contribution.
          </p>
        </SurfaceCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const progress = calculateGoalProgress(
              goal.targetPaise,
              goal.savedPaise
            );
            return (
              <SurfaceCard
                key={goal.id}
                accent={goal.category === "emergency"}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-ivory-100">
                      {goal.name}
                    </h2>
                    {goal.targetDate ? (
                      <p className="mt-0.5 text-xs text-slate-400">
                        Target: {goal.targetDate}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant={progress.isCompleted ? "emerald" : "gold"}>
                    {progress.percentComplete}%
                  </Badge>
                </div>

                <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-obsidian-800">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${progress.percentComplete}%` }}
                  />
                </div>

                <div className="mt-4 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between text-ivory-300">
                    <span>Saved</span>
                    <span>{formatPaiseToINR(progress.savedPaise)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Target</span>
                    <span>{formatPaiseToINR(progress.targetPaise)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Remaining</span>
                    <span>{formatPaiseToINR(progress.remainingPaise)}</span>
                  </div>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {contributions.length > 0 ? (
        <SurfaceCard>
          <h2 className="text-base font-semibold text-ivory-100">
            Recent Goal Contributions
          </h2>
          <ul className="mt-4 divide-y divide-obsidian-700/60">
            {contributions.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ivory-100">
                    {goalMap.get(c.goalId) ?? "Savings Goal"}
                  </p>
                  <p className="text-xs text-slate-400">{c.contributedOn}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold tabular-nums text-emerald-400">
                    {formatPaiseToINR(c.amountPaise, { signed: true })}
                  </span>
                  <RowActionButton
                    kind="delete-contribution"
                    id={c.id}
                    label="Delete contribution"
                  />
                </div>
              </li>
            ))}
          </ul>
        </SurfaceCard>
      ) : null}
    </div>
  );
}

export default function GoalsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Savings Goals"
        description="Purpose-driven milestones and earmarked contributions—progress updates without altering account balances."
      />

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70" />
        }
      >
        <GoalsContent />
      </Suspense>
    </div>
  );
}
