'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, ScrollText } from 'lucide-react';
import type { Hadith, TranslationLanguageCode } from '@/lib/content/types';
import { AttributionLine } from './AttributionLine';

const LANG_LABELS: Record<TranslationLanguageCode, { label: string; bcp47: string }> = {
  english: { label: 'English', bcp47: 'en' },
  amharic: { label: 'Amharic', bcp47: 'am' },
  oromo: { label: 'Afaan Oromo', bcp47: 'om' },
  somali: { label: 'Somali', bcp47: 'so' },
};

export function HadithCard({
  hadith,
  linkToItem = true,
  anchorId,
}: {
  hadith: Hadith;
  linkToItem?: boolean;
  anchorId?: string;
}) {
  const availableTranslations = Object.entries(hadith.translations) as [
    TranslationLanguageCode,
    NonNullable<Hadith['translations'][TranslationLanguageCode]>,
  ][];

  const [viewMode, setViewMode] = useState<'both' | 'arabic' | TranslationLanguageCode>(
    'both'
  );
  const [copied, setCopied] = useState(false);

  const primaryTranslation = availableTranslations[0]?.[1];

  const handleCopy = async () => {
    const parts = [
      hadith.referenceText,
      hadith.arabicText ?? '',
      primaryTranslation?.text ?? '',
      `Source: ${hadith.attribution.sourceName} (${hadith.attribution.sourceUrl})`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join('\n\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <article
      id={anchorId}
      className="scroll-mt-24 flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-soft)] sm:p-7"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
            {hadith.collectionName} #{hadith.hadithNumber}
          </span>
          {hadith.sectionTitle && (
            <span className="text-xs text-[var(--text-muted)]">
              {hadith.sectionTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Language filter tabs (shown only for languages present on this hadith) */}
          <div className="flex flex-wrap gap-1" role="group" aria-label="Hadith language view">
            {hadith.arabicText && availableTranslations.length > 0 && (
              <button
                type="button"
                onClick={() => setViewMode('both')}
                className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-medium ${
                  viewMode === 'both'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                All
              </button>
            )}
            {hadith.arabicText && (
              <button
                type="button"
                onClick={() => setViewMode('arabic')}
                className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-medium ${
                  viewMode === 'arabic'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                Arabic
              </button>
            )}
            {availableTranslations.map(([code]) => (
              <button
                key={code}
                type="button"
                onClick={() => setViewMode(code)}
                className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-medium ${
                  viewMode === code
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {LANG_LABELS[code]?.label ?? code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={`Copy hadith ${hadith.hadithNumber}`}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {linkToItem && (
            <Link
              href={`/hadith/${hadith.collectionId}/item/${encodeURIComponent(hadith.hadithNumber)}`}
              aria-label={`Open permanent page for ${hadith.referenceText}`}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Arabic text */}
      {hadith.arabicText && (viewMode === 'both' || viewMode === 'arabic') && (
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-right text-xl leading-[2.1] text-[var(--text-primary)] sm:text-2xl"
        >
          {hadith.arabicText}
        </p>
      )}

      {/* Translations */}
      {availableTranslations.map(([code, tr]) => {
        if (viewMode !== 'both' && viewMode !== code) return null;
        return (
          <p
            key={code}
            dir="ltr"
            lang={LANG_LABELS[code]?.bcp47 ?? 'en'}
            className={`text-[15px] leading-[1.85] text-[var(--text-secondary)] sm:text-base ${
              code === 'amharic' ? 'font-ethiopic' : ''
            }`}
          >
            {tr.text}
          </p>
        );
      })}

      {/* Explanation (Phase 2 HadeethEnc) */}
      {hadith.explanation && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Explanation
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {hadith.explanation}
          </p>
        </div>
      )}

      {/* Grades + Reference + Attribution */}
      <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
        {hadith.grades.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {hadith.grades.map((g, i) => (
              <span
                key={`${g.scholar}-${i}`}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
              >
                <span className="font-semibold text-[var(--text-primary)]">{g.grade}</span>
                {g.scholar ? ` — ${g.scholar}` : ''}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>Reference: {hadith.referenceText}</span>
          <AttributionLine translationAttribution={hadith.attribution} compact />
        </div>
      </div>
    </article>
  );
}
