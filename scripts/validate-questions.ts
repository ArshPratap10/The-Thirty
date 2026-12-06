import katex from "katex";
import { VECTOR_ALGEBRA_QUESTIONS } from "@/data/math/vector-algebra";
import type { PyqQuestion } from "@/lib/types";

function validateLatexTokens(text: string, label: string, errors: string[]) {
  const displayRegex = /\$\$([\s\S]+?)\$\$/g;
  let stripped = text;
  let match: RegExpExecArray | null;

  while ((match = displayRegex.exec(text)) !== null) {
    try {
      katex.renderToString(match[1], { displayMode: true, throwOnError: true, strict: "ignore" });
    } catch (err) {
      errors.push(`[KaTeX Display] ${label}: ${(err as Error).message} -> ${match[1]}`);
    }
  }
  stripped = stripped.replace(displayRegex, "");

  const inlineRegex = /\$([^$\n]+?)\$/g;
  while ((match = inlineRegex.exec(stripped)) !== null) {
    try {
      katex.renderToString(match[1], { displayMode: false, throwOnError: true, strict: "ignore" });
    } catch (err) {
      errors.push(`[KaTeX Inline] ${label}: ${(err as Error).message} -> ${match[1]}`);
    }
  }
}

function main() {
  const errors: string[] = [];
  const questions: PyqQuestion[] = VECTOR_ALGEBRA_QUESTIONS;

  const core30 = questions.filter((q) => q.tier === "core-30");
  const extended = questions.filter((q) => q.tier === "extended");
  const idSet = new Set<string>();

  if (core30.length !== 30) {
    errors.push(`Expected exactly 30 core-30 questions, found ${core30.length}`);
  }

  for (const q of questions) {
    if (idSet.has(q.id)) {
      errors.push(`Duplicate id: ${q.id}`);
    }
    idSet.add(q.id);

    if (!q.sourceVerified) {
      errors.push(`Unverified question: ${q.id}`);
    }
    if (q.year < 2019 || q.year > 2026) {
      errors.push(`Year out of 2019-2026 range in ${q.id}: ${q.year}`);
    }
    if (q.syllabusStatus2027 !== "in-syllabus") {
      errors.push(`Non-2027 syllabus status in ${q.id}`);
    }

    validateLatexTokens(q.stemLatex, `${q.id}.stemLatex`, errors);
    validateLatexTokens(q.solution.answerDisplay, `${q.id}.answerDisplay`, errors);
    validateLatexTokens(q.solution.whatThisTeaches, `${q.id}.whatThisTeaches`, errors);
    if (q.solution.commonTrap) {
      validateLatexTokens(q.solution.commonTrap, `${q.id}.commonTrap`, errors);
    }
    q.solution.stepsLatex.forEach((step, idx) =>
      validateLatexTokens(step, `${q.id}.stepsLatex[${idx}]`, errors)
    );

    if (q.options) {
      if (q.options.length !== 4) {
        errors.push(`Expected 4 options in ${q.id}`);
      }
      q.options.forEach((opt, idx) => validateLatexTokens(opt, `${q.id}.options[${idx}]`, errors));
      if (q.solution.correctOptionIndex === undefined) {
        errors.push(`Missing correctOptionIndex for MCQ ${q.id}`);
      }
    } else if (!q.solution.correctNumerical) {
      errors.push(`Missing correctNumerical for Numerical question ${q.id}`);
    }
  }

  for (const q of questions) {
    for (const rid of q.relatedIds ?? []) {
      if (!idSet.has(rid)) {
        errors.push(`Broken relatedId "${rid}" in ${q.id}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error("PYQ validation failed:\n" + errors.join("\n"));
    process.exit(1);
  }

  const yearsCount = new Map<number, number>();
  for (const q of questions) {
    yearsCount.set(q.year, (yearsCount.get(q.year) ?? 0) + 1);
  }

  console.log(
    `Validated ${questions.length} Vector Algebra PYQs (${core30.length} Core 30 + ${extended.length} Extended).`
  );
  console.log("Year distribution:", Object.fromEntries([...yearsCount.entries()].sort((a, b) => b[0] - a[0])));
}

main();
