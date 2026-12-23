import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download, ExternalLink } from 'lucide-react';
import { getLibraryItemById } from '@/lib/content';
import { getSiteUrl, isLibraryEnabled } from '@/lib/feature-flags';
import { AttributionLine } from '@/components/AttributionLine';

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  if (!isLibraryEnabled()) return { title: 'Not Found' };
  const { id } = await params;
  const item = await getLibraryItemById(decodeURIComponent(id));
  if (!item) return { title: 'Library Item Not Found' };

  return {
    title: item.title,
    description:
      item.description ??
      `${item.type} in ${item.language}${item.author ? ` by ${item.author}` : ''}.`,
    alternates: {
      canonical: `/library/${encodeURIComponent(item.id)}`,
    },
  };
}

export default async function LibraryItemPage({ params }: PageProps) {
  if (!isLibraryEnabled()) {
    notFound();
  }

  const { id } = await params;
  const item = await getLibraryItemById(decodeURIComponent(id));
  if (!item) notFound();

  const siteUrl = getSiteUrl();
  const schemaType = item.type === 'book' ? 'Book' : 'Article';
  const itemJsonLd = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: item.title,
    inLanguage: item.language,
    ...(item.author ? { author: { '@type': 'Person', name: item.author } } : {}),
    ...(item.translator
      ? { translator: { '@type': 'Person', name: item.translator } }
      : {}),
    url: item.sourceUrl,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Library', item: `${siteUrl}/library` },
      {
        '@type': 'ListItem',
        position: 3,
        name: item.title,
        item: `${siteUrl}/library/${encodeURIComponent(item.id)}`,
      },
    ],
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--accent)]">
          Home
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <Link href="/library" className="hover:text-[var(--accent)]">
          Library
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-[var(--text-primary)]">{item.title}</span>
      </nav>

      <article className="flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold capitalize text-[var(--accent)]">
            {item.type}
          </span>
          <span className="text-xs capitalize text-[var(--text-muted)]">
            {item.language}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{item.title}</h1>

        {item.author && (
          <p className="text-sm text-[var(--text-secondary)]">Author: {item.author}</p>
        )}
        {item.translator && (
          <p className="text-sm text-[var(--text-muted)]">
            Translator: {item.translator}
          </p>
        )}
        {item.description && (
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.description}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <span>View on official source</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          {item.downloadUrl && (
            <a
              href={item.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download {item.format ?? ''}</span>
            </a>
          )}
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3">
          <AttributionLine translationAttribution={item.attribution} />
        </div>
      </article>
    </div>
  );
}
