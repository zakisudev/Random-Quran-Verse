import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllSurahMetas, getAvailableQuranLanguages } from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { ReadIndexClient } from '@/components/ReadIndexClient';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Read the Holy Quran — All 114 Surahs',
  description:
    'Browse and read all 114 surahs of the Holy Quran in Uthmani Arabic with Amharic, Afaan Oromo, Somali, and English translations and audio recitation.',
  alternates: {
    canonical: '/read',
  },
};

export default async function ReadIndexPage() {
  const [surahs, languages] = await Promise.all([
    getAllSurahMetas(),
    getAvailableQuranLanguages(),
  ]);

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Read Quran', item: `${siteUrl}/read` },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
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
          <span className="text-[var(--text-primary)]">Read Quran</span>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Read the Holy Quran
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          All 114 surahs with Uthmani Arabic text, verse-by-verse translations in{' '}
          {languages.map((l) => l.label).join(', ')}, and synchronized audio recitation.
        </p>

        {/* Direct SEO links per language for Surah 1 */}
        <div className="mt-1 flex flex-wrap gap-2 text-xs">
          {languages.map((lang) => (
            <Link
              key={lang.code}
              href={`/read/${lang.code}/1`}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Start Al-Fatihah ({lang.label})
            </Link>
          ))}
        </div>
      </header>

      <ReadIndexClient surahs={surahs} languages={languages} />
    </div>
  );
}
