"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const isVectors = pathname.includes("/mathematics/vector-algebra");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-paper)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          href="/"
          className="group flex items-baseline gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)] rounded"
        >
          <span className="font-display-serif text-2xl tracking-tight text-[var(--ink-primary)]">
            The Thirty
          </span>
          <span className="font-mono-tech hidden text-[10.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)] sm:inline">
            JEE Main 2026–2019
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-1 sm:gap-2"
        >
          <Link
            href="/#mathematics"
            className={`snap-transition rounded-md px-2.5 py-1.5 text-xs font-medium ${
              pathname === "/"
                ? "text-[var(--ink-primary)] hover:bg-black/[0.04]"
                : "text-[var(--ink-secondary)] hover:bg-black/[0.04] hover:text-[var(--ink-primary)]"
            }`}
          >
            Index
          </Link>
          <Link
            href="/mathematics/vector-algebra"
            className={`snap-transition rounded-md px-3 py-1.5 text-xs font-medium ${
              isVectors
                ? "bg-[var(--ink-primary)] text-white"
                : "border border-[var(--hairline-strong)] bg-[var(--bg-plate)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
            }`}
          >
            Vector Algebra
          </Link>
          <span className="font-mono-tech hidden rounded border border-[var(--hairline)] px-2 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-muted)] md:inline">
            2027 Syllabus
          </span>
        </nav>
      </div>
    </header>
  );
}
