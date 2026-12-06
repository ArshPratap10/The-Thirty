import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ChapterSheetClient } from "@/components/ChapterSheetClient";
import { VECTOR_ALGEBRA_QUESTIONS } from "@/data/math/vector-algebra";
import { ALL_CHAPTERS, getChapterEntry } from "@/data/subjects";
import type { PyqQuestion } from "@/lib/types";

export function generateStaticParams() {
  return ALL_CHAPTERS.map((ch) => ({
    subject: ch.subject,
    chapter: ch.slug,
  }));
}

function getQuestionsForChapter(subject: string, slug: string): PyqQuestion[] {
  if (subject === "mathematics" && slug === "vector-algebra") {
    return VECTOR_ALGEBRA_QUESTIONS;
  }
  return [];
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ subject: string; chapter: string }>;
}) {
  const { subject, chapter } = await params;
  const entry = getChapterEntry(subject, chapter);

  if (!entry) {
    notFound();
  }

  const questions = getQuestionsForChapter(subject, chapter);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Monograph Index</span>
        </Link>
        <div className="mt-8 rounded-xl border border-[var(--hairline)] bg-[var(--bg-plate)] p-8">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            {entry.subject} &middot; Chapter {entry.indexNumber}
          </span>
          <h1 className="font-display-serif mt-2 text-4xl text-[var(--ink-primary)]">
            {entry.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            This chapter is queued in the 2027-syllabus index ({entry.syllabusNote}).
            Verbatim 2026&rarr;2019 PYQs and SVG diagrams for this chapter have
            not been ingested yet.
          </p>
          <div className="mt-6">
            <Link
              href="/mathematics/vector-algebra"
              className="inline-flex items-center rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
            >
              Open Vector Algebra (40 Verified PYQs) &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <ChapterSheetClient chapter={entry} questions={questions} />;
}
