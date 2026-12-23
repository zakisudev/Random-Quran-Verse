'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Search } from 'lucide-react';
import type { SurahMeta, TranslationLanguageMeta } from '@/lib/content/types';
import { useVerseSession } from './VerseSessionContext';

export function ReadIndexClient({
  surahs,
  languages,
}: {
  surahs: SurahMeta[];
  languages: TranslationLanguageMeta[];
}) {
  const { selectedLanguage, setSelectedLanguage } = useVerseSession();
  const [query, setQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');

  const activeLang =
    languages.find((l) => l.code === selectedLanguage) ?? languages[0];

  const matchingNumbers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return new Set(
      surahs
        .filter((s) => {
          if (revelationFilter !== 'all' && s.revelationType !== revelationFilter) {
            return false;
          }
          if (!q) return true;
          return (
            String(s.number) === q ||
            s.transliteration.toLowerCase().includes(q) ||
            s.englishMeaning.toLowerCase().includes(q) ||
            s.nameArabic.includes(query.trim())
          );
        })
        .map((s) => s.number)
    );
  }, [query, revelationFilter, surahs]);

  return (
    <div className="flex flex-col gap-6">
      {/* Controls bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by surah name, meaning, or number (1–114)"
              aria-label="Filter surahs"
              className="min-h-[44px] w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by revelation type"
            className="flex items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 text-xs font-medium"
          >
            {(['all', 'Meccan', 'Medinan'] as const).map((rev) => (
              <button
                key={rev}
                type="button"
                onClick={() => setRevelationFilter(rev)}
                className={`min-h-[36px] rounded-xl px-3 capitalize transition-colors ${
                  revelationFilter === rev
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {rev}
              </button>
            ))}
          </div>
        </div>

        {/* Translation language picker */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="text-xs font-medium text-[var(--text-muted)]">
            Reading language:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {languages.map((lang) => {
              const active = lang.code === activeLang?.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`min-h-[38px] rounded-xl px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* All 114 surahs stay present in SSR HTML; client filter toggles visibility smoothly */}
      {matchingNumbers.size === 0 ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No surahs match your current filter.
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {surahs.map((surah) => {
          const visible = matchingNumbers.has(surah.number);
          return (
            <Link
              key={surah.number}
              href={`/read/${activeLang?.code ?? 'english'}/${surah.number}`}
              hidden={!visible}
              className={`group flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-all hover:border-[var(--accent)]/50 hover:shadow-sm ${
                visible ? '' : 'hidden'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent)] tabular-nums">
                  {surah.number}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {surah.transliteration}
                  </h2>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {surah.englishMeaning}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {surah.revelationType} · {surah.ayahCount} ayahs · Juz{' '}
                    {surah.juzStart}
                    {surah.juzEnd !== surah.juzStart ? `–${surah.juzEnd}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-xl font-bold text-[var(--text-primary)]"
                >
                  {surah.nameArabic}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] opacity-0 transition-opacity group-hover:opacity-100">
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  Read
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
