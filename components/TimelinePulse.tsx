"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { PyqQuestion, PyqYear } from "@/lib/types";

const YEARS: PyqYear[] = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

export function TimelinePulse({ questions }: { questions: PyqQuestion[] }) {
  const [hoveredYear, setHoveredYear] = useState<PyqYear | null>(null);

  const countByYear = new Map<PyqYear, number>();
  for (const y of YEARS) countByYear.set(y, 0);
  for (const q of questions) {
    countByYear.set(q.year, (countByYear.get(q.year) ?? 0) + 1);
  }

  const maxCount = Math.max(...Array.from(countByYear.values()), 1);
  const activeYear = hoveredYear ?? 2026;
  const activeQuestions = questions.filter((q) => q.year === activeYear);

  return (
    <section
      aria-label="2026 to 2019 Shift Pulse"
      className="border-b border-[var(--hairline)] py-8 sm:py-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Chronology &amp; Pattern Continuity
          </span>
          <h2 className="font-display-serif mt-1 text-2xl text-[var(--ink-primary)] sm:text-3xl">
            2026 &rarr; 2019 Shift Pulse
          </h2>
        </div>
        <p className="font-mono-tech text-xs text-[var(--ink-secondary)]">
          Hover or select a year to jump directly into its Vector Algebra shifts
        </p>
      </div>

      {/* 8-Year Interactive Pulse Grid */}
      <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {YEARS.map((yr) => {
          const count = countByYear.get(yr) ?? 0;
          const isSelected = activeYear === yr;
          const barPct = Math.max(18, Math.round((count / maxCount) * 100));

          return (
            <Link
              key={yr}
              href={`/mathematics/vector-algebra?year=${yr}`}
              onMouseEnter={() => setHoveredYear(yr)}
              onFocus={() => setHoveredYear(yr)}
              className={`snap-transition group flex flex-col justify-between rounded-lg border p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)] ${
                isSelected
                  ? "border-[var(--ink-primary)] bg-[var(--bg-plate)]"
                  : "border-[var(--hairline)] bg-[var(--bg-plate)]/55 hover:border-[var(--hairline-strong)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono-tech text-xs font-semibold ${
                    yr === 2026
                      ? "text-[var(--accent-vermilion)]"
                      : "text-[var(--ink-primary)]"
                  }`}
                >
                  {yr}
                </span>
                <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  {count}Q
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-well)]">
                <div
                  className={`snap-transition h-full rounded-full ${
                    isSelected
                      ? "bg-[var(--accent-cobalt)]"
                      : "bg-[var(--ink-primary)]/45 group-hover:bg-[var(--accent-cobalt)]"
                  }`}
                  style={{ width: `${barPct}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quiet Live Year Summary */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
        <span>
          <strong className="font-mono-tech font-semibold text-[var(--ink-primary)]">
            {activeYear}:
          </strong>{" "}
          {activeQuestions.length} verified Vector Algebra PYQ
          {activeQuestions.length === 1 ? "" : "s"} &mdash;{" "}
          {activeQuestions
            .slice(0, 3)
            .map((q) => q.subtopic)
            .join(" · ")}
        </span>
        <Link
          href={`/mathematics/vector-algebra?year=${activeYear}`}
          className="font-mono-tech text-[11px] font-medium text-[var(--accent-cobalt)] hover:underline"
        >
          Filter {activeYear} &rarr;
        </Link>
      </div>
    </section>
  );
}
