import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLibraryItems } from '@/lib/content';
import { getSiteUrl, isLibraryEnabled } from '@/lib/feature-flags';
import { LibraryBrowser } from '@/components/LibraryBrowser';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Islamic Library — Books, Articles & Audio',
  description:
    'Browse authentic Islamic books, articles, and audio resources in Amharic, Afaan Oromo, Somali, English, and Arabic.',
  alternates: {
    canonical: '/library',
  },
};

export default async function LibraryPage() {
  if (!isLibraryEnabled()) {
    notFound();
  }

  const { items } = await getLibraryItems();
  const siteUrl = getSiteUrl();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Library', item: `${siteUrl}/library` },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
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
          <span className="text-[var(--text-primary)]">Library</span>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Islamic Library
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          Curated books, articles, and audio resources in Amharic, Afaan Oromo, Somali, English, and Arabic.
        </p>
      </header>

      <LibraryBrowser items={items} />
    </div>
  );
}
