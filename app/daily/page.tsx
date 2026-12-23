import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAvailableQuranLanguages, getDailySelection } from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { DailyViewClient } from '@/components/DailyViewClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Daily Quran Verse & Hadith Reflection',
  description:
    'Today’s selected Quran verse and authentic Hadith for daily reflection — read, listen, download as a shareable image card, and share via WhatsApp or Telegram.',
  alternates: {
    canonical: '/daily',
  },
  openGraph: {
    type: 'article',
    title: 'Daily Quran Verse & Hadith | quran.zakisu.com',
    description:
      'Today’s selected Quran verse and authentic Hadith for reflection and sharing.',
    url: `${getSiteUrl()}/daily`,
  },
};

export default async function DailyPage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [daily, languages] = await Promise.all([
    getDailySelection(todayIso),
    getAvailableQuranLanguages(),
  ]);

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Daily Reflection', item: `${siteUrl}/daily` },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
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
          <span className="text-[var(--text-primary)]">Daily</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Daily Verse &amp; Hadith
          </h1>
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            {todayIso} (UTC)
          </span>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          One shared daily Quran verse and authentic narration for calm reflection and sharing.
        </p>
      </header>

      <DailyViewClient
        dateIso={todayIso}
        verse={daily.verse}
        hadith={daily.hadith}
        languages={languages}
      />
    </div>
  );
}
