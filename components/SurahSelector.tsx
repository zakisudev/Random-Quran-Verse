'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  BookOpen,
  Clock,
  ExternalLink,
  Search,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { QURAN_SURAHS, getSurahMetaByNumber } from '@/lib/content/quran-surahs';
import type { SurahMeta } from '@/lib/content/types';
import { toggleBookmark } from '@/lib/storage';
import { useBookmarks, useRecentSurahs } from '@/lib/usePrefs';
import { useVerseSession } from './VerseSessionContext';

type SelectorTab = 'juz' | 'bookmarks' | 'recent';

export function SurahSelector({
  onSelectComplete,
}: {
  onSelectComplete?: () => void;
}) {
  const {
    selectedLanguage,
    activeSurahFilter,
    setActiveSurahFilter,
    surahOnlyRandom,
    setSurahOnlyRandom,
    requestSurahInPlace,
  } = useVerseSession();

  const [tab, setTab] = useState<SelectorTab>('juz');
  const [query, setQuery] = useState('');
  const bookmarks = useBookmarks();
  const recentSurahs = useRecentSurahs();

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QURAN_SURAHS;
    return QURAN_SURAHS.filter((s) => {
      return (
        String(s.number) === q ||
        s.transliteration.toLowerCase().includes(q) ||
        s.englishMeaning.toLowerCase().includes(q) ||
        s.nameArabic.includes(query.trim())
      );
    });
  }, [query]);

  // Group all 114 surahs by their starting Juz (1..30)
  const groupedByJuz = useMemo(() => {
    const groups = new Map<number, SurahMeta[]>();
    for (const surah of filteredSurahs) {
      const juz = surah.juzStart;
      const list = groups.get(juz) ?? [];
      list.push(surah);
      groups.set(juz, list);
    }
    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredSurahs]);

  const activeSurahMeta = activeSurahFilter
    ? getSurahMetaByNumber(activeSurahFilter)
    : undefined;

  const handleSurahSelect = (surahNumber: number) => {
    requestSurahInPlace(surahNumber);
    onSelectComplete?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 px-3 py-2.5">
      {/* Search box */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value && tab !== 'juz') setTab('juz');
          }}
          placeholder="Search surah or #"
          aria-label="Search surah by name or number"
          className="min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1.5 pr-3 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      {/* Tabs: By Juz | Saved | Recent */}
      <div
        role="tablist"
        aria-label="Surah selector views"
        className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 text-[11px] font-medium"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'juz'}
          onClick={() => setTab('juz')}
          className={`flex min-h-[32px] items-center justify-center gap-1 rounded-lg px-2 transition-colors ${
            tab === 'juz'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <BookOpen className="h-3 w-3" aria-hidden="true" />
          <span>Juz</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'bookmarks'}
          onClick={() => setTab('bookmarks')}
          className={`flex min-h-[32px] items-center justify-center gap-1 rounded-lg px-2 transition-colors ${
            tab === 'bookmarks'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Bookmark className="h-3 w-3" aria-hidden="true" />
          <span>Saved{bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'recent'}
          onClick={() => setTab('recent')}
          className={`flex min-h-[32px] items-center justify-center gap-1 rounded-lg px-2 transition-colors ${
            tab === 'recent'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Clock className="h-3 w-3" aria-hidden="true" />
          <span>Recent</span>
        </button>
      </div>

      {/* Random from this surah only toggle */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-primary)]">
            <Shuffle className="h-3 w-3 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span className="truncate">
              {activeSurahMeta
                ? `Random in ${activeSurahMeta.transliteration}`
                : 'Random in surah only'}
            </span>
          </div>
          {!activeSurahMeta && (
            <p className="text-[10px] text-[var(--text-muted)]">
              Select a surah below to scope
            </p>
          )}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={surahOnlyRandom && Boolean(activeSurahFilter)}
          aria-label="Random verse from this surah only"
          disabled={!activeSurahFilter}
          onClick={() => setSurahOnlyRandom(!surahOnlyRandom)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            surahOnlyRandom && activeSurahFilter
              ? 'border-[var(--accent)] bg-[var(--accent)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 rounded-full transition-transform ${
              surahOnlyRandom && activeSurahFilter
                ? 'translate-x-5 bg-[var(--accent-ink)]'
                : 'translate-x-1 bg-[var(--text-muted)]'
            }`}
          />
        </button>
      </div>

      {activeSurahFilter && surahOnlyRandom && (
        <button
          type="button"
          onClick={() => {
            setSurahOnlyRandom(false);
            setActiveSurahFilter(null);
          }}
          className="text-left text-[11px] font-medium text-[var(--accent)] hover:underline"
        >
          Reset to all 114 surahs
        </button>
      )}

      {/* List Body */}
      <div className="calm-scroll min-h-0 flex-1 overflow-y-auto pr-1">
        {tab === 'juz' && (
          <div className="flex flex-col gap-3 pb-2">
            {groupedByJuz.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No surahs match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              groupedByJuz.map(([juzNumber, surahs]) => (
                <div key={juzNumber} className="flex flex-col gap-1">
                  <div className="sticky top-0 z-10 bg-[var(--bg-surface)] px-1.5 py-1 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Juz {juzNumber}
                  </div>
                  {surahs.map((s) => {
                    const isSelected = activeSurahFilter === s.number;
                    return (
                      <div
                        key={s.number}
                        className={`group flex items-center gap-1 rounded-xl border transition-colors ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-transparent hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSurahSelect(s.number)}
                          className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 px-2 py-1.5 text-left"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums ${
                                isSelected
                                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {s.number}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-[var(--text-primary)]">
                                {s.transliteration}
                              </div>
                              <div className="truncate text-[10px] text-[var(--text-muted)]">
                                {s.englishMeaning} · {s.ayahCount}v
                              </div>
                            </div>
                          </div>
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic shrink-0 text-sm text-[var(--text-secondary)]"
                          >
                            {s.nameArabic}
                          </span>
                        </button>
                        <Link
                          href={`/read/${selectedLanguage}/${s.number}`}
                          onClick={() => onSelectComplete?.()}
                          title={`Open full Surah ${s.transliteration} reader`}
                          aria-label={`Open full Surah ${s.transliteration} reader`}
                          className="inline-flex min-h-[36px] min-w-[32px] shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] opacity-75 hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] hover:opacity-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'bookmarks' && (
          <div className="flex flex-col gap-2 pb-2">
            {bookmarks.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No saved verses yet. Tap Save on any verse to keep it here.
              </p>
            ) : (
              bookmarks.map((b) => (
                <div
                  key={`${b.surahNumber}:${b.ayahNumber}`}
                  className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5"
                >
                  <Link
                    href={`/read/${selectedLanguage}/${b.surahNumber}#${b.surahNumber}-${b.ayahNumber}`}
                    onClick={() => onSelectComplete?.()}
                    className="min-w-0 flex-1"
                  >
                    <div className="text-xs font-semibold text-[var(--accent)]">
                      {b.surahNameTranslit} {b.surahNumber}:{b.ayahNumber}
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic mt-1 line-clamp-1 text-sm text-[var(--text-primary)]"
                    >
                      {b.arabicSnippet}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                      {b.translationSnippet}
                    </p>
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove bookmark ${b.surahNumber}:${b.ayahNumber}`}
                    onClick={() => {
                      toggleBookmark(b);
                    }}
                    className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'recent' && (
          <div className="flex flex-col gap-1.5 pb-2">
            {recentSurahs.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Recently opened surahs will appear here as you explore.
              </p>
            ) : (
              recentSurahs.map((num) => {
                const meta = getSurahMetaByNumber(num);
                if (!meta) return null;
                return (
                  <div
                    key={num}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleSurahSelect(num)}
                      className="min-h-[36px] min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-medium text-[var(--text-primary)]">
                        {meta.number}. {meta.transliteration}
                      </div>
                      <div className="truncate text-[10px] text-[var(--text-muted)]">
                        {meta.englishMeaning}
                      </div>
                    </button>
                    <Link
                      href={`/read/${selectedLanguage}/${num}`}
                      onClick={() => onSelectComplete?.()}
                      className="inline-flex min-h-[36px] items-center rounded-lg px-2 text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--bg-surface)]"
                    >
                      Read
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
