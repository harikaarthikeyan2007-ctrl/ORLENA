"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction, type AuthActionState } from "@/app/auth/actions";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function LoginForm({ disabled }: { disabled: boolean }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";
  const callbackError = searchParams.get("error") === "auth-callback";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />

      {callbackError && state.status === "idle" ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3.5 py-2.5 text-xs text-rose-400">
          Email verification link was invalid or expired. Please sign in or request a new link.
        </div>
      ) : null}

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
          htmlFor="login-email"
          className="block text-xs font-medium text-ivory-300"
        >
          Email Address
        </label>
        <input
          id="login-email"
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
          htmlFor="login-password"
          className="block text-xs font-medium text-ivory-300"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={disabled || isPending}
            placeholder="••••••••"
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

      <button
        type="submit"
        disabled={disabled || isPending}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold-400/40 bg-gold-400/15 px-4 py-2.5 text-sm font-semibold text-gold-300 transition-colors hover:bg-gold-400/25 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Signing in…</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>
    </form>
  );
}
