import { describe, expect, it } from "vitest";
import {
  calculateBudgetProgress,
  calculateCashFlowSummary,
  calculateEmergencyFundTarget,
  calculateFiftyThirtyTwenty,
  calculateGoalProgress,
  calculateNetWorth,
  calculateSipProjection,
  computeAccountBalanceDelta,
  computeBudgetSpentByCategory,
} from "@/lib/calculations";
import type { Account, Transaction } from "@/types/finance";

describe("financial calculations", () => {
  it("calculates net worth as assets minus liabilities", () => {
    const accounts: Account[] = [
      { id: "1", name: "Savings", institution: "HDFC", type: "bank", balancePaise: 500000 },
      { id: "2", name: "Index", institution: "MF", type: "investment", balancePaise: 250000 },
      { id: "3", name: "Card", institution: "HDFC", type: "credit_card", balancePaise: 100000 },
    ];

    expect(calculateNetWorth(accounts)).toEqual({
      assetsPaise: 750000,
      liabilitiesPaise: 100000,
      netWorthPaise: 650000,
    });
  });

  it("excludes internal transfers from income and expense totals", () => {
    const txs: Transaction[] = [
      {
        id: "t1",
        title: "Salary",
        type: "income",
        amountPaise: 1000000,
        category: "Salary",
        accountId: "1",
        date: "2026-12-01",
      },
      {
        id: "t2",
        title: "Rent",
        type: "expense",
        amountPaise: 400000,
        category: "Housing",
        accountId: "1",
        date: "2026-12-02",
      },
      {
        id: "t3",
        title: "SIP Transfer",
        type: "transfer",
        amountPaise: 250000,
        category: "Investment",
        accountId: "1",
        toAccountId: "2",
        date: "2026-12-03",
      },
    ];

    expect(calculateCashFlowSummary(txs)).toEqual({
      incomePaise: 1000000,
      expensePaise: 400000,
      transferPaise: 250000,
      netSavingsPaise: 600000,
      savingsRatePercent: 60,
    });

    expect(calculateCashFlowSummary([]).savingsRatePercent).toBe(0);
  });

  it("classifies budget statuses accurately", () => {
    expect(calculateBudgetProgress(10000, 5000).status).toBe("healthy");
    expect(calculateBudgetProgress(10000, 8000).status).toBe("warning");
    const over = calculateBudgetProgress(10000, 12500);
    expect(over.status).toBe("exceeded");
    expect(over.remainingPaise).toBe(-2500);
  });

  it("caps goal percent at 100 and floors remaining at 0", () => {
    expect(calculateGoalProgress(100000, 120000)).toEqual({
      targetPaise: 100000,
      savedPaise: 120000,
      remainingPaise: 0,
      percentComplete: 100,
      isCompleted: true,
    });
  });

  it("preserves exact total paise in 50/30/20 split", () => {
    const split = calculateFiftyThirtyTwenty(103); // odd paise amount
    expect(split.needsPaise + split.wantsPaise + split.savingsPaise).toBe(103);
    expect(split).toEqual({
      needsPaise: 51,
      wantsPaise: 30,
      savingsPaise: 22,
    });
  });

  it("computes emergency fund target and SIP projections", () => {
    expect(calculateEmergencyFundTarget(2500000, 6)).toBe(15000000);

    const zeroReturn = calculateSipProjection({
      monthlyInvestmentPaise: 100000,
      annualReturnPercent: 0,
      years: 2,
    });
    expect(zeroReturn).toEqual({
      totalInvestedPaise: 2400000,
      estimatedReturnsPaise: 0,
      totalValuePaise: 2400000,
    });

    const growth = calculateSipProjection({
      monthlyInvestmentPaise: 1000000, // ₹10,000/month
      annualReturnPercent: 12,
      years: 10,
    });
    expect(growth.totalInvestedPaise).toBe(120000000);
    expect(growth.totalValuePaise).toBeGreaterThan(growth.totalInvestedPaise);
    expect(growth.estimatedReturnsPaise).toBe(
      growth.totalValuePaise - growth.totalInvestedPaise
    );
  });

  it("computes account balance deltas for asset and liability accounts", () => {
    // Bank account (asset)
    expect(computeAccountBalanceDelta("bank", "income", "source", 5000)).toBe(5000);
    expect(computeAccountBalanceDelta("bank", "expense", "source", 2500)).toBe(-2500);
    expect(computeAccountBalanceDelta("bank", "transfer", "source", 10000)).toBe(-10000);
    expect(computeAccountBalanceDelta("investment", "transfer", "destination", 10000)).toBe(10000);

    // Credit card & loan (liability stores debt owed)
    expect(computeAccountBalanceDelta("credit_card", "expense", "source", 1200)).toBe(1200);
    expect(computeAccountBalanceDelta("credit_card", "transfer", "destination", 1200)).toBe(-1200);
    expect(computeAccountBalanceDelta("loan", "transfer", "destination", 50000)).toBe(-50000);
    expect(computeAccountBalanceDelta("credit_card", "income", "source", 300)).toBe(-300);
  });

  it("aggregates monthly budget spending while excluding transfers and income", () => {
    const txs: Transaction[] = [
      {
        id: "t1",
        title: "Salary",
        type: "income",
        amountPaise: 9000000,
        category: "Groceries",
        accountId: "1",
        date: "2026-12-01",
      },
      {
        id: "t2",
        title: "Market",
        type: "expense",
        amountPaise: 150050,
        category: "Groceries",
        accountId: "1",
        date: "2026-12-05",
      },
      {
        id: "t3",
        title: "Transfer to Card",
        type: "transfer",
        amountPaise: 500000,
        category: "Groceries",
        accountId: "1",
        toAccountId: "2",
        date: "2026-12-06",
      },
      {
        id: "t4",
        title: "Previous Month",
        type: "expense",
        amountPaise: 200000,
        category: "Groceries",
        accountId: "1",
        date: "2026-11-28",
      },
    ];

    const spent = computeBudgetSpentByCategory(txs, "2026-12");
    expect(spent.get("groceries")).toBe(150050);
  });
});
