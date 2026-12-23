'use client';

import React, { useState } from 'react';
import { Loader2, RefreshCw, Search } from 'lucide-react';
import type { Hadith, HadithCollectionMeta } from '@/lib/content/types';
import { HadithCard } from './HadithCard';

export function HadithSearchClient({
  collections,
}: {
  collections: HadithCollectionMeta[];
}) {
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('');
  const [results, setResults] = useState<Hadith[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (q.length < 2) {
      setResults(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ q });
      if (collection) params.set('collection', collection);
      const res = await fetch(`/api/hadith/search?${params.toString()}`);
      if (!res.ok) throw new Error('Search request failed. Please try again.');
      const data = (await res.json()) as { results: Hadith[] };
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to search hadiths.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-label="Search hadith collections" className="flex flex-col gap-4">
      <form
        onSubmit={(e) => void runSearch(e)}
        className="flex flex-col gap-2.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hadiths in English (e.g. intention, prayer, mercy)..."
            aria-label="Search hadith text"
            className="min-h-[44px] w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <select
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
          aria-label="Filter search by collection"
          className="min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)]"
        >
          <option value="">Top collections</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Search</span>
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-primary)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void runSearch()}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--accent)] px-3 font-medium text-[var(--accent-ink)]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {results !== null && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>
              Found {results.length} matching hadith{results.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={() => {
                setResults(null);
                setQuery('');
              }}
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Clear search
            </button>
          </div>
          {results.length === 0 ? (
            <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-muted)]">
              No hadiths matched &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((h) => <HadithCard key={h.id} hadith={h} />)
          )}
        </div>
      )}
    </section>
  );
}
