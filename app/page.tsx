import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MastheadHero } from "@/components/MastheadHero";
import { TimelinePulse } from "@/components/TimelinePulse";
import { VECTOR_ALGEBRA_QUESTIONS } from "@/data/math/vector-algebra";
import { CHEMISTRY_CHAPTERS, MATH_CHAPTERS } from "@/data/subjects";
import type { ChapterCatalogEntry } from "@/lib/types";

function ChapterIndexRow({ entry }: { entry: ChapterCatalogEntry }) {
  const isReady = entry.status === "ready";
  const href = `/${entry.subject}/${entry.slug}`;

  const content = (
    <div
      className={`snap-transition flex flex-col justify-between gap-4 border-b border-[var(--hairline)] py-4 sm:flex-row sm:items-center ${
        isReady
          ? "group cursor-pointer hover:bg-[var(--bg-plate)]/70 sm:px-3 sm:-mx-3 rounded-lg"
          : "opacity-75"
      }`}
    >
      <div className="flex items-baseline gap-4 min-w-0">
        <span
          className={`font-mono-tech shrink-0 text-xs font-semibold ${
            isReady
              ? "text-[var(--accent-cobalt)]"
              : "text-[var(--ink-muted)]"
          }`}
        >
          {entry.indexNumber}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display-serif text-xl leading-snug text-[var(--ink-primary)] sm:text-2xl">
              {entry.name}
            </h3>
            {entry.branch && (
              <span className="font-mono-tech rounded bg-[var(--bg-well)] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                {entry.branch}
              </span>
            )}
            {isReady ? (
              <span className="font-mono-tech rounded bg-[var(--accent-emerald-soft)] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                Live · 30 Core + 10 Extended
              </span>
            ) : (
              <span className="font-mono-tech rounded border border-[var(--hairline)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Queued
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {entry.syllabusNote}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4 pl-8 sm:pl-0">
        <span className="font-mono-tech hidden text-[11px] text-[var(--ink-muted)] md:inline">
          {entry.keyPatterns.slice(0, 2).join(" · ")}
        </span>
        {isReady ? (
          <span className="snap-transition inline-flex items-center gap-1 rounded-md bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-white group-hover:bg-[var(--accent-cobalt)]">
            <span>Solve</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        ) : (
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            30 PYQs target
          </span>
        )}
      </div>
    </div>
  );

  if (isReady) {
    return (
      <Link href={href} className="block focus:outline-none">
        {content}
      </Link>
    );
  }
  return content;
}

export default function HomePage() {
  const coreCount = VECTOR_ALGEBRA_QUESTIONS.filter(
    (q) => q.tier === "core-30"
  ).length;
  const diagramCount = VECTOR_ALGEBRA_QUESTIONS.filter((q) =>
    Boolean(q.diagram)
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-8">
      <MastheadHero
        totalQuestions={VECTOR_ALGEBRA_QUESTIONS.length}
        coreCount={coreCount}
        diagramCount={diagramCount}
      />

      <TimelinePulse questions={VECTOR_ALGEBRA_QUESTIONS} />

      {/* Mathematics Chapter Folio Index */}
      <section id="mathematics" className="py-10 sm:py-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline-strong)] pb-3">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Section I · JEE Main 2027 Syllabus
            </span>
            <h2 className="font-display-serif mt-1 text-3xl text-[var(--ink-primary)]">
              Mathematics Index
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[var(--ink-secondary)]">
            Planes &amp; Triple Products excluded per NTA 2027
          </span>
        </div>

        <div className="mt-2">
          {MATH_CHAPTERS.map((entry) => (
            <ChapterIndexRow key={entry.slug} entry={entry} />
          ))}
        </div>
      </section>

      {/* Chemistry Chapter Folio Index */}
      <section id="chemistry" className="border-t border-[var(--hairline)] py-10 sm:py-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline-strong)] pb-3">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Section II · Physical, Organic &amp; Inorganic
            </span>
            <h2 className="font-display-serif mt-1 text-3xl text-[var(--ink-primary)]">
              Chemistry Index
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[var(--ink-secondary)]">
            Deleted NCERT units excluded (s-Block, Metallurgy, Polymers, etc.)
          </span>
        </div>

        <div className="mt-2">
          {CHEMISTRY_CHAPTERS.map((entry) => (
            <ChapterIndexRow key={entry.slug} entry={entry} />
          ))}
        </div>
      </section>
    </div>
  );
}
