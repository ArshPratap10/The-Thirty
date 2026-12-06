"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronsUp,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { QuestionPlate } from "@/components/QuestionPlate";
import { useChapterProgress } from "@/lib/progressStore";
import type {
  ChapterCatalogEntry,
  PedagogicalTag,
  PyqQuestion,
  PyqYear,
} from "@/lib/types";

type TierFilter = "core-30" | "extended" | "all";
type ExtraFilter =
  | "all"
  | PedagogicalTag
  | "numerical-only"
  | "bookmarked-only";

const YEARS: PyqYear[] = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

const FILTER_CHIPS: Array<{ id: ExtraFilter; label: string }> = [
  { id: "all", label: "All Concepts" },
  { id: "repeated-pattern", label: "Repeated Pattern" },
  { id: "graph-diagram", label: "Graphs & Figures" },
  { id: "concept-core", label: "Concept Core" },
  { id: "vector-equation", label: "Vector Equations" },
  { id: "high-trap", label: "High Traps" },
  { id: "multi-concept", label: "Multi-Concept" },
  { id: "numerical-only", label: "Numerical" },
  { id: "bookmarked-only", label: "Bookmarked" },
];

function ChapterSheetInner({
  chapter,
  questions,
}: {
  chapter: ChapterCatalogEntry;
  questions: PyqQuestion[];
}) {
  const searchParams = useSearchParams();
  const initialYearParam = searchParams.get("year");
  const parsedInitialYear = initialYearParam
    ? (Number(initialYearParam) as PyqYear)
    : null;

  const [tierFilter, setTierFilter] = useState<TierFilter>(
    parsedInitialYear ? "all" : "core-30"
  );
  const [yearFilter, setYearFilter] = useState<PyqYear | "all">(
    parsedInitialYear && YEARS.includes(parsedInitialYear)
      ? parsedInitialYear
      : "all"
  );
  const [extraFilter, setExtraFilter] = useState<ExtraFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selfCheckMode, setSelfCheckMode] = useState(false);
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const {
    hydrated,
    bookmarkedSet,
    masteredSet,
    toggleBookmark,
    toggleMastered,
  } = useChapterProgress(`${chapter.subject}_${chapter.slug}`);

  const questionLookup = useMemo(() => {
    const map = new Map<string, PyqQuestion>();
    for (const q of questions) map.set(q.id, q);
    return map;
  }, [questions]);

  const coreCount = useMemo(
    () => questions.filter((q) => q.tier === "core-30").length,
    [questions]
  );
  const extendedCount = useMemo(
    () => questions.filter((q) => q.tier === "extended").length,
    [questions]
  );

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (tierFilter !== "all" && q.tier !== tierFilter) return false;
      if (yearFilter !== "all" && q.year !== yearFilter) return false;

      if (extraFilter === "numerical-only" && q.format !== "numerical") {
        return false;
      } else if (
        extraFilter === "bookmarked-only" &&
        !bookmarkedSet.has(q.id)
      ) {
        return false;
      } else if (
        extraFilter !== "all" &&
        extraFilter !== "numerical-only" &&
        extraFilter !== "bookmarked-only" &&
        !q.tags.includes(extraFilter)
      ) {
        return false;
      }

      if (query) {
        const haystack =
          `${q.shiftLabel} ${q.subtopic} ${q.stemLatex} ${q.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [
    questions,
    tierFilter,
    yearFilter,
    extraFilter,
    searchQuery,
    bookmarkedSet,
  ]);

  const toggleOpen = useCallback((id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const collapseAll = useCallback(() => {
    setOpenIds(new Set());
  }, []);

  const jumpToQuestion = useCallback(
    (targetId: string) => {
      const target = questionLookup.get(targetId);
      if (!target) return;

      // Ensure target question is visible in active filters
      if (tierFilter !== "all" && target.tier !== tierFilter) {
        setTierFilter("all");
      }
      if (yearFilter !== "all" && target.year !== yearFilter) {
        setYearFilter("all");
      }
      if (extraFilter !== "all") {
        setExtraFilter("all");
      }
      if (searchQuery) {
        setSearchQuery("");
      }

      setOpenIds((prev) => {
        const next = new Set(prev);
        next.add(targetId);
        return next;
      });

      window.setTimeout(() => {
        const el = document.getElementById(`q-${targetId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    },
    [questionLookup, tierFilter, yearFilter, extraFilter, searchQuery]
  );

  // Keyboard shortcuts: j/k navigate, Enter toggles focused question, Esc collapses
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
      }
      if (filteredQuestions.length === 0) return;

      if (e.key === "j") {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next =
            prev === null
              ? 0
              : Math.min(filteredQuestions.length - 1, prev + 1);
          const q = filteredQuestions[next];
          const card = document.getElementById(`q-${q.id}`);
          card?.scrollIntoView({ behavior: "smooth", block: "center" });
          const btn = card?.querySelector<HTMLElement>('[role="button"]');
          btn?.focus({ preventScroll: true });
          return next;
        });
      } else if (e.key === "k") {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = prev === null ? 0 : Math.max(0, prev - 1);
          const q = filteredQuestions[next];
          const card = document.getElementById(`q-${q.id}`);
          card?.scrollIntoView({ behavior: "smooth", block: "center" });
          const btn = card?.querySelector<HTMLElement>('[role="button"]');
          btn?.focus({ preventScroll: true });
          return next;
        });
      } else if (e.key === "Escape") {
        setOpenIds(new Set());
        setFocusedIndex(null);
      } else if (
        e.key === "Enter" &&
        focusedIndex !== null &&
        !(e.target as HTMLElement | null)?.closest('[role="button"]')
      ) {
        const q = filteredQuestions[focusedIndex];
        if (q) {
          e.preventDefault();
          toggleOpen(q.id);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filteredQuestions, focusedIndex, toggleOpen]);

  const masteredCoreCount = useMemo(
    () =>
      questions.filter((q) => q.tier === "core-30" && masteredSet.has(q.id))
        .length,
    [questions, masteredSet]
  );

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-7 sm:px-8 sm:pt-10">
      {/* Chapter Header */}
      <div className="border-b border-[var(--hairline)] pb-6">
        <Link
          href="/"
          className="snap-transition inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Monograph Index</span>
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {chapter.subject} &middot; Chapter {chapter.indexNumber}
              </span>
              <span className="font-mono-tech rounded bg-[var(--accent-cobalt-soft)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--accent-cobalt)]">
                2027 Syllabus Aligned
              </span>
            </div>

            <h1 className="font-display-serif mt-2 text-4xl leading-none tracking-tight text-[var(--ink-primary)] sm:text-5xl">
              {chapter.name}
            </h1>
            <p className="mt-2 max-w-2xl text-[14.5px] text-[var(--ink-secondary)]">
              {chapter.syllabusNote}. Click any question below to unfold its
              official answer, step-by-step derivation, and 2026&rarr;2019
              pattern lineage.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 border-t border-[var(--hairline)] pt-3 font-mono-tech text-xs sm:border-t-0 sm:pt-0">
            <div className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              <span>
                {hydrated ? masteredCoreCount : "—"} / {coreCount} Solved
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
              <span>{hydrated ? bookmarkedSet.size : "—"} Saved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Sticky Controls Bar */}
      <div className="sticky top-14 z-30 -mx-4 border-b border-[var(--hairline)] bg-[var(--bg-paper)] px-4 py-2.5 sm:-mx-8 sm:px-8 sm:py-3">
        <div className="flex flex-col gap-2">
          {/* Row 1: Tier Switch + Search + Study/Self-Check Mode */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Question tier"
              className="inline-flex rounded-lg border border-[var(--hairline)] bg-[var(--bg-well)] p-0.5"
            >
              {(
                [
                  { id: "core-30", label: `Core 30 (${coreCount})` },
                  { id: "extended", label: `Extended (${extendedCount})` },
                  { id: "all", label: `All (${questions.length})` },
                ] as Array<{ id: TierFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={tierFilter === tab.id}
                  onClick={() => setTierFilter(tab.id)}
                  className={`snap-transition whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer sm:px-3 ${
                    tierFilter === tab.id
                      ? "bg-[var(--bg-plate)] text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:gap-2">
              <div className="relative min-w-0 flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search shift, concept…"
                  aria-label="Search questions"
                  className="w-full rounded-lg border border-[var(--hairline)] bg-[var(--bg-plate)] py-1.5 pl-8 pr-7 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none sm:w-52"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelfCheckMode((v) => !v)}
                aria-pressed={selfCheckMode}
                title="Toggle between pure click-to-reveal and pick-option self-check"
                className={`snap-transition inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  selfCheckMode
                    ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]"
                    : "border-[var(--hairline)] bg-[var(--bg-plate)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{selfCheckMode ? "Self-Check" : "Study"}</span>
              </button>

              {openIds.size > 0 && (
                <button
                  type="button"
                  onClick={collapseAll}
                  aria-label={`Collapse ${openIds.size} open solution`}
                  className="snap-transition inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--hairline)] bg-[var(--bg-plate)] px-2 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <ChevronsUp className="h-3.5 w-3.5" />
                  <span>{openIds.size}</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Year Scrubber (single horizontal scroll row on mobile) + Tag Select */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setYearFilter("all")}
              className={`font-mono-tech snap-transition shrink-0 rounded px-2 py-0.5 text-[11px] cursor-pointer ${
                yearFilter === "all"
                  ? "bg-[var(--ink-primary)] text-white"
                  : "bg-[var(--bg-well)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              2026–19
            </button>
            {YEARS.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() =>
                  setYearFilter((prev) => (prev === yr ? "all" : yr))
                }
                className={`font-mono-tech snap-transition shrink-0 rounded px-2 py-0.5 text-[11px] cursor-pointer ${
                  yearFilter === yr
                    ? "bg-[var(--accent-cobalt)] text-white"
                    : "bg-[var(--bg-well)]/75 text-[var(--ink-secondary)] hover:bg-[var(--bg-well)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {yr}
              </button>
            ))}

            <span className="mx-0.5 h-3.5 w-px shrink-0 bg-[var(--hairline)]" />

            <select
              aria-label="Filter by concept tag"
              value={extraFilter}
              onChange={(e) => setExtraFilter(e.target.value as ExtraFilter)}
              className="shrink-0 rounded border border-[var(--hairline)] bg-[var(--bg-plate)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--ink-secondary)] focus:border-[var(--accent-cobalt)] focus:outline-none cursor-pointer"
            >
              {FILTER_CHIPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Keyboard Tip & Visible Count */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span className="font-mono-tech">
          Showing {filteredQuestions.length} question
          {filteredQuestions.length === 1 ? "" : "s"}
          {yearFilter !== "all" ? ` from ${yearFilter}` : ""}
        </span>
        <span className="hidden font-mono-tech text-[11px] sm:inline">
          Keys: J / K navigate &middot; Enter reveal &middot; Esc collapse
        </span>
      </div>

      {/* Question Plates Stack (Single-Column Exam Sheet Measure) */}
      {filteredQuestions.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[var(--hairline-strong)] bg-[var(--bg-plate)]/60 p-10 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            No PYQs match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setTierFilter("all");
              setYearFilter("all");
              setExtraFilter("all");
              setSearchQuery("");
            }}
            className="mt-3 rounded-lg bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90 cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-6">
          {filteredQuestions.map((q, idx) => (
            <QuestionPlate
              key={q.id}
              question={q}
              displayNumber={q.coreRank ?? idx + 1}
              isOpen={openIds.has(q.id)}
              isFocused={focusedIndex === idx}
              selfCheckMode={selfCheckMode}
              isBookmarked={bookmarkedSet.has(q.id)}
              isMastered={masteredSet.has(q.id)}
              relatedLookup={questionLookup}
              onToggleOpen={toggleOpen}
              onToggleBookmark={toggleBookmark}
              onToggleMastered={toggleMastered}
              onJumpToQuestion={jumpToQuestion}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ChapterSheetClient({
  chapter,
  questions,
}: {
  chapter: ChapterCatalogEntry;
  questions: PyqQuestion[];
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-[var(--ink-muted)] sm:px-8">
          Loading {chapter.name} PYQs…
        </div>
      }
    >
      <ChapterSheetInner chapter={chapter} questions={questions} />
    </Suspense>
  );
}
