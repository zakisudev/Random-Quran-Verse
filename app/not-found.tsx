import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 py-16">
      <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
        404
      </span>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
        Page not found
      </h1>
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        The surah, translation language, hadith entry, or page you requested could not be found.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
        >
          Random Verse
        </Link>
        <Link
          href="/read"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          Browse all 114 Surahs
        </Link>
      </div>
    </div>
  );
}
