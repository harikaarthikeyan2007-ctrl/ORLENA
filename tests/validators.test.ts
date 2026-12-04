import { describe, expect, it } from "vitest";
import {
  createAccountSchema,
  createBudgetSchema,
  createGoalContributionSchema,
  createSavingsGoalSchema,
  createTransactionSchema,
  loginSchema,
  signupSchema,
} from "@/lib/validators";

describe("financial input validators", () => {
  it("validates and transforms account opening balance to integer paise", () => {
    const result = createAccountSchema.safeParse({
      name: "Primary Savings",
      institution: "HDFC Bank",
      type: "bank",
      openingBalancePaise: "1,50,000.75",
      lastFourDigits: "4821",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.openingBalancePaise).toBe(15000075);
    }
  });

  it("rejects zero/negative transaction amounts and invalid transfers", () => {
    const zeroTx = createTransactionSchema.safeParse({
      title: "Coffee",
      type: "expense",
      amountPaise: "0.00",
      category: "Dining",
      accountId: "acc-1",
      date: "2026-12-04",
    });
    expect(zeroTx.success).toBe(false);

    const sameAccountTransfer = createTransactionSchema.safeParse({
      title: "Self Transfer",
      type: "transfer",
      amountPaise: "5000",
      category: "Transfer",
      accountId: "acc-1",
      toAccountId: "acc-1",
      date: "2026-12-04",
    });
    expect(sameAccountTransfer.success).toBe(false);
  });

  it("validates budget month format and savings goals", () => {
    const badBudget = createBudgetSchema.safeParse({
      category: "Groceries",
      month: "2026-13",
      limitPaise: "5000",
    });
    expect(badBudget.success).toBe(false);

    const goodGoal = createSavingsGoalSchema.safeParse({
      name: "Emergency Reserve",
      category: "emergency",
      targetPaise: "300000",
      savedPaise: "0",
      targetDate: "2027-06-01",
    });
    expect(goodGoal.success).toBe(true);
  });

  it("validates goal contributions and auth schemas", () => {
    const validContrib = createGoalContributionSchema.safeParse({
      goalId: "550e8400-e29b-41d4-a716-446655440000",
      amountPaise: "2500.50",
      contributedOn: "2026-12-04",
      accountId: "",
    });
    expect(validContrib.success).toBe(true);
    if (validContrib.success) {
      expect(validContrib.data.amountPaise).toBe(250050);
    }

    const badSignup = signupSchema.safeParse({
      fullName: "Aarav",
      email: "aarav@example.com",
      password: "Password123",
      confirmPassword: "Mismatch123",
    });
    expect(badSignup.success).toBe(false);

    const goodLogin = loginSchema.safeParse({
      email: "aarav@example.com",
      password: "Password123",
    });
    expect(goodLogin.success).toBe(true);
  });
});
