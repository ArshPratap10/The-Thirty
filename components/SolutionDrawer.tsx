"use client";

import React from "react";
import { ArrowUpRight, CheckCircle2, Lightbulb, AlertTriangle } from "lucide-react";
import { RichMathText } from "@/components/MathRenderer";
import type { PyqQuestion } from "@/lib/types";

interface SolutionDrawerProps {
  question: PyqQuestion;
  isOpen: boolean;
  relatedLookup: Map<string, PyqQuestion>;
  onJumpToQuestion?: (id: string) => void;
}

export function SolutionDrawer({
  question,
  isOpen,
  relatedLookup,
  onJumpToQuestion,
}: SolutionDrawerProps) {
  const { solution } = question;
  const relatedItems = (question.relatedIds ?? [])
    .map((rid) => relatedLookup.get(rid))
    .filter((item): item is PyqQuestion => Boolean(item));

  return (
    <div
      className="unfold-grid border-t border-[var(--hairline)] bg-[var(--bg-well)]/55"
      data-open={isOpen ? "true" : "false"}
      aria-hidden={!isOpen}
    >
      <div className="unfold-inner">
        <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
          {/* Answer Seal */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-emerald-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-emerald)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Official Answer
              </span>
              <span className="text-sm font-semibold text-[var(--ink-primary)]">
                <RichMathText text={solution.answerDisplay} />
              </span>
            </div>
            <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
              {question.shiftLabel}
            </span>
          </div>

          {/* Step-by-Step Solution */}
          <div>
            <h4 className="font-mono-tech mb-2.5 text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Step-by-Step Derivation
            </h4>
            <ol className="space-y-2.5 text-[14.5px] leading-[1.68] text-[var(--ink-primary)]">
              {solution.stepsLatex.map((step, idx) => (
                <li key={idx} className="flex items-baseline gap-3">
                  <span className="font-mono-tech mt-0.5 shrink-0 text-[11px] font-medium text-[var(--ink-muted)]">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <div className="min-w-0 flex-1 overflow-x-auto">
                    <RichMathText text={step} />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Pedagogical Core + Trap Notes */}
          <div className="grid gap-3 sm:grid-cols-1">
            <div className="rounded-r-lg border-l-2 border-[var(--accent-cobalt)] bg-[var(--bg-plate)]/80 px-4 py-3">
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-cobalt)]">
                <Lightbulb className="h-3.5 w-3.5" />
                What This Question Teaches
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                <RichMathText text={solution.whatThisTeaches} />
              </p>
            </div>

            {solution.commonTrap && (
              <div className="rounded-r-lg border-l-2 border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)]/50 px-4 py-2.5">
                <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-vermilion)]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Exam Hall Trap
                </div>
                <p className="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text={solution.commonTrap} />
                </p>
              </div>
            )}
          </div>

          {/* Repeated Pattern Lineage Links */}
          {relatedItems.length > 0 && (
            <div className="border-t border-[var(--hairline)] pt-3.5">
              <div className="font-mono-tech mb-2 text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Same Pattern Asked Across 2019–2026
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedItems.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onJumpToQuestion?.(rel.id);
                    }}
                    className="snap-transition inline-flex items-center gap-1 rounded-md border border-[var(--hairline-strong)] bg-[var(--bg-plate)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-cobalt)] hover:text-[var(--accent-cobalt)] cursor-pointer"
                  >
                    <span className="font-mono-tech">{rel.shiftLabel}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
