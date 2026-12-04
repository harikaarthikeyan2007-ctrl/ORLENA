import { z } from "zod";
import { parseRupeesToPaise } from "@/lib/money";

export const accountTypeSchema = z.enum([
  "bank",
  "upi_wallet",
  "cash",
  "investment",
  "credit_card",
  "loan",
]);

export const transactionTypeSchema = z.enum(["income", "expense", "transfer"]);

/**
 * Validates a Rupee input string and transforms it to integer paise.
 * By default requires a positive (> 0) monetary amount.
 */
export function rupeeAmountSchema(options: { allowZero?: boolean } = {}) {
  const { allowZero = false } = options;
  return z
    .string()
    .trim()
    .min(1, "Amount is required")
    .transform((val, ctx) => {
      try {
        const paise = parseRupeesToPaise(val);
        if (allowZero ? paise < 0 : paise <= 0) {
          ctx.addIssue({
            code: "custom",
            message: allowZero
              ? "Amount cannot be negative"
              : "Amount must be greater than ₹0.00",
          });
          return z.NEVER;
        }
        return paise;
      } catch (error) {
        ctx.addIssue({
          code: "custom",
          message:
            error instanceof Error ? error.message : "Invalid rupee amount",
        });
        return z.NEVER;
      }
    });
}

export const createAccountSchema = z.object({
  name: z.string().trim().min(2, "Account name is too short").max(60),
  institution: z.string().trim().min(2, "Institution name is required").max(60),
  type: accountTypeSchema,
  openingBalancePaise: rupeeAmountSchema({ allowZero: true }),
  lastFourDigits: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Must be 4 digits")
    .optional()
    .or(z.literal("")),
});

export const createTransactionSchema = z
  .object({
    title: z.string().trim().min(2, "Description is too short").max(80),
    type: transactionTypeSchema,
    amountPaise: rupeeAmountSchema({ allowZero: false }),
    category: z.string().trim().min(2, "Category is required").max(40),
    accountId: z.string().trim().min(1, "Source account is required"),
    toAccountId: z.string().trim().optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
    note: z.string().trim().max(240).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "transfer") {
      if (!data.toAccountId) {
        ctx.addIssue({
          code: "custom",
          path: ["toAccountId"],
          message: "Destination account is required for transfers",
        });
      } else if (data.toAccountId === data.accountId) {
        ctx.addIssue({
          code: "custom",
          path: ["toAccountId"],
          message: "Source and destination accounts must be different",
        });
      }
    }
  });

export const createBudgetSchema = z.object({
  category: z.string().trim().min(2, "Category is required").max(40),
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format"),
  limitPaise: rupeeAmountSchema({ allowZero: false }),
});

export const createSavingsGoalSchema = z.object({
  name: z.string().trim().min(2, "Goal name is too short").max(60),
  category: z.enum(["emergency", "investment", "purchase", "education", "travel"]),
  targetPaise: rupeeAmountSchema({ allowZero: false }),
  savedPaise: rupeeAmountSchema({ allowZero: true }),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Target date must be in YYYY-MM-DD format")
    .optional()
    .or(z.literal("")),
});

export const createGoalContributionSchema = z.object({
  goalId: z.string().uuid("Select a valid savings goal"),
  amountPaise: rupeeAmountSchema({ allowZero: false }),
  contributedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  accountId: z.string().uuid().optional().or(z.literal("")),
  note: z.string().trim().max(240).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name")
      .max(80, "Name is too long"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Use at least 8 characters for your password")
      .max(72, "Password is too long"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
