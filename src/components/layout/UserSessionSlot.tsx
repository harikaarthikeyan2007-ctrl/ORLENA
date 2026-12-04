import { LogOut, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";

export async function UserSessionSlot() {
  const user = await requireAuthenticatedUser();
  const displayName = user.fullName ?? user.email ?? "ORLENA Member";

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span className="truncate">{displayName}</span>
        </div>
        {user.email && user.fullName ? (
          <p className="mt-0.5 truncate text-[11px] text-slate-400">
            {user.email}
          </p>
        ) : null}
      </div>

      <form action={logoutAction}>
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-xs font-medium text-ivory-300 transition-colors hover:border-gold-400/35 hover:text-gold-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </form>
    </div>
  );
}
