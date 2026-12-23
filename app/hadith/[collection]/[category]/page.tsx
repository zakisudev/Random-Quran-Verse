import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getHadithCategory, getHadithCollections } from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { HadithCard } from '@/components/HadithCard';
import { AttributionLine } from '@/components/AttributionLine';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ collection: string; category: string }>;
}

export async function generateStaticParams() {
  const cols = await getHadithCollections();
  // Pre-build the first book of each collection; remaining books render on-demand via ISR
  return cols
    .filter((c) => c.categories.length > 0)
    .map((c) => ({
      collection: c.id,
      category: c.categories[0].id,
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { collection, category } = await params;
  const cols = await getHadithCollections();
  const col = cols.find((c) => c.id === collection);
  const cat = col?.categories.find((c) => c.id === category);
  if (!col || !cat) return { title: 'Hadith Book Not Found' };

  return {
    title: `${cat.title} — ${col.name}`,
    description: `Read ${cat.title} from ${col.name} with Arabic text, English translation, and authentic scholar gradings.`,
    alternates: {
      canonical: `/hadith/${col.id}/${cat.id}`,
    },
  };
}

export default async function HadithCategoryPage({ params }: PageProps) {
  const { collection, category } = await params;
  const data = await getHadithCategory(collection, category);
  if (!data) notFound();

  const catIndex = data.collection.categories.findIndex((c) => c.id === category);
  const prevCat = catIndex > 0 ? data.collection.categories[catIndex - 1] : undefined;
  const nextCat =
    catIndex >= 0 && catIndex < data.collection.categories.length - 1
      ? data.collection.categories[catIndex + 1]
      : undefined;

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
        name: data.collection.name,
        item: `${siteUrl}/hadith/${data.collection.id}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: data.categoryTitle,
        item: `${siteUrl}/hadith/${data.collection.id}/${category}`,
      },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="flex flex-col gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-soft)]">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--accent)]">
            Home
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <Link href="/hadith" className="hover:text-[var(--accent)]">
            Hadith
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <Link
            href={`/hadith/${data.collection.id}`}
            className="hover:text-[var(--accent)]"
          >
            {data.collection.name}
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-[var(--text-primary)]">{data.categoryTitle}</span>
        </nav>

        <div>
          <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            Book {category} · {data.total} narrations
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {data.categoryTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {data.collection.name} ({data.collection.arabicName})
          </p>
        </div>

        <AttributionLine translationAttribution={data.collection.attribution} compact />
      </header>

      <div className="flex flex-col gap-4">
        {data.hadiths.map((hadith) => (
          <HadithCard
            key={hadith.id}
            hadith={hadith}
            anchorId={`hadith-${hadith.hadithNumber}`}
          />
        ))}
      </div>

      {/* Prev / Next Book */}
      <nav
        aria-label="Hadith book navigation"
        className="flex flex-col justify-between gap-3 pt-2 sm:flex-row"
      >
        {prevCat ? (
          <Link
            href={`/hadith/${data.collection.id}/${prevCat.id}`}
            className="flex min-h-[54px] flex-1 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--accent)]"
          >
            <ChevronLeft className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)]">Previous Book</div>
              <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {prevCat.title}
              </div>
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {nextCat ? (
          <Link
            href={`/hadith/${data.collection.id}/${nextCat.id}`}
            className="flex min-h-[54px] flex-1 items-center justify-end gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-right hover:border-[var(--accent)]"
          >
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)]">Next Book</div>
              <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {nextCat.title}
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
