import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getHadithCategory, getHadithCollections } from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { AttributionLine } from '@/components/AttributionLine';
import { HadithExplorerClient } from '@/components/HadithExplorerClient';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ collection: string }>;
}

export async function generateStaticParams() {
  const cols = await getHadithCollections();
  return cols.map((c) => ({ collection: c.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { collection } = await params;
  const cols = await getHadithCollections();
  const col = cols.find((c) => c.id === collection);
  if (!col) return { title: 'Collection Not Found' };

  return {
    title: `${col.name} — Books & Chapters`,
    description: `Browse all ${col.categories.length} books of ${col.name} (${col.arabicName}) with Arabic text, English translation, and scholar grading.`,
    alternates: {
      canonical: `/hadith/${col.id}`,
    },
  };
}

export default async function HadithCollectionPage({ params }: PageProps) {
  const { collection } = await params;
  const cols = await getHadithCollections();
  const col = cols.find((c) => c.id === collection);
  if (!col) notFound();

  const firstBook = col.categories[0]
    ? await getHadithCategory(col.id, col.categories[0].id).catch(() => null)
    : null;
  const featuredHadith = firstBook?.hadiths[0] ?? null;

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Hadith', item: `${siteUrl}/hadith` },
      {
        '@type': 'ListItem',
        position: 3,
        name: col.name,
        item: `${siteUrl}/hadith/${col.id}`,
      },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="flex flex-col gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--accent)]">
            Home
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <Link href="/hadith" className="hover:text-[var(--accent)]">
            Hadith
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-[var(--text-primary)]">{col.name}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {col.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {col.categories.length} books · {col.totalHadiths.toLocaleString()} indexed narrations
            </p>
          </div>
          <span
            dir="rtl"
            lang="ar"
            className="font-arabic text-3xl font-bold text-[var(--accent)]"
          >
            {col.arabicName}
          </span>
        </div>

        <AttributionLine translationAttribution={col.attribution} compact />
      </header>

      {featuredHadith && (
        <HadithExplorerClient
          initialHadith={featuredHadith}
          lockedCollectionId={col.id}
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {col.categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/hadith/${col.id}/${cat.id}`}
            className="group flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)] tabular-nums">
                {cat.id}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                  {cat.title}
                </h2>
                {cat.hadithCount ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    ~{cat.hadithCount} hadiths
                  </p>
                ) : null}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent)]" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
