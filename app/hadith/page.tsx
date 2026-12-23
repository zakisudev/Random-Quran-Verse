import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getDailySelection, getHadithCollections } from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { HadithCard } from '@/components/HadithCard';
import { HadithSearchClient } from '@/components/HadithSearchClient';
import { AttributionLine } from '@/components/AttributionLine';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Hadith Collections & Hadith of the Day',
  description:
    'Read the Hadith of the Day and browse authentic Sunni hadith collections including Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami at-Tirmidhi, Sunan an-Nasai, Ibn Majah, and Muwatta Malik.',
  alternates: {
    canonical: '/hadith',
  },
};

export default async function HadithHomePage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [collections, daily] = await Promise.all([
    getHadithCollections(),
    getDailySelection(todayIso),
  ]);

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Hadith', item: `${siteUrl}/hadith` },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:px-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--accent)]">
            Home
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-[var(--text-primary)]">Hadith</span>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Hadith Collections
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Today&apos;s featured narration alongside seven major hadith books with Arabic text, English translation, scholar grades, and source references.
        </p>
      </header>

      {/* Deterministic Hadith of the Day */}
      <section aria-labelledby="daily-hadith-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="daily-hadith-heading"
            className="text-lg font-semibold text-[var(--text-primary)]"
          >
            Hadith of the Day · {todayIso}
          </h2>
          <Link
            href="/daily"
            className="text-xs font-medium text-[var(--accent)] hover:underline"
          >
            View Verse + Hadith Daily Card →
          </Link>
        </div>
        <HadithCard hadith={daily.hadith} />
      </section>

      {/* Search */}
      <HadithSearchClient collections={collections} />

      {/* Browse Collections */}
      <section aria-labelledby="collections-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="collections-heading"
            className="text-lg font-semibold text-[var(--text-primary)]"
          >
            Browse by Collection
          </h2>
          <AttributionLine translationAttribution={collections[0]?.attribution} compact />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {collections.map((col) => (
            <div
              key={col.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-soft)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {col.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {col.categories.length} books · {col.totalHadiths.toLocaleString()} hadiths
                    </p>
                  </div>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-xl font-bold text-[var(--accent)]"
                  >
                    {col.arabicName}
                  </span>
                </div>

                {/* Top sample category pills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {col.categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/hadith/${col.id}/${cat.id}`}
                      className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                    >
                      {cat.title}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href={`/hadith/${col.id}`}
                className="inline-flex min-h-[42px] items-center justify-between rounded-2xl bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
              >
                <span>Explore all {col.categories.length} books</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
