import { Suspense } from "react";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SurfaceCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { QuickCalculators } from "@/components/learn/QuickCalculators";
import { PREVIEW_EDUCATION_MODULES } from "@/lib/preview-data";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";

async function LearnContent() {
  await requireAuthenticatedUser();

  return (
    <>
      <QuickCalculators />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-gold-400" />
          <h2 className="text-base font-semibold text-ivory-100">
            Foundational Modules (Educational Curriculum)
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PREVIEW_EDUCATION_MODULES.map((mod) => (
            <SurfaceCard key={mod.id}>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="gold">{mod.category}</Badge>
                <span className="text-xs text-slate-400">
                  {mod.readMinutes} min read
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-ivory-100">
                {mod.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-ivory-300">
                {mod.subtitle}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                {mod.summary}
              </p>

              <ul className="mt-4 space-y-1.5 border-t border-obsidian-700/60 pt-3">
                {mod.keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-xs text-ivory-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </SurfaceCard>
          ))}
        </div>
      </section>
    </>
  );
}

export default function LearnPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Financial Academy"
        description="Beginner-friendly Indian personal finance lessons and interactive calculators—optional Gemini AI tutor arrives in a later phase."
        badgeText="India Curriculum"
      />

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-obsidian-700/60 bg-obsidian-850/70" />
        }
      >
        <LearnContent />
      </Suspense>
    </div>
  );
}
