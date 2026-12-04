export type AccountType =
  | "bank"
  | "upi_wallet"
  | "cash"
  | "investment"
  | "credit_card"
  | "loan";

/**
 * Financial account representation.
 * For asset accounts (bank, upi_wallet, cash, investment), balancePaise represents available funds.
 * For liability accounts (credit_card, loan), balancePaise represents outstanding debt owed.
 */
export interface Account {
  id: string;
  name: string;
  institution: string;
  type: AccountType;
  /** Integer amount in paise (1 INR = 100 paise) */
  balancePaise: number;
  lastFourDigits?: string;
}

export type TransactionType = "income" | "expense" | "transfer";

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  /** Positive integer amount in paise */
  amountPaise: number;
  category: string;
  accountId: string;
  toAccountId?: string;
  /** ISO calendar date YYYY-MM-DD */
  date: string;
  note?: string;
}

export interface MonthlyBudget {
  id: string;
  category: string;
  /** Month key YYYY-MM */
  month: string;
  limitPaise: number;
  spentPaise: number;
}

export type GoalCategory =
  | "emergency"
  | "investment"
  | "purchase"
  | "education"
  | "travel";

export interface SavingsGoal {
  id: string;
  name: string;
  category: GoalCategory;
  targetPaise: number;
  savedPaise: number;
  targetDate?: string;
}

export interface GoalContribution {
  id: string;
  goalId: string;
  accountId?: string;
  amountPaise: number;
  contributedOn: string;
  note?: string;
}

export interface UserProfile {
  id: string;
  fullName: string | null;
  currencyCode: "INR";
}

export interface EducationModule {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "Budgeting" | "Safety" | "Investing" | "Tax & Retirement";
  readMinutes: number;
  keyTakeaways: string[];
  summary: string;
}
