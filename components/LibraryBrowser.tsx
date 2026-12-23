'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Book, Download, ExternalLink, FileText, Headphones, Search, Video } from 'lucide-react';
import type { LibraryItem, LibraryItemType } from '@/lib/content/types';
import { AttributionLine } from './AttributionLine';

const TYPE_ICONS: Record<LibraryItemType, React.ComponentType<{ className?: string }>> = {
  book: Book,
  article: FileText,
  audio: Headphones,
  video: Video,
};

export function LibraryBrowser({ items }: { items: LibraryItem[] }) {
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (langFilter !== 'all' && item.language !== langFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.author ?? '').toLowerCase().includes(q) ||
        (item.translator ?? '').toLowerCase().includes(q) ||
        (item.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, langFilter, query, typeFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books, articles, authors..."
            aria-label="Search Islamic library"
            className="min-h-[44px] w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-4 pl-10 text-sm text-[var(--text-primary)]"
          />
        </div>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          aria-label="Filter library by language"
          className="min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
        >
          <option value="all">All languages</option>
          <option value="amharic">Amharic</option>
          <option value="oromo">Afaan Oromo</option>
          <option value="somali">Somali</option>
          <option value="english">English</option>
          <option value="arabic">Arabic</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter library by type"
          className="min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
        >
          <option value="all">All types</option>
          <option value="book">Books</option>
          <option value="article">Articles</option>
          <option value="audio">Audio</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((item) => {
          const Icon = TYPE_ICONS[item.type] ?? Book;
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-soft)]"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold capitalize text-[var(--accent)]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.type}
                  </span>
                  <span className="text-xs capitalize text-[var(--text-muted)]">
                    {item.language}
                  </span>
                </div>

                <Link href={`/library/${encodeURIComponent(item.id)}`}>
                  <h2 className="text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
                    {item.title}
                  </h2>
                </Link>

                {item.author && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Author: {item.author}
                  </p>
                )}
                {item.translator && (
                  <p className="text-xs text-[var(--text-muted)]">
                    Translator: {item.translator}
                  </p>
                )}
                {item.description && (
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                  >
                    <span>Official source</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  {item.downloadUrl && (
                    <a
                      href={item.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download {item.format ?? ''}</span>
                    </a>
                  )}
                </div>
                <AttributionLine translationAttribution={item.attribution} compact />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
