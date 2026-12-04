import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-obsidian-900 px-6 py-10 text-ivory-100 sm:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]"
      />

      <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-400/40 bg-gold-400/10 text-sm font-semibold text-gold-300">
            O
          </span>
          <span className="text-base font-semibold tracking-[0.24em] text-ivory-100">
            ORLENA
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-medium text-ivory-300 hover:text-gold-300 transition-colors"
          >
            Sign In
          </Link>
          <Badge variant="emerald">Cloud Ledger · RLS Protected</Badge>
        </div>
      </header>

      <main className="relative mx-auto my-16 w-full max-w-5xl space-y-12">
        <div className="max-w-3xl space-y-6">
          <Badge variant="gold">Personal Finance &amp; Literacy for India</Badge>
          <h1 className="text-4xl font-semibold tracking-tight text-ivory-100 sm:text-5xl lg:text-6xl">
            Quiet precision for every rupee you earn, save, and invest.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            ORLENA pairs an integer-paise financial ledger with beginner-friendly
            Indian money education—protected by individual authentication and
            row-level database security.
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold-400/40 bg-gold-400/15 px-6 py-3 text-sm font-semibold text-gold-300 transition-colors hover:bg-gold-400/25"
            >
              <span>Sign In to Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-obsidian-700 bg-obsidian-850 px-6 py-3 text-sm font-medium text-ivory-300 transition-colors hover:border-gold-400/30 hover:text-ivory-100"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-obsidian-700/80 bg-obsidian-850/80 p-5">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h2 className="mt-3 text-sm font-semibold text-ivory-100">
              Integer-Paise Accuracy
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              All balances, transfers, and budgets compute in integer paise (₹1
              = 100 paise), eliminating floating-point rounding drift.
            </p>
          </div>
          <div className="rounded-2xl border border-obsidian-700/80 bg-obsidian-850/80 p-5">
            <Sparkles className="h-5 w-5 text-gold-400" />
            <h2 className="mt-3 text-sm font-semibold text-ivory-100">
              Private Row-Level Security
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Individual Supabase authentication and PostgreSQL RLS ensure your
              financial records remain accessible only to you.
            </p>
          </div>
          <div className="rounded-2xl border border-obsidian-700/80 bg-obsidian-850/80 p-5">
            <BookOpen className="h-5 w-5 text-emerald-400" />
            <h2 className="mt-3 text-sm font-semibold text-ivory-100">
              Built for Indian Beginners
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Practical lessons covering 50/30/20 salaries, UPI safety,
              emergency buffers, and disciplined SIP investing.
            </p>
          </div>
        </section>
      </main>

      <footer className="relative mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 border-t border-obsidian-700/60 pt-6 text-xs text-slate-500">
        <span>ORLENA · Individual Personal Finance</span>
        <span>Supabase Auth + PostgreSQL RLS</span>
      </footer>
    </div>
  );
}
