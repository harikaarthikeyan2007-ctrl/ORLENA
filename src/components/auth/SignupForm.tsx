"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { signupAction, type AuthActionState } from "@/app/auth/actions";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function SignupForm({ disabled }: { disabled: boolean }) {
  const [state, formAction, isPending] = useActionState(
    signupAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  if (state.status === "verify_email") {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
        <div className="flex items-center gap-2 font-semibold text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Confirm Your Email</span>
        </div>
        <p className="text-xs leading-relaxed text-ivory-300">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3.5 py-2.5 text-xs text-rose-400"
        >
          {state.message}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="signup-name"
          className="block text-xs font-medium text-ivory-300"
        >
          Full Name
        </label>
        <input
          id="signup-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          disabled={disabled || isPending}
          placeholder="Aarav Sharma"
          className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60 disabled:opacity-50"
        />
        {state.fieldErrors?.fullName ? (
          <p className="text-xs text-rose-400">{state.fieldErrors.fullName}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-email"
          className="block text-xs font-medium text-ivory-300"
        >
          Email Address
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={disabled || isPending}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60 disabled:opacity-50"
        />
        {state.fieldErrors?.email ? (
          <p className="text-xs text-rose-400">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-password"
          className="block text-xs font-medium text-ivory-300"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="signup-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            disabled={disabled || isPending}
            placeholder="Minimum 8 characters"
            className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 pr-10 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60 disabled:opacity-50"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-ivory-100"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {state.fieldErrors?.password ? (
          <p className="text-xs text-rose-400">{state.fieldErrors.password}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-confirm"
          className="block text-xs font-medium text-ivory-300"
        >
          Confirm Password
        </label>
        <input
          id="signup-confirm"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          disabled={disabled || isPending}
          placeholder="Re-enter password"
          className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-ivory-100 placeholder:text-slate-500 outline-none focus:border-gold-400/60 disabled:opacity-50"
        />
        {state.fieldErrors?.confirmPassword ? (
          <p className="text-xs text-rose-400">
            {state.fieldErrors.confirmPassword}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={disabled || isPending}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold-400/40 bg-gold-400/15 px-4 py-2.5 text-sm font-semibold text-gold-300 transition-colors hover:bg-gold-400/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Creating account…</span>
          </>
        ) : (
          <span>Create Account</span>
        )}
      </button>
    </form>
  );
}
