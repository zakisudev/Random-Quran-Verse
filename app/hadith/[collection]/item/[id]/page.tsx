import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHadithById, getHadithCollections } from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { HadithCard } from '@/components/HadithCard';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ collection: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { collection, id } = await params;
  const decodedId = decodeURIComponent(id);
  const hadith = await getHadithById(collection, decodedId);
  if (!hadith) return { title: 'Hadith Not Found' };

  const snippet = (hadith.translations.english?.text ?? '').slice(0, 155);
  return {
    title: `${hadith.collectionName} #${hadith.hadithNumber}`,
    description: snippet || `Read ${hadith.referenceText} in Arabic and English.`,
    alternates: {
      canonical: `/hadith/${collection}/item/${encodeURIComponent(hadith.hadithNumber)}`,
    },
  };
}

export default async function HadithDetailPage({ params }: PageProps) {
  const { collection, id } = await params;
  const decodedId = decodeURIComponent(id);
  const [hadith, collections] = await Promise.all([
    getHadithById(collection, decodedId),
    getHadithCollections(),
  ]);

  if (!hadith) notFound();
  const colMeta = collections.find((c) => c.id === collection);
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
        name: hadith.collectionName,
        item: `${siteUrl}/hadith/${hadith.collectionId}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: `Hadith #${hadith.hadithNumber}`,
        item: `${siteUrl}/hadith/${hadith.collectionId}/item/${encodeURIComponent(hadith.hadithNumber)}`,
      },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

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
          href={`/hadith/${hadith.collectionId}`}
          className="hover:text-[var(--accent)]"
        >
          {colMeta?.name ?? hadith.collectionName}
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-[var(--text-primary)]">#{hadith.hadithNumber}</span>
      </nav>

      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
        {hadith.referenceText}
      </h1>

      <HadithCard hadith={hadith} linkToItem={false} />

      <div className="flex flex-wrap gap-3">
        {hadith.sectionId && (
          <Link
            href={`/hadith/${hadith.collectionId}/${hadith.sectionId}`}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            Back to {hadith.sectionTitle ?? `Book ${hadith.sectionId}`}
          </Link>
        )}
        <Link
          href={`/hadith/${hadith.collectionId}`}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          All {hadith.collectionName} Books
        </Link>
      </div>
    </div>
  );
}
