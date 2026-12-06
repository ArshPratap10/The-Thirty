"use client";

import React, { useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  Repeat2,
} from "lucide-react";
import { RichMathText } from "@/components/MathRenderer";
import { PyqDiagramSvg } from "@/components/PyqDiagramSvg";
import { SolutionDrawer } from "@/components/SolutionDrawer";
import type { PedagogicalTag, PyqQuestion } from "@/lib/types";

const TAG_LABELS: Record<PedagogicalTag, string> = {
  "repeated-pattern": "Repeated Pattern",
  "concept-core": "Concept Core",
  "unique-approach": "Unique Twist",
  "multi-concept": "Multi-Concept",
  "graph-diagram": "Graph / Figure",
  "high-trap": "High Trap",
  "vector-equation": "Vector Eqn",
};

const FORMAT_LABELS: Record<PyqQuestion["format"], string> = {
  scq: "MCQ",
  numerical: "Numerical",
  statement: "Statement",
  "assertion-reason": "Assertion-Reason",
  "match-list": "Match List",
};

interface QuestionPlateProps {
  question: PyqQuestion;
  displayNumber: number;
  isOpen: boolean;
  isFocused?: boolean;
  selfCheckMode: boolean;
  isBookmarked: boolean;
  isMastered: boolean;
  relatedLookup: Map<string, PyqQuestion>;
  onToggleOpen: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onJumpToQuestion?: (id: string) => void;
}

export function QuestionPlate({
  question,
  displayNumber,
  isOpen,
  isFocused = false,
  selfCheckMode,
  isBookmarked,
  isMastered,
  relatedLookup,
  onToggleOpen,
  onToggleBookmark,
  onToggleMastered,
  onJumpToQuestion,
}: QuestionPlateProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [numericInput, setNumericInput] = useState("");
  const [numericSubmitted, setNumericSubmitted] = useState(false);

  const visibleTags = question.tags.slice(0, 2);
  const hasOptionResult = selfCheckMode && selectedOption !== null;
  const correctIdx = question.solution.correctOptionIndex;

  const handlePlateClick = () => {
    onToggleOpen(question.id);
  };

  const handleOptionPick = (e: React.MouseEvent, idx: number) => {
    if (!selfCheckMode) {
      return; // Let parent plate click toggle unfold cleanly in Study Mode
    }
    e.stopPropagation();
    setSelectedOption(idx);
    if (!isOpen) {
      onToggleOpen(question.id);
    }
  };

  const handleNumericalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!numericInput.trim()) return;
    setNumericSubmitted(true);
    if (!isOpen) {
      onToggleOpen(question.id);
    }
  };

  const isNumericalCorrect =
    numericSubmitted &&
    question.solution.correctNumerical !== undefined &&
    numericInput.trim() === question.solution.correctNumerical.trim();

  return (
    <article
      id={`q-${question.id}`}
      className={`question-plate-perf overflow-hidden rounded-xl border bg-[var(--bg-plate)] transition-colors duration-150 ${
        isFocused
          ? "border-[var(--accent-cobalt)] ring-1 ring-[var(--accent-cobalt)]/25"
          : isOpen
          ? "border-[var(--hairline-strong)]"
          : "border-[var(--hairline)] hover:border-[var(--hairline-strong)]"
      }`}
    >
      {/* Interactive Exam Plate (Click anywhere to unfold/fold solution below) */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={handlePlateClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleOpen(question.id);
          }
        }}
        className="w-full cursor-pointer px-5 pb-4 pt-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)] sm:px-7 sm:pt-6"
      >
        {/* Top Metadata Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="font-mono-tech text-xs font-semibold text-[var(--ink-primary)]">
              Q.{String(displayNumber).padStart(2, "0")}
            </span>
            <span className="text-[var(--hairline-strong)]">/</span>
            <span
              className={`font-mono-tech rounded px-2 py-0.5 text-[11px] font-medium ${
                question.year === 2026
                  ? "bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]"
                  : "bg-[var(--bg-paper)] text-[var(--ink-secondary)]"
              }`}
            >
              {question.shiftLabel}
            </span>
            <span className="font-mono-tech rounded border border-[var(--hairline)] px-1.5 py-0.5 text-[10.5px] uppercase text-[var(--ink-muted)]">
              {FORMAT_LABELS[question.format]}
            </span>

            {visibleTags.map((tag) => {
              const isRepeat = tag === "repeated-pattern";
              const isTrap = tag === "high-trap";
              return (
                <span
                  key={tag}
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                    isRepeat
                      ? "bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]"
                      : isTrap
                      ? "bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]"
                      : "bg-[var(--bg-paper)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {isRepeat && <Repeat2 className="h-3 w-3" />}
                  {isRepeat && question.repeatCount
                    ? `Repeated ×${question.repeatCount}`
                    : TAG_LABELS[tag]}
                </span>
              );
            })}
          </div>

          {/* Quiet Status Actions */}
          <div
            className="flex shrink-0 items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onToggleBookmark(question.id)}
              aria-label={
                isBookmarked ? "Remove bookmark" : "Bookmark question"
              }
              title={isBookmarked ? "Bookmarked" : "Bookmark for revision"}
              className={`snap-transition flex h-7 w-7 items-center justify-center rounded-md border text-xs cursor-pointer ${
                isBookmarked
                  ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]"
                  : "border-transparent text-[var(--ink-muted)] hover:border-[var(--hairline)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => onToggleMastered(question.id)}
              aria-label={
                isMastered ? "Unmark solved" : "Mark solved"
              }
              title={isMastered ? "Solved" : "Mark as solved"}
              className={`snap-transition flex h-7 w-7 items-center justify-center rounded-md border text-xs cursor-pointer ${
                isMastered
                  ? "border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]"
                  : "border-transparent text-[var(--ink-muted)] hover:border-[var(--hairline)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Check className="h-3.5 w-3.5 stroke-[2.4]" />
            </button>
          </div>
        </div>

        {/* Subtopic Eyebrow */}
        <p className="font-mono-tech mt-3 text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          {question.subtopic}
        </p>

        {/* Verbatim JEE Main Question Stem */}
        <div className="mt-2 text-[15.5px] leading-[1.72] text-[var(--ink-primary)] sm:text-[16px]">
          <RichMathText text={question.stemLatex} />
        </div>

        {/* Match List Table if present */}
        {question.matchTable && (
          <div className="mt-4 overflow-x-auto rounded-lg border border-[var(--hairline)]">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--bg-paper)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-3 py-2 font-semibold">
                    {question.matchTable.listITitle}
                  </th>
                  <th className="border-l border-[var(--hairline)] px-3 py-2 font-semibold">
                    {question.matchTable.listIITitle}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {question.matchTable.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">
                      <span className="font-mono-tech mr-2 font-semibold text-[var(--ink-muted)]">
                        ({r.leftLabel})
                      </span>
                      <RichMathText text={r.leftText} />
                    </td>
                    <td className="border-l border-[var(--hairline)] px-3 py-2">
                      <span className="font-mono-tech mr-2 font-semibold text-[var(--ink-muted)]">
                        ({r.rightLabel})
                      </span>
                      <RichMathText text={r.rightText} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Precision Graph / Diagram (overlays stay hidden until clicked open) */}
        {question.diagram && (
          <PyqDiagramSvg
            diagram={question.diagram}
            showRevealOverlay={isOpen}
          />
        )}

        {/* Verbatim Options (1)–(4) or Numerical Input */}
        {question.options ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {question.options.map((opt, idx) => {
              const isPicked = hasOptionResult && selectedOption === idx;
              const isRight = hasOptionResult && correctIdx === idx;
              const isWrongPick = isPicked && correctIdx !== idx;

              let optClass =
                "border-[var(--hairline)] bg-[var(--bg-paper)]/45 text-[var(--ink-primary)]";
              if (selfCheckMode && !hasOptionResult) {
                optClass =
                  "border-[var(--hairline)] bg-[var(--bg-paper)]/45 hover:border-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-soft)]/40";
              } else if (isRight) {
                optClass =
                  "border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--ink-primary)]";
              } else if (isWrongPick) {
                optClass =
                  "border-[var(--accent-vermilion)] bg-[var(--accent-vermilion-soft)] text-[var(--ink-primary)]";
              }

              return (
                <div
                  key={idx}
                  onClick={(e) => handleOptionPick(e, idx)}
                  className={`snap-transition flex items-baseline gap-2.5 rounded-lg border px-3.5 py-2.5 text-[14.5px] ${optClass}`}
                >
                  <span className="font-mono-tech shrink-0 text-xs font-semibold text-[var(--ink-muted)]">
                    ({idx + 1})
                  </span>
                  <div className="min-w-0 flex-1">
                    <RichMathText text={opt} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4">
            {selfCheckMode ? (
              <form
                onSubmit={handleNumericalSubmit}
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap items-center gap-2"
              >
                <label
                  htmlFor={`num-${question.id}`}
                  className="font-mono-tech text-xs text-[var(--ink-muted)]"
                >
                  Integer / Numerical Value:
                </label>
                <input
                  id={`num-${question.id}`}
                  type="text"
                  value={numericInput}
                  onChange={(e) => {
                    setNumericInput(e.target.value);
                    setNumericSubmitted(false);
                  }}
                  placeholder="Enter answer"
                  className="font-mono-tech w-32 rounded-lg border border-[var(--hairline-strong)] bg-[var(--bg-paper)] px-3 py-1.5 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  Check
                </button>
                {numericSubmitted && (
                  <span
                    className={`font-mono-tech text-xs font-semibold ${
                      isNumericalCorrect
                        ? "text-[var(--accent-emerald)]"
                        : "text-[var(--accent-vermilion)]"
                    }`}
                  >
                    {isNumericalCorrect ? "Correct" : "Check solution below"}
                  </span>
                )}
              </form>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-md border border-dashed border-[var(--hairline-strong)] bg-[var(--bg-paper)]/45 px-3 py-1.5 text-xs text-[var(--ink-secondary)]">
                <span className="font-mono-tech uppercase tracking-wider text-[var(--ink-muted)]">
                  Numerical Type
                </span>
                {question.numericalNote && (
                  <span>· {question.numericalNote}</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Quiet Bottom Unfold Prompt */}
        <div className="mt-4 flex items-center justify-between border-t border-[var(--hairline)]/70 pt-2.5 text-[11.5px] text-[var(--ink-muted)]">
          <span>
            {isOpen
              ? "Click to collapse solution"
              : selfCheckMode
              ? "Pick an option above or click to reveal solution"
              : "Click question to reveal answer & solution"}
          </span>
          <ChevronDown
            className={`snap-transition h-4 w-4 ${
              isOpen ? "rotate-180 text-[var(--accent-cobalt)]" : ""
            }`}
          />
        </div>
      </div>

      {/* Solution Unfolds Directly Below */}
      <SolutionDrawer
        question={question}
        isOpen={isOpen}
        relatedLookup={relatedLookup}
        onJumpToQuestion={onJumpToQuestion}
      />
    </article>
  );
}
