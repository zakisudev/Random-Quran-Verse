'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  ScrollText,
  Share2,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type {
  Hadith,
  TranslationLanguageCode,
  TranslationLanguageMeta,
  Verse,
} from '@/lib/content/types';
import { getSurahMetaByNumber } from '@/lib/content/quran-surahs';
import { useAudio } from './AudioContext';
import { useVerseSession } from './VerseSessionContext';
import { AttributionLine } from './AttributionLine';
import {
  formatVerseCopyText,
  getTelegramShareUrl,
  getVersePermalink,
  getWhatsAppShareUrl,
  renderVerseCardBlob,
} from '@/lib/share';
import { recordRecentSurah, toggleBookmark } from '@/lib/storage';
import { useIsVerseBookmarked } from '@/lib/usePrefs';

interface VerseBundle {
  verse: Verse;
  context: Verse[];
  relatedHadith: Hadith | null;
}

export function HomeVerseExplorer({
  initialVerse,
  initialContext,
  initialRelatedHadith,
  languages,
}: {
  initialVerse: Verse;
  initialContext: Verse[];
  initialRelatedHadith: Hadith | null;
  languages: TranslationLanguageMeta[];
}) {
  const searchParams = useSearchParams();
  const {
    selectedLanguage,
    setSelectedLanguage,
    activeSurahFilter,
    setActiveSurahFilter,
    surahOnlyRandom,
    registerExplorerHandlers,
    registerVerseStageRef,
  } = useVerseSession();

  const {
    isPlaying,
    currentSurah,
    currentAyah,
    syncSelection,
    playAyah,
    playSurah,
    togglePlayPause,
  } = useAudio();

  const [history, setHistory] = useState<VerseBundle[]>([
    {
      verse: initialVerse,
      context: initialContext,
      relatedHadith: initialRelatedHadith,
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isFading, setIsFading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [shareMenuOpen, setShareMenuOpen] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [tafsirOpen, setTafsirOpen] = useState<boolean>(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const contextSectionRef = useRef<HTMLElement | null>(null);
  const historyRef = useRef<VerseBundle[]>(history);
  const historyIndexRef = useRef<number>(historyIndex);
  const seenKeysRef = useRef<Set<string>>(
    new Set([`${initialVerse.surahNumber}:${initialVerse.ayahNumber}`])
  );
  const initialQueryHandledRef = useRef<boolean>(false);

  useEffect(() => {
    historyRef.current = history;
    historyIndexRef.current = historyIndex;
  }, [history, historyIndex]);

  const currentBundle = history[historyIndex] ?? history[0];
  const verse = currentBundle.verse;
  const contextVerses = currentBundle.context;
  const relatedHadith = currentBundle.relatedHadith;

  const surahMeta = getSurahMetaByNumber(verse.surahNumber);

  // Sync active verse surah/ayah to AudioPlayer whenever user views a verse while audio is idle/paused
  useEffect(() => {
    syncSelection(verse.surahNumber, verse.ayahNumber);
  }, [syncSelection, verse.surahNumber, verse.ayahNumber]);
  const saved = useIsVerseBookmarked(verse.surahNumber, verse.ayahNumber);

  const availableTabs = useMemo(
    () => languages.filter((l) => Boolean(verse.translations[l.code])),
    [languages, verse.translations]
  );

  const activeTabMeta =
    availableTabs.find((l) => l.code === selectedLanguage) ?? availableTabs[0];
  const activeTranslation = activeTabMeta
    ? verse.translations[activeTabMeta.code]
    : undefined;

  const pushNewBundle = useCallback((bundle: VerseBundle) => {
    seenKeysRef.current.add(
      `${bundle.verse.surahNumber}:${bundle.verse.ayahNumber}`
    );
    setIsFading(true);
    setTimeout(() => {
      const sliced = historyRef.current.slice(0, historyIndexRef.current + 1);
      const next = [...sliced, bundle].slice(-40);
      const nextIdx = next.length - 1;
      historyRef.current = next;
      historyIndexRef.current = nextIdx;
      setHistory(next);
      setHistoryIndex(nextIdx);
      setIsFading(false);
    }, 110);
  }, []);

  const fetchRandomVerseBundle = useCallback(
    async (scopedSurah?: number) => {
      setIsFetching(true);
      setFetchError(null);
      try {
        const params = new URLSearchParams();
        if (scopedSurah) {
          params.set('surah', String(scopedSurah));
        }
        const exclude = Array.from(seenKeysRef.current).slice(-250);
        if (exclude.length > 0) {
          params.set('exclude', exclude.join(','));
        }
        const res = await fetch(`/api/quran/random?${params.toString()}`);
        if (!res.ok) {
          throw new Error('Could not load a new verse right now.');
        }
        const data = (await res.json()) as VerseBundle;
        recordRecentSurah(data.verse.surahNumber);
        pushNewBundle(data);
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : 'Network error while fetching verse. Please retry.'
        );
      } finally {
        setIsFetching(false);
      }
    },
    [pushNewBundle]
  );

  const fetchSpecificVerseBundle = useCallback(
    async (surahNumber: number, ayahNumber = 1) => {
      setIsFetching(true);
      setFetchError(null);
      try {
        const res = await fetch(
          `/api/quran/verse?surah=${encodeURIComponent(String(surahNumber))}&ayah=${encodeURIComponent(String(ayahNumber))}`
        );
        if (!res.ok) {
          throw new Error('Could not load that surah right now.');
        }
        const data = (await res.json()) as VerseBundle;
        recordRecentSurah(data.verse.surahNumber);
        pushNewBundle(data);
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : 'Network error while loading surah. Please retry.'
        );
      } finally {
        setIsFetching(false);
      }
    },
    [pushNewBundle]
  );

  // Register imperative handlers with VerseSessionContext so sidebar/bottom bar update in-place
  useEffect(() => {
    registerExplorerHandlers({
      onSelectSurah: (surahNumber) => {
        if (surahOnlyRandom) {
          void fetchRandomVerseBundle(surahNumber);
        } else {
          void fetchSpecificVerseBundle(surahNumber, 1);
        }
      },
      onNewVerse: () => {
        void fetchRandomVerseBundle(
          surahOnlyRandom && activeSurahFilter ? activeSurahFilter : undefined
        );
      },
      onToggleShare: () => {
        setShareMenuOpen((o) => !o);
      },
    });
    return () => registerExplorerHandlers(null);
  }, [
    activeSurahFilter,
    fetchRandomVerseBundle,
    fetchSpecificVerseBundle,
    registerExplorerHandlers,
    surahOnlyRandom,
  ]);

  // Handle ?surah=N deep-link from sidebar on other routes without synchronous setState in effect
  useEffect(() => {
    if (initialQueryHandledRef.current) return;
    initialQueryHandledRef.current = true;
    const surahParam = searchParams.get('surah');
    if (!surahParam) return;
    const n = Number.parseInt(surahParam, 10);
    if (Number.isNaN(n) || n < 1 || n > 114) return;

    let cancelled = false;
    void fetch(`/api/quran/verse?surah=${n}&ayah=1`)
      .then((res) => (res.ok ? (res.json() as Promise<VerseBundle>) : null))
      .then((data) => {
        if (!cancelled && data) {
          setActiveSurahFilter(n);
          recordRecentSurah(n);
          pushNewBundle(data);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [pushNewBundle, searchParams, setActiveSurahFilter]);

  const handleNextOrNew = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setIsFading(true);
      setTimeout(() => {
        setHistoryIndex(nextIdx);
        setIsFading(false);
        if (nextIdx >= history.length - 1) {
          stageRef.current?.focus({ preventScroll: true });
        }
      }, 100);
      return;
    }
    void fetchRandomVerseBundle(
      surahOnlyRandom && activeSurahFilter ? activeSurahFilter : undefined
    );
  }, [
    activeSurahFilter,
    fetchRandomVerseBundle,
    history.length,
    historyIndex,
    surahOnlyRandom,
  ]);

  const handlePrevHistory = useCallback(() => {
    if (historyIndex <= 0) return;
    const prevIdx = Math.max(0, historyIndex - 1);
    setIsFading(true);
    setTimeout(() => {
      setHistoryIndex(prevIdx);
      setIsFading(false);
      if (prevIdx <= 0) {
        stageRef.current?.focus({ preventScroll: true });
      }
    }, 100);
  }, [historyIndex]);

  // Desktop keyboard navigation: Space / ArrowRight for new/next, ArrowLeft for previous
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextOrNew();
      } else if (e.key === 'ArrowLeft') {
        if (historyIndex > 0) {
          e.preventDefault();
          handlePrevHistory();
        }
      } else if (e.key === ' ' && tag !== 'button' && tag !== 'a') {
        e.preventDefault();
        void fetchRandomVerseBundle(
          surahOnlyRandom && activeSurahFilter ? activeSurahFilter : undefined
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeSurahFilter,
    fetchRandomVerseBundle,
    handleNextOrNew,
    handlePrevHistory,
    historyIndex,
    surahOnlyRandom,
  ]);

  const isThisAyahPlaying =
    isPlaying &&
    currentSurah === verse.surahNumber &&
    currentAyah === verse.ayahNumber;

  const handlePlayThisAyah = () => {
    if (isThisAyahPlaying) {
      void togglePlayPause();
    } else {
      void playAyah(verse.surahNumber, verse.ayahNumber);
    }
  };

  const handleToggleBookmark = () => {
    toggleBookmark({
      surahNumber: verse.surahNumber,
      ayahNumber: verse.ayahNumber,
      surahNameTranslit: verse.surahNameTranslit,
      surahNameArabic: verse.surahNameArabic,
      arabicSnippet: verse.arabicText,
      translationSnippet: activeTranslation?.text ?? '',
      savedAt: new Date().toISOString(),
    });
  };

  const langCode: TranslationLanguageCode = activeTabMeta?.code ?? 'english';
  const shareText = formatVerseCopyText(verse, langCode);
  const sharePermalink = getVersePermalink(verse.surahNumber, verse.ayahNumber, langCode);

  const handleCopyVerse = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadCard = async () => {
    setIsGeneratingImage(true);
    try {
      const tr = activeTranslation;
      const attrParts = [
        tr?.attribution.translator ?? tr?.attribution.sourceName,
        tr?.attribution.version,
      ].filter(Boolean);
      const blob = await renderVerseCardBlob({
        surahLabel: `${verse.surahNameTranslit} (${verse.surahNameEnglish})`,
        surahArabic: verse.surahNameArabic,
        reference: `${verse.surahNumber}:${verse.ayahNumber}`,
        arabicText: verse.arabicText,
        translationText: tr?.text,
        translationLang: langCode,
        attributionText: attrParts.join(' · ') || 'quran.zakisu.com',
      });

      const file = new File(
        [blob],
        `quran-${verse.surahNumber}-${verse.ayahNumber}.png`,
        { type: 'image/png' }
      );

      if (
        typeof navigator !== 'undefined' &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `Surah ${verse.surahNameTranslit} ${verse.surahNumber}:${verse.ayahNumber}`,
          text: shareText,
          files: [file],
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quran-${verse.surahNumber}-${verse.ayahNumber}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col px-4 py-6 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
      {/* Main Verse Stage (verse-first, zero clutter above) */}
      <article
        id="verse-stage"
        ref={(el) => {
          stageRef.current = el;
          registerVerseStageRef(el);
        }}
        tabIndex={-1}
        aria-label={`Surah ${verse.surahNameTranslit}, Ayah ${verse.ayahNumber}`}
        className="flex flex-col gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-soft)] focus:outline-none sm:p-10"
      >
        {/* Reference + History Stepping Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              Surah {verse.surahNumber}:{verse.ayahNumber}
            </span>
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {verse.surahNameTranslit}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              ({verse.surahNameEnglish}) · Juz {verse.juz}
            </span>
            {surahOnlyRandom && activeSurahFilter === verse.surahNumber && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                <Shuffle className="h-3 w-3" aria-hidden="true" />
                Scoped to surah
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              dir="rtl"
              lang="ar"
              className="font-arabic text-xl font-bold text-[var(--text-secondary)]"
            >
              {verse.surahNameArabic}
            </span>
            {history.length > 1 && (
              <div className="ml-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevHistory}
                  disabled={historyIndex <= 0}
                  aria-label="Previous verse in session"
                  title="Previous verse (Left arrow)"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="px-1 text-[11px] tabular-nums text-[var(--text-muted)]">
                  {historyIndex + 1}/{history.length}
                </span>
                <button
                  type="button"
                  onClick={handleNextOrNew}
                  disabled={historyIndex >= history.length - 1}
                  aria-label="Next verse in history"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-35"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Verse Body with gentle fade */}
        <div
          className={`verse-fade flex flex-col gap-6 ${
            isFading ? 'opacity-40' : 'opacity-100'
          }`}
        >
          {/* Large Arabic Verse */}
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-right text-[2rem] leading-[2.25] text-[var(--text-primary)] sm:text-[2.5rem] sm:leading-[2.3]"
          >
            {verse.arabicText}
            <span className="mr-2 inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-[var(--border-strong)] px-2 font-sans text-xs font-medium text-[var(--text-secondary)] align-middle">
              {verse.ayahNumber}
            </span>
          </p>

          {/* Translation */}
          {activeTranslation ? (
            <p
              dir={activeTabMeta?.dir ?? 'ltr'}
              lang={activeTabMeta?.bcp47 ?? 'en'}
              className={`text-base leading-[1.85] text-[var(--text-secondary)] sm:text-[1.15rem] ${
                activeTabMeta?.code === 'amharic' ? 'font-ethiopic' : ''
              }`}
            >
              {activeTranslation.text}
            </p>
          ) : null}
        </div>

        {/* Language Tabs (switch translation in place) */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Translation language"
              className="flex flex-wrap items-center gap-1.5"
            >
              {availableTabs.map((lang) => {
                const isActive = lang.code === activeTabMeta?.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={`min-h-[40px] rounded-xl px-3.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            <span className="hidden text-[11px] text-[var(--text-muted)] lg:inline">
              Space / ← → for navigation
            </span>
          </div>

          <AttributionLine
            arabicAttribution={verse.arabicAttribution}
            translationAttribution={activeTranslation?.attribution}
          />
        </div>

        {fetchError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-primary)]"
          >
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() =>
                void fetchRandomVerseBundle(
                  surahOnlyRandom && activeSurahFilter ? activeSurahFilter : undefined
                )
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 font-medium text-[var(--accent-ink)]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Primary Interaction Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={isFetching}
            onClick={() =>
              void fetchRandomVerseBundle(
                surahOnlyRandom && activeSurahFilter ? activeSurahFilter : undefined
              )
            }
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] shadow-sm transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            <span>New verse</span>
          </button>

          <button
            type="button"
            onClick={handlePlayThisAyah}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            {isThisAyahPlaying ? (
              <Pause className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            )}
            <span>{isThisAyahPlaying ? 'Pause ayah' : 'Play ayah'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              contextSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            <span>Context</span>
          </button>

          <button
            type="button"
            aria-expanded={shareMenuOpen}
            onClick={() => setShareMenuOpen((o) => !o)}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <Share2 className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            <span>Share</span>
          </button>

          <button
            type="button"
            aria-pressed={saved}
            onClick={handleToggleBookmark}
            className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-medium transition-colors ${
              saved
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${saved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {/* Share Drawer / Inline Panel */}
        {shareMenuOpen && (
          <div
            role="region"
            aria-label="Share verse options"
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
          >
            <button
              type="button"
              onClick={() => void handleCopyVerse()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] shadow-2xs hover:bg-[var(--bg-hover)]"
            >
              {copiedNotice ? (
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              )}
              <span>{copiedNotice ? 'Copied with attribution' : 'Copy verse'}</span>
            </button>

            <button
              type="button"
              disabled={isGeneratingImage}
              onClick={() => void handleDownloadCard()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] shadow-2xs hover:bg-[var(--bg-hover)] disabled:opacity-60"
            >
              {isGeneratingImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              )}
              <span>Share as image</span>
            </button>

            <a
              href={getWhatsAppShareUrl(shareText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] shadow-2xs hover:bg-[var(--bg-hover)]"
            >
              <span>WhatsApp</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>

            <a
              href={getTelegramShareUrl(sharePermalink, shareText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] shadow-2xs hover:bg-[var(--bg-hover)]"
            >
              <span>Telegram</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
          </div>
        )}
      </article>

      {/* Exploration Paths Below the Fold */}
      <div className="mt-14 flex flex-col gap-6">
        <section
          id="verse-context"
          ref={contextSectionRef}
          aria-labelledby="context-heading"
          className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h2
                id="context-heading"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Read in Context
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Surrounding ayahs in Surah {verse.surahNameTranslit}
              </p>
            </div>
            <Link
              href={`/read/${langCode}/${verse.surahNumber}#${verse.surahNumber}-${verse.ayahNumber}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
            >
              <span>Continue this surah</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-4">
            {contextVerses.map((ctxVerse) => {
              const isCurrent = ctxVerse.ayahNumber === verse.ayahNumber;
              const ctxTr =
                ctxVerse.translations[langCode] ??
                Object.values(ctxVerse.translations)[0];
              return (
                <div
                  key={ctxVerse.ayahNumber}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isCurrent
                      ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/50'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void fetchSpecificVerseBundle(
                          ctxVerse.surahNumber,
                          ctxVerse.ayahNumber
                        )
                      }
                      className="text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      Ayah {ctxVerse.surahNumber}:{ctxVerse.ayahNumber}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void playAyah(ctxVerse.surahNumber, ctxVerse.ayahNumber)
                      }
                      aria-label={`Play ayah ${ctxVerse.surahNumber}:${ctxVerse.ayahNumber}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)]"
                    >
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Listen</span>
                    </button>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic mt-2 text-right text-xl leading-[2.1] text-[var(--text-primary)]"
                  >
                    {ctxVerse.arabicText}
                  </p>
                  {ctxTr && (
                    <p
                      dir={activeTabMeta?.dir ?? 'ltr'}
                      lang={activeTabMeta?.bcp47 ?? 'en'}
                      className={`mt-2 text-sm leading-relaxed text-[var(--text-secondary)] ${
                        langCode === 'amharic' ? 'font-ethiopic' : ''
                      }`}
                    >
                      {ctxTr.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {surahMeta && (
          <section
            aria-labelledby="continue-surah-heading"
            className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center sm:p-8"
          >
            <div>
              <h2
                id="continue-surah-heading"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Continue Surah {surahMeta.transliteration}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {surahMeta.englishMeaning} · {surahMeta.revelationType} ·{' '}
                {surahMeta.ayahCount} ayahs · Juz {surahMeta.juzStart}
                {surahMeta.juzEnd !== surahMeta.juzStart
                  ? `–${surahMeta.juzEnd}`
                  : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void playSurah(verse.surahNumber, verse.ayahNumber)
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <Play className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Play full surah</span>
              </button>
              <Link
                href={`/read/${langCode}/${verse.surahNumber}#${verse.surahNumber}-${verse.ayahNumber}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                <span>Open full reader</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}

        {verse.tafsir && (
          <section
            aria-labelledby="tafsir-heading"
            className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
          >
            <button
              type="button"
              id="tafsir-heading"
              aria-expanded={tafsirOpen}
              onClick={() => setTafsirOpen((o) => !o)}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
            >
              <div>
                <div className="text-base font-semibold text-[var(--text-primary)]">
                  Tafsir · {verse.tafsir.title}
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Concise Arabic commentary ({verse.tafsir.attribution.publisher})
                </p>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[var(--text-secondary)] transition-transform ${
                  tafsirOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {tafsirOpen && (
              <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
                <p
                  dir={verse.tafsir.dir}
                  lang={verse.tafsir.bcp47}
                  className="font-arabic text-right text-xl leading-[2.1] text-[var(--text-primary)]"
                >
                  {verse.tafsir.text}
                </p>
                <div className="mt-3">
                  <AttributionLine translationAttribution={verse.tafsir.attribution} compact />
                </div>
              </div>
            )}
          </section>
        )}

        {relatedHadith && (
          <section
            aria-labelledby="related-hadith-heading"
            className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2">
                <ScrollText className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <h2
                    id="related-hadith-heading"
                    className="text-base font-semibold text-[var(--text-primary)]"
                  >
                    Related Hadith for Reflection
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {relatedHadith.sectionTitle
                      ? `${relatedHadith.collectionName} — ${relatedHadith.sectionTitle}`
                      : relatedHadith.referenceText}
                  </p>
                </div>
              </div>
              <Link
                href={`/hadith/${relatedHadith.collectionId}/item/${relatedHadith.hadithNumber}`}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <span>Open hadith</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {relatedHadith.arabicText && (
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-right text-lg leading-[2] text-[var(--text-primary)]"
                >
                  {relatedHadith.arabicText}
                </p>
              )}
              {relatedHadith.translations.english && (
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {relatedHadith.translations.english.text}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-muted)]">
                <span>{relatedHadith.referenceText}</span>
                <AttributionLine translationAttribution={relatedHadith.attribution} compact />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
