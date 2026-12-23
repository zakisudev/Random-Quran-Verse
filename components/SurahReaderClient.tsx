'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bookmark,
  Check,
  Copy,
  Minus,
  Pause,
  Play,
  Plus,
  Share2,
} from 'lucide-react';
import type {
  TranslationLanguageCode,
  TranslationLanguageMeta,
  Verse,
} from '@/lib/content/types';
import { useAudio } from './AudioContext';
import { useVerseSession } from './VerseSessionContext';
import { formatVerseCopyText, getVersePermalink } from '@/lib/share';
import {
  recordRecentSurah,
  setStoredFontScale,
  toggleBookmark,
} from '@/lib/storage';
import { useIsVerseBookmarked, useStoredFontScale } from '@/lib/usePrefs';

export function SurahReaderToolbar({
  surahNumber,
  surahName,
  activeLanguage,
  availableLanguages,
}: {
  surahNumber: number;
  surahName: string;
  activeLanguage: TranslationLanguageCode;
  availableLanguages: TranslationLanguageMeta[];
}) {
  const router = useRouter();
  const { setSelectedLanguage } = useVerseSession();
  const { isPlaying, currentSurah, syncSelection, playSurah, togglePlayPause } = useAudio();
  const fontScale = useStoredFontScale();

  useEffect(() => {
    recordRecentSurah(surahNumber);
    syncSelection(surahNumber, null);
  }, [surahNumber, syncSelection]);

  useEffect(() => {
    document.documentElement.style.setProperty('--reader-scale', String(fontScale));
  }, [fontScale]);

  const updateScale = (delta: number) => {
    const next = Math.min(1.45, Math.max(0.85, Number((fontScale + delta).toFixed(2))));
    setStoredFontScale(next);
    document.documentElement.style.setProperty('--reader-scale', String(next));
  };

  const handleLanguageSwitch = (code: TranslationLanguageCode) => {
    setSelectedLanguage(code);
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    router.push(`/read/${code}/${surahNumber}${hash}`);
  };

  const isThisSurahPlaying = isPlaying && currentSurah === surahNumber;

  return (
    <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 shadow-xs backdrop-blur-md lg:top-3">
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Switch translation language"
      >
        {availableLanguages.map((lang) => {
          const active = lang.code === activeLanguage;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleLanguageSwitch(lang.code)}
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

      <div className="flex items-center gap-2">
        <div
          role="group"
          aria-label="Font size controls"
          className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5"
        >
          <button
            type="button"
            onClick={() => updateScale(-0.1)}
            aria-label="Decrease reading font size"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="px-2 text-[11px] font-medium tabular-nums text-[var(--text-muted)]">
            {Math.round(fontScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => updateScale(0.1)}
            aria-label="Increase reading font size"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isThisSurahPlaying) void togglePlayPause();
            else void playSurah(surahNumber);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
        >
          {isThisSurahPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isThisSurahPlaying ? 'Pause' : `Listen ${surahName}`}</span>
        </button>
      </div>
    </div>
  );
}

export function SurahVerseActions({
  verse,
  language,
}: {
  verse: Verse;
  language: TranslationLanguageCode;
}) {
  const { isPlaying, currentSurah, currentAyah, playAyah, togglePlayPause } =
    useAudio();
  const saved = useIsVerseBookmarked(verse.surahNumber, verse.ayahNumber);
  const [copied, setCopied] = useState(false);

  const activeThisAyah =
    isPlaying &&
    currentSurah === verse.surahNumber &&
    currentAyah === verse.ayahNumber;

  const tr = verse.translations[language] ?? Object.values(verse.translations)[0];
  const copyText = formatVerseCopyText(verse, language);
  const permalink = getVersePermalink(verse.surahNumber, verse.ayahNumber, language);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `Surah ${verse.surahNameTranslit} ${verse.surahNumber}:${verse.ayahNumber}`,
          text: copyText,
          url: permalink,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await handleCopy();
  };

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => {
          if (activeThisAyah) void togglePlayPause();
          else void playAyah(verse.surahNumber, verse.ayahNumber);
        }}
        aria-label={
          activeThisAyah
            ? `Pause ayah ${verse.surahNumber}:${verse.ayahNumber}`
            : `Play ayah ${verse.surahNumber}:${verse.ayahNumber}`
        }
        className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl transition-colors ${
          activeThisAyah
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent)]'
        }`}
      >
        {activeThisAyah ? (
          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label={`Copy ayah ${verse.surahNumber}:${verse.ayahNumber}`}
        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => void handleShare()}
        aria-label={`Share ayah ${verse.surahNumber}:${verse.ayahNumber}`}
        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-pressed={saved}
        onClick={() => {
          toggleBookmark({
            surahNumber: verse.surahNumber,
            ayahNumber: verse.ayahNumber,
            surahNameTranslit: verse.surahNameTranslit,
            surahNameArabic: verse.surahNameArabic,
            arabicSnippet: verse.arabicText,
            translationSnippet: tr?.text ?? '',
            savedAt: new Date().toISOString(),
          });
        }}
        aria-label={`Save ayah ${verse.surahNumber}:${verse.ayahNumber}`}
        className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl transition-colors ${
          saved
            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Bookmark
          className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
