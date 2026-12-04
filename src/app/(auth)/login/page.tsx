import { Suspense } from "react";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthFormShell
      title="Welcome back"
      subtitle="Sign in to access your private ORLENA ledger."
      footerText="New to ORLENA?"
      footerLinkLabel="Create an account"
      footerLinkHref="/signup"
      setupMissing={!configured}
    >
      <Suspense
        fallback={
          <div className="h-52 animate-pulse rounded-xl bg-obsidian-900/60" />
        }
      >
        <LoginForm disabled={!configured} />
      </Suspense>
    </AuthFormShell>
  );
}
