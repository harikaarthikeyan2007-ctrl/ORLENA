"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import {
  createAccountSchema,
  createBudgetSchema,
  createGoalContributionSchema,
  createSavingsGoalSchema,
  createTransactionSchema,
} from "@/lib/validators";

export interface ActionResult {
  ok: boolean;
  message: string;
}

function revalidateFinanceRoutes() {
  revalidatePath("/dashboard");
  revalidatePath("/accounts");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/goals");
  revalidatePath("/reports");
}

function firstZodError(issues: readonly { message: string }[]): string {
  return issues[0]?.message ?? "Please check your input and try again.";
}

export async function createAccountAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireAuthenticatedUser();
  const parsed = createAccountSchema.safeParse({
    name: formData.get("name") ?? "",
    institution: formData.get("institution") ?? "",
    type: formData.get("type") ?? "bank",
    openingBalancePaise: formData.get("openingBalance") ?? "0",
    lastFourDigits: formData.get("lastFourDigits") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("accounts").insert({
    user_id: user.id,
    name: parsed.data.name,
    institution: parsed.data.institution,
    type: parsed.data.type,
    balance_paise: parsed.data.openingBalancePaise,
    last_four_digits: parsed.data.lastFourDigits || null,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Account added." };
}

export async function archiveAccountAction(accountId: string): Promise<ActionResult> {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("accounts")
    .update({ is_archived: true })
    .eq("id", accountId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Account archived." };
}

export async function createTransactionAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  await requireAuthenticatedUser();

  const type = String(formData.get("type") ?? "expense");
  const parsed = createTransactionSchema.safeParse({
    title: formData.get("title") ?? "",
    type,
    amountPaise: formData.get("amount") ?? "",
    category:
      type === "transfer"
        ? (formData.get("category") || "Transfer")
        : (formData.get("category") ?? ""),
    accountId: formData.get("accountId") ?? "",
    toAccountId:
      type === "transfer" ? String(formData.get("toAccountId") ?? "") : undefined,
    date: formData.get("date") ?? "",
    note: String(formData.get("note") ?? "").trim() || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_transaction_and_update_balances", {
    p_title: parsed.data.title,
    p_type: parsed.data.type,
    p_amount_paise: parsed.data.amountPaise,
    p_category: parsed.data.category,
    p_account_id: parsed.data.accountId,
    p_occurred_on: parsed.data.date,
    p_to_account_id: parsed.data.toAccountId ?? null,
    p_note: parsed.data.note ?? null,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Transaction recorded and balance updated." };
}

export async function deleteTransactionAction(
  transactionId: string
): Promise<ActionResult> {
  await requireAuthenticatedUser();
  const supabase = await createClient();

  const { error } = await supabase.rpc("delete_transaction_and_revert_balances", {
    p_transaction_id: transactionId,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Transaction deleted and balance reverted." };
}

export async function createBudgetAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireAuthenticatedUser();
  const parsed = createBudgetSchema.safeParse({
    category: formData.get("category") ?? "",
    month: formData.get("month") ?? "",
    limitPaise: formData.get("limit") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("budgets").upsert(
    {
      user_id: user.id,
      category: parsed.data.category,
      month: parsed.data.month,
      limit_paise: parsed.data.limitPaise,
    },
    { onConflict: "user_id,category,month" }
  );

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Monthly budget saved." };
}

export async function deleteBudgetAction(budgetId: string): Promise<ActionResult> {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", budgetId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Budget removed." };
}

export async function createSavingsGoalAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireAuthenticatedUser();
  const parsed = createSavingsGoalSchema.safeParse({
    name: formData.get("name") ?? "",
    category: formData.get("category") ?? "emergency",
    targetPaise: formData.get("target") ?? "",
    savedPaise: formData.get("saved") || "0",
    targetDate: formData.get("targetDate") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("savings_goals").insert({
    user_id: user.id,
    name: parsed.data.name,
    category: parsed.data.category,
    target_paise: parsed.data.targetPaise,
    target_date: parsed.data.targetDate || null,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Savings goal created." };
}

export async function recordGoalContributionAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  await requireAuthenticatedUser();
  const parsed = createGoalContributionSchema.safeParse({
    goalId: formData.get("goalId") ?? "",
    amountPaise: formData.get("amount") ?? "",
    contributedOn: formData.get("contributedOn") ?? "",
    accountId: formData.get("accountId") ?? "",
    note: String(formData.get("note") ?? "").trim() || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error.issues) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_goal_contribution", {
    p_goal_id: parsed.data.goalId,
    p_amount_paise: parsed.data.amountPaise,
    p_contributed_on: parsed.data.contributedOn,
    p_account_id: parsed.data.accountId || null,
    p_note: parsed.data.note ?? null,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return {
    ok: true,
    message: "Goal progress updated (account balances unchanged).",
  };
}

export async function deleteGoalContributionAction(
  contributionId: string
): Promise<ActionResult> {
  await requireAuthenticatedUser();
  const supabase = await createClient();

  const { error } = await supabase.rpc("delete_goal_contribution", {
    p_contribution_id: contributionId,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidateFinanceRoutes();
  return { ok: true, message: "Contribution removed." };
}
