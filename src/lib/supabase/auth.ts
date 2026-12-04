import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  fullName: string | null;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : null;

  return {
    id: user.id,
    email: user.email ?? null,
    fullName: metaName && metaName.length > 0 ? metaName : null,
  };
}

export async function requireAuthenticatedUser(): Promise<AuthenticatedUser> {
  await connection();

  if (!isSupabaseConfigured()) {
    redirect("/login?setup=missing-env");
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  return user;
}
