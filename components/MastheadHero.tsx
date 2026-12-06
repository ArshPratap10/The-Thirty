import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function MastheadHero({
  totalQuestions,
  coreCount,
  diagramCount,
}: {
  totalQuestions: number;
  coreCount: number;
  diagramCount: number;
}) {
  return (
    <section className="border-b border-[var(--hairline)] pb-10 pt-8 sm:pb-14 sm:pt-12">
      {/* Hairline Archival Stamp */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-3">
        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)] sm:text-[11px] sm:tracking-[0.18em]">
          Math &amp; Chemistry &middot; 2026 &rarr; 2019
        </span>
        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-vermilion)] sm:text-[11px] sm:tracking-[0.16em]">
          JEE Main 2027 Syllabus
        </span>
      </div>

      {/* Viewport-Wide Monumental Poster Display Typography (>=10:1 over 15px body) */}
      <div className="mt-5 sm:mt-8">
        <h1 className="font-display-serif text-[clamp(4.75rem,13.5vw,12rem)] leading-[0.88] tracking-[-0.03em] text-[var(--ink-primary)]">
          The <span className="italic font-normal">Thirty</span>
        </h1>
      </div>

      {/* Editorial Ledger Beneath Poster */}
      <div className="mt-7 grid gap-6 border-t border-[var(--hairline)] pt-6 lg:grid-cols-12 lg:items-end">
        <p className="max-w-xl text-[15px] leading-[1.68] text-[var(--ink-secondary)] lg:col-span-7">
          Thirty verbatim JEE Main PYQs per chapter—curated from{" "}
          <strong className="font-semibold text-[var(--ink-primary)]">
            2026 back to 2019
          </strong>{" "}
          to capture every repeated pattern and distinct concept without
          rewriting a word. Every question opens sealed like an exam paper;{" "}
          <span className="text-[var(--ink-primary)] underline decoration-[var(--accent-cobalt)]/45 underline-offset-4">
            click any problem to unfold the solution directly below it.
          </span>
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-5 lg:justify-end">
          <div className="flex items-center gap-5 font-mono-tech text-xs">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Core / Bank
              </div>
              <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                {coreCount} + {totalQuestions - coreCount}
              </div>
            </div>
            <div className="h-6 w-px bg-[var(--hairline)]" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Graphs / Figs
              </div>
              <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                {diagramCount} SVG
              </div>
            </div>
          </div>

          <Link
            href="/mathematics/vector-algebra"
            className="snap-transition inline-flex items-center gap-2 rounded-lg bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#23262b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)]"
          >
            <span>Open Vector Algebra</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
