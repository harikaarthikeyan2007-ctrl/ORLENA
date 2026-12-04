import { Suspense } from "react";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { SignupForm } from "@/components/auth/SignupForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthFormShell
      title="Create your ledger"
      subtitle="Private, integer-paise financial tracking for individual users."
      footerText="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
      setupMissing={!configured}
    >
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl bg-obsidian-900/60" />
        }
      >
        <SignupForm disabled={!configured} />
      </Suspense>
    </AuthFormShell>
  );
}
