"use client";

import { useState } from "react";
import { SurfaceCard } from "@/components/ui/Card";
import {
  calculateEmergencyFundTarget,
  calculateFiftyThirtyTwenty,
  calculateSipProjection,
} from "@/lib/calculations";
import { formatPaiseToINR, parseRupeesToPaise } from "@/lib/money";

export function QuickCalculators() {
  const [salaryInput, setSalaryInput] = useState("75000");
  const [sipMonthlyInput, setSipMonthlyInput] = useState("10000");
  const [sipYears, setSipYears] = useState(10);
  const [sipRate, setSipRate] = useState(12);

  let salaryPaise = 0;
  let salaryError: string | null = null;
  try {
    salaryPaise = parseRupeesToPaise(salaryInput);
    if (salaryPaise < 0) salaryError = "Enter a positive salary";
  } catch (err) {
    salaryError = err instanceof Error ? err.message : "Invalid amount";
  }

  let sipPaise = 0;
  let sipError: string | null = null;
  try {
    sipPaise = parseRupeesToPaise(sipMonthlyInput);
    if (sipPaise <= 0) sipError = "Monthly SIP must be greater than ₹0";
  } catch (err) {
    sipError = err instanceof Error ? err.message : "Invalid amount";
  }

  const split =
    !salaryError && salaryPaise >= 0
      ? calculateFiftyThirtyTwenty(salaryPaise)
      : null;

  const emergencyTarget =
    split !== null ? calculateEmergencyFundTarget(split.needsPaise, 6) : null;

  const sipProjection =
    !sipError && sipPaise > 0
      ? calculateSipProjection({
          monthlyInvestmentPaise: sipPaise,
          annualReturnPercent: sipRate,
          years: sipYears,
        })
      : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <SurfaceCard accent>
        <h3 className="text-base font-semibold text-ivory-100">
          50 / 30 / 20 &amp; Emergency Buffer Planner
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Enter monthly take-home salary (INR) to compute exact allocations.
        </p>

        <label className="mt-4 block text-xs font-medium text-ivory-300">
          Monthly Take-Home (₹)
          <input
            type="text"
            inputMode="decimal"
            value={salaryInput}
            onChange={(e) => setSalaryInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
            placeholder="75000"
          />
        </label>

        {salaryError ? (
          <p className="mt-2 text-xs text-rose-400">{salaryError}</p>
        ) : split && emergencyTarget !== null ? (
          <div className="mt-4 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between text-ivory-300">
              <span>50% Essentials</span>
              <span className="font-semibold text-ivory-100">
                {formatPaiseToINR(split.needsPaise)}
              </span>
            </div>
            <div className="flex justify-between text-ivory-300">
              <span>30% Lifestyle</span>
              <span className="font-semibold text-gold-300">
                {formatPaiseToINR(split.wantsPaise)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-300">
              <span>20% Savings &amp; SIPs</span>
              <span className="font-semibold text-emerald-400">
                {formatPaiseToINR(split.savingsPaise)}
              </span>
            </div>
            <div className="mt-3 border-t border-obsidian-700/70 pt-2.5 flex justify-between text-slate-400">
              <span>6-Month Emergency Target (6× Essentials)</span>
              <span className="font-semibold text-gold-300">
                {formatPaiseToINR(emergencyTarget)}
              </span>
            </div>
          </div>
        ) : null}
      </SurfaceCard>

      <SurfaceCard>
        <h3 className="text-base font-semibold text-ivory-100">
          SIP Compounding Estimator
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Educational illustration of disciplined monthly mutual fund SIPs.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block text-xs font-medium text-ivory-300">
            Monthly SIP (₹)
            <input
              type="text"
              inputMode="decimal"
              value={sipMonthlyInput}
              onChange={(e) => setSipMonthlyInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
            />
          </label>
          <label className="block text-xs font-medium text-ivory-300">
            Years
            <input
              type="number"
              min={1}
              max={40}
              value={sipYears}
              onChange={(e) =>
                setSipYears(Math.min(40, Math.max(1, Number(e.target.value) || 1)))
              }
              className="mt-1.5 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
            />
          </label>
          <label className="block text-xs font-medium text-ivory-300">
            Expected % p.a.
            <input
              type="number"
              min={0}
              max={30}
              step={0.5}
              value={sipRate}
              onChange={(e) =>
                setSipRate(Math.min(30, Math.max(0, Number(e.target.value) || 0)))
              }
              className="mt-1.5 w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-sm text-ivory-100 tabular-nums outline-none focus:border-gold-400/60"
            />
          </label>
        </div>

        {sipError ? (
          <p className="mt-2 text-xs text-rose-400">{sipError}</p>
        ) : sipProjection ? (
          <div className="mt-4 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between text-slate-400">
              <span>Total Invested</span>
              <span className="text-ivory-100">
                {formatPaiseToINR(sipProjection.totalInvestedPaise, {
                  showPaise: false,
                })}
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Estimated Returns</span>
              <span className="text-emerald-400">
                {formatPaiseToINR(sipProjection.estimatedReturnsPaise, {
                  showPaise: false,
                })}
              </span>
            </div>
            <div className="flex justify-between border-t border-obsidian-700/70 pt-2.5 text-sm font-semibold">
              <span className="text-ivory-100">Projected Corpus</span>
              <span className="text-gold-300">
                {formatPaiseToINR(sipProjection.totalValuePaise, {
                  showPaise: false,
                })}
              </span>
            </div>
          </div>
        ) : null}
      </SurfaceCard>
    </div>
  );
}
