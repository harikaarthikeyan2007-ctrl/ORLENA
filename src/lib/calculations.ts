import type {
  Account,
  AccountType,
  Transaction,
  TransactionType,
} from "@/types/finance";
import {
  addPaise,
  assertSafePaise,
  subtractPaise,
} from "@/lib/money";

export function isLiabilityAccount(type: AccountType): boolean {
  return type === "credit_card" || type === "loan";
}

/**
 * Computes the signed integer-paise delta applied to an account's stored balance.
 * - Asset accounts store available funds (+ on income / transfer-in, - on expense / transfer-out).
 * - Liability accounts (credit_card, loan) store debt owed (+ on expense / transfer-out, - on payment / transfer-in / income).
 */
export function computeAccountBalanceDelta(
  accountType: AccountType,
  txType: TransactionType,
  role: "source" | "destination",
  amountPaise: number
): number {
  const safeAmount = assertSafePaise(amountPaise, "amountPaise");
  if (safeAmount <= 0) {
    throw new RangeError("amountPaise must be > 0");
  }

  const liability = isLiabilityAccount(accountType);

  if (txType === "income" && role === "source") {
    return liability ? -safeAmount : safeAmount;
  }
  if (txType === "expense" && role === "source") {
    return liability ? safeAmount : -safeAmount;
  }
  if (txType === "transfer" && role === "source") {
    return liability ? safeAmount : -safeAmount;
  }
  if (txType === "transfer" && role === "destination") {
    return liability ? -safeAmount : safeAmount;
  }

  throw new RangeError(`Invalid balance delta combination: ${txType} (${role})`);
}

/**
 * Aggregates expense spending by category for a given YYYY-MM month.
 * Transfers and income are strictly excluded from category spending totals.
 */
export function computeBudgetSpentByCategory(
  transactions: readonly Transaction[],
  month: string
): Map<string, number> {
  const totals = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== "expense") continue;
    if (!tx.date.startsWith(month)) continue;

    const amount = assertSafePaise(tx.amountPaise, `transaction(${tx.id}).amountPaise`);
    const key = tx.category.trim().toLowerCase();
    const prev = totals.get(key) ?? 0;
    totals.set(key, addPaise(prev, amount));
  }

  return totals;
}

export interface NetWorthSummary {
  assetsPaise: number;
  liabilitiesPaise: number;
  netWorthPaise: number;
}

/**
 * Calculates total assets, total liabilities, and net worth in integer paise.
 */
export function calculateNetWorth(accounts: readonly Account[]): NetWorthSummary {
  let assetsPaise = 0;
  let liabilitiesPaise = 0;

  for (const account of accounts) {
    const balance = assertSafePaise(account.balancePaise, `account(${account.id}).balancePaise`);
    if (isLiabilityAccount(account.type)) {
      liabilitiesPaise = addPaise(liabilitiesPaise, balance);
    } else {
      assetsPaise = addPaise(assetsPaise, balance);
    }
  }

  return {
    assetsPaise,
    liabilitiesPaise,
    netWorthPaise: subtractPaise(assetsPaise, liabilitiesPaise),
  };
}

export interface CashFlowSummary {
  incomePaise: number;
  expensePaise: number;
  transferPaise: number;
  netSavingsPaise: number;
  /** Rounded to 1 decimal place (e.g., 32.5 for 32.5%) */
  savingsRatePercent: number;
}

/**
 * Summarizes monthly/period cash flow from transactions.
 * Internal transfers are tracked separately and excluded from income/expense totals
 * so moving money between your own accounts never inflates income or spending.
 */
export function calculateCashFlowSummary(
  transactions: readonly Transaction[]
): CashFlowSummary {
  let incomePaise = 0;
  let expensePaise = 0;
  let transferPaise = 0;

  for (const tx of transactions) {
    const amount = assertSafePaise(tx.amountPaise, `transaction(${tx.id}).amountPaise`);
    if (amount < 0) {
      throw new RangeError(`transaction(${tx.id}).amountPaise must be non-negative`);
    }

    if (tx.type === "income") {
      incomePaise = addPaise(incomePaise, amount);
    } else if (tx.type === "expense") {
      expensePaise = addPaise(expensePaise, amount);
    } else {
      transferPaise = addPaise(transferPaise, amount);
    }
  }

  const netSavingsPaise = subtractPaise(incomePaise, expensePaise);
  const savingsRatePercent =
    incomePaise > 0
      ? Math.round((netSavingsPaise / incomePaise) * 1000) / 10
      : 0;

  return {
    incomePaise,
    expensePaise,
    transferPaise,
    netSavingsPaise,
    savingsRatePercent,
  };
}

export type BudgetStatus = "healthy" | "warning" | "exceeded";

export interface BudgetProgress {
  limitPaise: number;
  spentPaise: number;
  remainingPaise: number;
  /** Percentage of budget used, rounded to 1 decimal place */
  percentUsed: number;
  status: BudgetStatus;
}

export function calculateBudgetProgress(
  limitPaise: number,
  spentPaise: number
): BudgetProgress {
  const safeLimit = assertSafePaise(limitPaise, "limitPaise");
  const safeSpent = assertSafePaise(spentPaise, "spentPaise");

  if (safeLimit <= 0 || safeSpent < 0) {
    throw new RangeError("Budget limit must be > 0 and spent must be >= 0");
  }

  const remainingPaise = subtractPaise(safeLimit, safeSpent);
  const percentUsed = Math.round((safeSpent / safeLimit) * 1000) / 10;

  let status: BudgetStatus = "healthy";
  if (safeSpent > safeLimit) {
    status = "exceeded";
  } else if (percentUsed >= 80) {
    status = "warning";
  }

  return {
    limitPaise: safeLimit,
    spentPaise: safeSpent,
    remainingPaise,
    percentUsed,
    status,
  };
}

export interface GoalProgress {
  targetPaise: number;
  savedPaise: number;
  remainingPaise: number;
  /** Clamped 0..100, rounded to 1 decimal place */
  percentComplete: number;
  isCompleted: boolean;
}

export function calculateGoalProgress(
  targetPaise: number,
  savedPaise: number
): GoalProgress {
  const safeTarget = assertSafePaise(targetPaise, "targetPaise");
  const safeSaved = assertSafePaise(savedPaise, "savedPaise");

  if (safeTarget <= 0 || safeSaved < 0) {
    throw new RangeError("Goal target must be > 0 and saved must be >= 0");
  }

  const remainingPaise = Math.max(0, subtractPaise(safeTarget, safeSaved));
  const rawPercent = (safeSaved / safeTarget) * 100;
  const percentComplete = Math.min(100, Math.round(rawPercent * 10) / 10);

  return {
    targetPaise: safeTarget,
    savedPaise: safeSaved,
    remainingPaise,
    percentComplete,
    isCompleted: safeSaved >= safeTarget,
  };
}

export interface FiftyThirtyTwentySplit {
  needsPaise: number;
  wantsPaise: number;
  savingsPaise: number;
}

/**
 * Splits monthly take-home income into 50% Needs, 30% Wants, 20% Savings
 * with zero paise lost to rounding (savings absorbs any remainder).
 */
export function calculateFiftyThirtyTwenty(
  monthlyIncomePaise: number
): FiftyThirtyTwentySplit {
  const safeIncome = assertSafePaise(monthlyIncomePaise, "monthlyIncomePaise");
  if (safeIncome < 0) {
    throw new RangeError("monthlyIncomePaise must be non-negative");
  }

  const needsPaise = Math.floor((safeIncome * 50) / 100);
  const wantsPaise = Math.floor((safeIncome * 30) / 100);
  const savingsPaise = subtractPaise(
    safeIncome,
    addPaise(needsPaise, wantsPaise)
  );

  return { needsPaise, wantsPaise, savingsPaise };
}

export function calculateEmergencyFundTarget(
  monthlyEssentialsPaise: number,
  months = 6
): number {
  const safeEssentials = assertSafePaise(
    monthlyEssentialsPaise,
    "monthlyEssentialsPaise"
  );
  if (safeEssentials < 0) {
    throw new RangeError("monthlyEssentialsPaise must be non-negative");
  }
  if (!Number.isInteger(months) || months < 1 || months > 36) {
    throw new RangeError("months must be an integer between 1 and 36");
  }
  return assertSafePaise(safeEssentials * months, "emergencyTargetPaise");
}

export interface SipInput {
  monthlyInvestmentPaise: number;
  annualReturnPercent: number;
  years: number;
}

export interface SipProjection {
  totalInvestedPaise: number;
  estimatedReturnsPaise: number;
  totalValuePaise: number;
}

/**
 * Standard Indian monthly SIP future-value calculation (contributions at start of month).
 */
export function calculateSipProjection(input: SipInput): SipProjection {
  const monthlyPaise = assertSafePaise(
    input.monthlyInvestmentPaise,
    "monthlyInvestmentPaise"
  );
  if (monthlyPaise <= 0) {
    throw new RangeError("monthlyInvestmentPaise must be > 0");
  }
  if (
    !Number.isFinite(input.annualReturnPercent) ||
    input.annualReturnPercent < 0 ||
    input.annualReturnPercent > 50
  ) {
    throw new RangeError("annualReturnPercent must be between 0 and 50");
  }
  if (!Number.isInteger(input.years) || input.years < 1 || input.years > 50) {
    throw new RangeError("years must be an integer between 1 and 50");
  }

  const months = input.years * 12;
  const totalInvestedPaise = assertSafePaise(monthlyPaise * months, "totalInvestedPaise");

  if (input.annualReturnPercent === 0) {
    return {
      totalInvestedPaise,
      estimatedReturnsPaise: 0,
      totalValuePaise: totalInvestedPaise,
    };
  }

  const monthlyRate = input.annualReturnPercent / 100 / 12;
  const growthFactor = (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
  const futureValue = Math.round(monthlyPaise * growthFactor * (1 + monthlyRate));
  const totalValuePaise = assertSafePaise(futureValue, "totalValuePaise");
  const estimatedReturnsPaise = subtractPaise(totalValuePaise, totalInvestedPaise);

  return {
    totalInvestedPaise,
    estimatedReturnsPaise,
    totalValuePaise,
  };
}
