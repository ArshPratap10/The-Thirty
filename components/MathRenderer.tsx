"use client";

import React, { useMemo } from "react";
import katex from "katex";

export function cleanLatexInput(raw: string): string {
  const trimmed = (raw ?? "").trim();
  if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
    return trimmed.slice(2, -2).trim();
  }
  if (trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length > 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function renderKatexSafe(latex: string, displayMode = false): string {
  const cleaned = cleanLatexInput(latex);
  if (!cleaned) return "";
  try {
    return katex.renderToString(cleaned, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return cleaned;
  }
}

export function MathFormula({
  latex,
  displayMode = false,
  className = "",
}: {
  latex: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = useMemo(
    () => renderKatexSafe(latex, displayMode),
    [latex, displayMode]
  );

  if (displayMode) {
    return (
      <span
        className={`block max-w-full overflow-x-auto py-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block max-w-full align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Splits text containing $$...$$ display blocks, $...$ inline math, and **bold** spans
 * deterministically across server and client renders.
 */
function renderInlineNodes(input: string, keyPrefix: string): React.ReactNode {
  if (!input) return null;

  const regex =
    /(\$\$[\s\S]+?\$\$|\*\*[^*]+?\*\*|\$[^$\n]+?\$)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-txt-${lastIndex}`}>
          {input.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    const token = match[0];
    if (token.startsWith("$$") && token.endsWith("$$") && token.length > 4) {
      nodes.push(
        <MathFormula
          key={`${keyPrefix}-disp-${match.index}`}
          latex={token.slice(2, -2)}
          displayMode
        />
      );
    } else if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      nodes.push(
        <strong
          key={`${keyPrefix}-b-${match.index}`}
          className="font-semibold text-[var(--ink-primary)]"
        >
          {renderInlineNodes(token.slice(2, -2), `${keyPrefix}-b-${match.index}`)}
        </strong>
      );
    } else if (token.startsWith("$") && token.endsWith("$") && token.length > 2) {
      nodes.push(
        <MathFormula
          key={`${keyPrefix}-m-${match.index}`}
          latex={token.slice(1, -1)}
          displayMode={false}
        />
      );
    } else {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-raw-${match.index}`}>
          {token}
        </React.Fragment>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-tail-${lastIndex}`}>
        {input.slice(lastIndex)}
      </React.Fragment>
    );
  }

  return nodes;
}

export function RichMathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const rendered = useMemo(() => renderInlineNodes(text ?? "", "rm"), [text]);
  return <span className={className}>{rendered}</span>;
}
