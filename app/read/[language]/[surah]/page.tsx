import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight, Link2 } from 'lucide-react';
import {
  QURAN_SURAHS,
  getAvailableQuranLanguages,
  getSurah,
  getSurahMetaByNumber,
} from '@/lib/content';
import type { TranslationLanguageCode } from '@/lib/content/types';
import { getSiteUrl } from '@/lib/feature-flags';
import { AttributionLine } from '@/components/AttributionLine';
import {
  SurahReaderToolbar,
  SurahVerseActions,
} from '@/components/SurahReaderClient';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ language: string; surah: string }>;
}

export async function generateStaticParams() {
  const languages = await getAvailableQuranLanguages();
  const params: { language: string; surah: string }[] = [];

  for (const lang of languages) {
    for (const s of QURAN_SURAHS) {
      params.push({
        language: lang.code,
        surah: String(s.number),
      });
    }
  }
  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { language, surah } = await params;
  const surahNum = Number.parseInt(surah, 10);
  const languages = await getAvailableQuranLanguages();
  const langMeta = languages.find((l) => l.code === language);
  const surahMeta = getSurahMetaByNumber(surahNum);

  if (!langMeta || !surahMeta || String(surahNum) !== surah) {
    return { title: 'Surah Not Found' };
  }

  const siteUrl = getSiteUrl();
  const canonical = `/read/${langMeta.code}/${surahMeta.number}`;
  const alternatesLanguages: Record<string, string> = {};
  for (const l of languages) {
    alternatesLanguages[l.hreflang] = `${siteUrl}/read/${l.code}/${surahMeta.number}`;
  }
  alternatesLanguages['x-default'] = `${siteUrl}/read/english/${surahMeta.number}`;

  const title = `Surah ${surahMeta.transliteration} — ${langMeta.label} Translation`;
  const description = `Read Surah ${surahMeta.transliteration} (${surahMeta.englishMeaning}, ${surahMeta.ayahCount} ayahs) in Uthmani Arabic with ${langMeta.label} translation by ${langMeta.attribution.translator ?? langMeta.attribution.sourceName}.`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: alternatesLanguages,
    },
    openGraph: {
      type: 'article',
      title: `${title} | quran.zakisu.com`,
      description,
      url: `${siteUrl}${canonical}`,
    },
    twitter: {
      card: 'summary',
      title: `${title} | quran.zakisu.com`,
      description,
    },
  };
}

export default async function SurahReadPage({ params }: PageProps) {
  const { language, surah } = await params;
  const surahNum = Number.parseInt(surah, 10);

  const languages = await getAvailableQuranLanguages();
  const langMeta = languages.find((l) => l.code === language);
  if (!langMeta || Number.isNaN(surahNum) || String(surahNum) !== surah) {
    notFound();
  }

  const surahData = await getSurah(surahNum, langMeta.code as TranslationLanguageCode);
  if (!surahData) {
    notFound();
  }

  const prevSurah = surahNum > 1 ? getSurahMetaByNumber(surahNum - 1) : undefined;
  const nextSurah = surahNum < 114 ? getSurahMetaByNumber(surahNum + 1) : undefined;
  const siteUrl = getSiteUrl();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Read Quran', item: `${siteUrl}/read` },
      {
        '@type': 'ListItem',
        position: 3,
        name: `Surah ${surahData.meta.transliteration} (${langMeta.label})`,
        item: `${siteUrl}/read/${langMeta.code}/${surahData.meta.number}`,
      },
    ],
  };

  const showBismillahBanner = surahNum !== 1 && surahNum !== 9;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--accent)]">
          Home
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <Link href="/read" className="hover:text-[var(--accent)]">
          Read
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-[var(--text-primary)]">
          {surahData.meta.number}. {surahData.meta.transliteration} ({langMeta.label})
        </span>
      </nav>

      {/* Surah Header */}
      <header className="flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              Surah {surahData.meta.number} of 114
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {surahData.meta.transliteration} — {langMeta.label}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {surahData.meta.englishMeaning} · {surahData.meta.revelationType} ·{' '}
              {surahData.meta.ayahCount} ayahs · Juz {surahData.meta.juzStart}
              {surahData.meta.juzEnd !== surahData.meta.juzStart
                ? `–${surahData.meta.juzEnd}`
                : ''}
            </p>
          </div>

          <div
            dir="rtl"
            lang="ar"
            className="font-arabic text-3xl font-bold text-[var(--text-primary)] sm:text-4xl"
          >
            {surahData.meta.nameArabic}
          </div>
        </div>

        <AttributionLine
          arabicAttribution={surahData.verses[0]?.arabicAttribution}
          translationAttribution={surahData.attribution}
        />
      </header>

      {/* Sticky Toolbar */}
      <SurahReaderToolbar
        surahNumber={surahData.meta.number}
        surahName={surahData.meta.transliteration}
        activeLanguage={langMeta.code}
        availableLanguages={languages}
      />

      {/* Bismillah Header (except Surah 1 & Surah 9) */}
      {showBismillahBanner && (
        <div
          dir="rtl"
          lang="ar"
          className="font-arabic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-5 text-center text-2xl text-[var(--text-primary)] sm:text-3xl"
        >
          بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ
        </div>
      )}

      {/* Ayahs List (full surah server-rendered in initial HTML) */}
      <ol className="flex flex-col gap-4">
        {surahData.verses.map((verse) => {
          const anchorId = `${verse.surahNumber}-${verse.ayahNumber}`;
          const translation = verse.translations[langMeta.code];
          return (
            <li
              key={anchorId}
              id={anchorId}
              className="scroll-mt-28 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <a
                  href={`#${anchorId}`}
                  aria-label={`Link to Surah ${verse.surahNumber}, Ayah ${verse.ayahNumber}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] px-3 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {verse.surahNumber}:{verse.ayahNumber}
                  </span>
                </a>

                <SurahVerseActions verse={verse} language={langMeta.code} />
              </div>

              <div className="mt-5 flex flex-col gap-5">
                <p
                  dir="rtl"
                  lang="ar"
                  style={{ fontSize: 'calc(1.75rem * var(--reader-scale, 1))' }}
                  className="font-arabic text-right leading-[2.2] text-[var(--text-primary)]"
                >
                  {verse.arabicText}
                </p>

                {translation && (
                  <p
                    dir={langMeta.dir}
                    lang={langMeta.bcp47}
                    style={{ fontSize: 'calc(1.02rem * var(--reader-scale, 1))' }}
                    className={`leading-[1.8] text-[var(--text-secondary)] ${
                      langMeta.code === 'amharic' ? 'font-ethiopic' : ''
                    }`}
                  >
                    {translation.text}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Previous / Next Surah Navigation */}
      <nav
        aria-label="Surah navigation"
        className="flex flex-col justify-between gap-3 pt-2 sm:flex-row"
      >
        {prevSurah ? (
          <Link
            href={`/read/${langMeta.code}/${prevSurah.number}`}
            className="flex min-h-[56px] flex-1 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--accent)]"
          >
            <ChevronLeft className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Previous Surah</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {prevSurah.number}. {prevSurah.transliteration}
              </div>
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {nextSurah ? (
          <Link
            href={`/read/${langMeta.code}/${nextSurah.number}`}
            className="flex min-h-[56px] flex-1 items-center justify-end gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-right hover:border-[var(--accent)]"
          >
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Next Surah</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {nextSurah.number}. {nextSurah.transliteration}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          </Link>
        ) : (
          <div className="flex-1" />
        )}
      </nav>
    </div>
  );
}
