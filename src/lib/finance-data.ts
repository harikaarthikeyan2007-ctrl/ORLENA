import "server-only";

import { computeBudgetSpentByCategory } from "@/lib/calculations";
import { assertSafePaise } from "@/lib/money";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  Account,
  AccountType,
  GoalCategory,
  GoalContribution,
  MonthlyBudget,
  SavingsGoal,
  Transaction,
  TransactionType,
} from "@/types/finance";

function toSafePaise(raw: number | string, label: string): number {
  const num = typeof raw === "string" ? Number(raw) : raw;
  return assertSafePaise(num, label);
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export async function getUserAccounts(includeArchived = false): Promise<Account[]> {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  let query = supabase
    .from("accounts")
    .select("id, name, institution, type, balance_paise, last_four_digits, is_archived")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!includeArchived) {
    query = query.eq("is_archived", false);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load accounts: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    institution: row.institution as string,
    type: row.type as AccountType,
    balancePaise: toSafePaise(row.balance_paise as number | string, "balance_paise"),
    lastFourDigits: (row.last_four_digits as string | null) ?? undefined,
  }));
}

export async function getUserTransactions(options?: {
  limit?: number;
  month?: string;
}): Promise<Transaction[]> {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  let query = supabase
    .from("transactions")
    .select("id, title, type, amount_paise, category, account_id, to_account_id, occurred_on, note")
    .eq("user_id", user.id)
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false });

  if (options?.month) {
    const [y, m] = options.month.split("-").map(Number);
    const startDate = `${options.month}-01`;
    const nextMonthDate = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
    query = query.gte("occurred_on", startDate).lt("occurred_on", nextMonthDate);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load transactions: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id as string,
    title: row.title as string,
    type: row.type as TransactionType,
    amountPaise: toSafePaise(row.amount_paise as number | string, "amount_paise"),
    category: row.category as string,
    accountId: row.account_id as string,
    toAccountId: (row.to_account_id as string | null) ?? undefined,
    date: row.occurred_on as string,
    note: (row.note as string | null) ?? undefined,
  }));
}

export async function getUserBudgets(month?: string): Promise<MonthlyBudget[]> {
  const user = await requireAuthenticatedUser();
  const targetMonth = month ?? getCurrentMonthKey();
  const supabase = await createClient();

  const [budgetsResult, monthTransactions] = await Promise.all([
    supabase
      .from("budgets")
      .select("id, category, month, limit_paise")
      .eq("user_id", user.id)
      .eq("month", targetMonth)
      .order("category", { ascending: true }),
    getUserTransactions({ month: targetMonth }),
  ]);

  if (budgetsResult.error) {
    throw new Error(`Failed to load budgets: ${budgetsResult.error.message}`);
  }

  const spentMap = computeBudgetSpentByCategory(monthTransactions, targetMonth);

  return (budgetsResult.data ?? []).map((row) => {
    const category = row.category as string;
    return {
      id: row.id as string,
      category,
      month: row.month as string,
      limitPaise: toSafePaise(row.limit_paise as number | string, "limit_paise"),
      spentPaise: spentMap.get(category.trim().toLowerCase()) ?? 0,
    };
  });
}

export async function getUserGoalsWithContributions(): Promise<{
  goals: SavingsGoal[];
  contributions: GoalContribution[];
}> {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const [goalsRes, contribRes] = await Promise.all([
    supabase
      .from("savings_goals")
      .select("id, name, category, target_paise, saved_paise, target_date")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("goal_contributions")
      .select("id, goal_id, account_id, amount_paise, contributed_on, note")
      .eq("user_id", user.id)
      .order("contributed_on", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (goalsRes.error) {
    throw new Error(`Failed to load savings goals: ${goalsRes.error.message}`);
  }
  if (contribRes.error) {
    throw new Error(`Failed to load goal contributions: ${contribRes.error.message}`);
  }

  const goals: SavingsGoal[] = (goalsRes.data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    category: row.category as GoalCategory,
    targetPaise: toSafePaise(row.target_paise as number | string, "target_paise"),
    savedPaise: toSafePaise(row.saved_paise as number | string, "saved_paise"),
    targetDate: (row.target_date as string | null) ?? undefined,
  }));

  const contributions: GoalContribution[] = (contribRes.data ?? []).map((row) => ({
    id: row.id as string,
    goalId: row.goal_id as string,
    accountId: (row.account_id as string | null) ?? undefined,
    amountPaise: toSafePaise(row.amount_paise as number | string, "amount_paise"),
    contributedOn: row.contributed_on as string,
    note: (row.note as string | null) ?? undefined,
  }));

  return { goals, contributions };
}
