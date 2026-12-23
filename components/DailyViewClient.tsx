'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Pause,
  Play,
} from 'lucide-react';
import type {
  Hadith,
  TranslationLanguageCode,
  TranslationLanguageMeta,
  Verse,
} from '@/lib/content/types';
import { useAudio } from './AudioContext';
import { useVerseSession } from './VerseSessionContext';
import { AttributionLine } from './AttributionLine';
import { HadithCard } from './HadithCard';
import {
  formatVerseCopyText,
  getTelegramShareUrl,
  getWhatsAppShareUrl,
  renderVerseCardBlob,
} from '@/lib/share';
import { getSiteUrl } from '@/lib/feature-flags';

export function DailyViewClient({
  dateIso,
  verse,
  hadith,
  languages,
}: {
  dateIso: string;
  verse: Verse;
  hadith: Hadith;
  languages: TranslationLanguageMeta[];
}) {
  const { selectedLanguage, setSelectedLanguage } = useVerseSession();
  const { isPlaying, currentSurah, currentAyah, playAyah, togglePlayPause } =
    useAudio();

  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const availableTabs = languages.filter((l) => Boolean(verse.translations[l.code]));
  const activeTabMeta =
    availableTabs.find((l) => l.code === selectedLanguage) ?? availableTabs[0];
  const langCode: TranslationLanguageCode = activeTabMeta?.code ?? 'english';
  const activeTranslation = verse.translations[langCode];

  const isPlayingDaily =
    isPlaying &&
    currentSurah === verse.surahNumber &&
    currentAyah === verse.ayahNumber;

  const dailyUrl = `${getSiteUrl()}/daily`;
  const shareText = `${formatVerseCopyText(verse, langCode)}\n\nDaily Reflection (${dateIso}): ${dailyUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadImage = async () => {
    setDownloading(true);
    try {
      const attrParts = [
        activeTranslation?.attribution.translator ??
          activeTranslation?.attribution.sourceName,
        activeTranslation?.attribution.version,
      ].filter(Boolean);

      const blob = await renderVerseCardBlob({
        surahLabel: `Daily Reflection · ${verse.surahNameTranslit}`,
        surahArabic: verse.surahNameArabic,
        reference: `${verse.surahNumber}:${verse.ayahNumber} (${dateIso})`,
        arabicText: verse.arabicText,
        translationText: activeTranslation?.text,
        translationLang: langCode,
        attributionText: attrParts.join(' · ') || 'quran.zakisu.com',
        hadithSnippet: hadith.translations.english
          ? {
              text: hadith.translations.english.text,
              reference: hadith.referenceText,
            }
          : undefined,
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `daily-quran-hadith-${dateIso}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Share & Download Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <button
          type="button"
          disabled={downloading}
          onClick={() => void handleDownloadImage()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Download image (PNG)</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{copied ? 'Copied' : 'Copy text'}</span>
        </button>

        <a
          href={getWhatsAppShareUrl(shareText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          <span>WhatsApp</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
        </a>

        <a
          href={getTelegramShareUrl(dailyUrl, shareText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          <span>Telegram</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
        </a>
      </div>

      {/* Verse of the Day */}
      <section
        aria-labelledby="daily-verse-heading"
        className="flex flex-col gap-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-soft)] sm:p-9"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              Verse of the Day
            </span>
            <h2
              id="daily-verse-heading"
              className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]"
            >
              {verse.surahNameTranslit} {verse.surahNumber}:{verse.ayahNumber} ·{' '}
              {verse.surahNameEnglish}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isPlayingDaily) void togglePlayPause();
                else void playAyah(verse.surahNumber, verse.ayahNumber);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--accent)]"
            >
              {isPlayingDaily ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isPlayingDaily ? 'Pause' : 'Play ayah'}</span>
            </button>

            <Link
              href={`/read/${langCode}/${verse.surahNumber}#${verse.surahNumber}-${verse.ayahNumber}`}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <span>Read surah</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-right text-[1.9rem] leading-[2.2] text-[var(--text-primary)] sm:text-[2.3rem]"
        >
          {verse.arabicText}
        </p>

        {activeTranslation && (
          <p
            dir={activeTabMeta?.dir ?? 'ltr'}
            lang={activeTabMeta?.bcp47 ?? 'en'}
            className={`text-base leading-[1.85] text-[var(--text-secondary)] sm:text-lg ${
              langCode === 'amharic' ? 'font-ethiopic' : ''
            }`}
          >
            {activeTranslation.text}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5 pt-1" role="tablist" aria-label="Verse language">
          {availableTabs.map((lang) => (
            <button
              key={lang.code}
              type="button"
              role="tab"
              aria-selected={lang.code === langCode}
              onClick={() => setSelectedLanguage(lang.code)}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-medium ${
                lang.code === langCode
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>

        <AttributionLine
          arabicAttribution={verse.arabicAttribution}
          translationAttribution={activeTranslation?.attribution}
        />
      </section>

      {/* Hadith of the Day */}
      <section aria-labelledby="daily-hadith-sec-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="daily-hadith-sec-heading"
            className="text-lg font-semibold text-[var(--text-primary)]"
          >
            Hadith of the Day
          </h2>
          <Link
            href="/hadith"
            className="text-xs font-medium text-[var(--accent)] hover:underline"
          >
            Browse all collections →
          </Link>
        </div>
        <HadithCard hadith={hadith} />
      </section>
    </div>
  );
}
