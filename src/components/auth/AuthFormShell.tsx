import Link from "next/link";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  setupMissing: boolean;
  children: ReactNode;
}

export function AuthFormShell({
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  setupMissing,
  children,
}: AuthFormShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-obsidian-900 px-4 py-12 text-ivory-100 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-32 h-80 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/40 bg-gold-400/10 text-sm font-semibold text-gold-300">
              O
            </span>
            <span className="text-lg font-semibold tracking-[0.24em] text-ivory-100">
              ORLENA
            </span>
          </Link>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ivory-100">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
        </div>

        {setupMissing ? (
          <div className="rounded-2xl border border-gold-400/35 bg-gold-400/10 p-4 text-xs leading-relaxed text-gold-300">
            <p className="font-semibold">Local Supabase Setup Required</p>
            <p className="mt-1 text-ivory-300">
              Create <code className="rounded bg-obsidian-950 px-1.5 py-0.5">.env.local</code>{" "}
              in the project root with{" "}
              <code className="rounded bg-obsidian-950 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="rounded bg-obsidian-950 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>,
              then restart your dev server.
            </p>
          </div>
        ) : null}

        <div className="rounded-2xl border border-obsidian-700/80 bg-obsidian-850/90 p-6 shadow-2xl shadow-black/40">
          {children}
        </div>

        <div className="space-y-3 text-center text-xs text-slate-400">
          <p>
            {footerText}{" "}
            <Link
              href={footerLinkHref}
              className="font-semibold text-gold-300 hover:underline"
            >
              {footerLinkLabel}
            </Link>
          </p>
          <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Protected by Supabase Auth &amp; Row-Level Security</span>
          </p>
        </div>
      </div>
    </div>
  );
}
