'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  RefreshCw,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { Hadith, HadithCollectionMeta } from '@/lib/content/types';
import { HadithCard } from './HadithCard';

export function HadithExplorerClient({
  initialHadith,
  dailyDateIso,
  collections,
  lockedCollectionId,
}: {
  initialHadith: Hadith;
  dailyDateIso?: string;
  collections?: HadithCollectionMeta[];
  lockedCollectionId?: string;
}) {
  const [history, setHistory] = useState<Hadith[]>([initialHadith]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [selectedCollection, setSelectedCollection] = useState<string>(
    lockedCollectionId ?? ''
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFading, setIsFading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const historyRef = useRef<Hadith[]>(history);
  const historyIndexRef = useRef<number>(historyIndex);
  const seenIdsRef = useRef<Set<string>>(new Set([initialHadith.id]));

  useEffect(() => {
    historyRef.current = history;
    historyIndexRef.current = historyIndex;
  }, [history, historyIndex]);

  const activeHadith = history[historyIndex] ?? history[0];
  const isShowingInitialDaily = Boolean(dailyDateIso && historyIndex === 0);

  const fetchRandom = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      const scopeCol = lockedCollectionId ?? selectedCollection;
      if (scopeCol) {
        params.set('collection', scopeCol);
      }
      const exclude = Array.from(seenIdsRef.current).slice(-250);
      if (exclude.length > 0) {
        params.set('exclude', exclude.join(','));
      }

      const res = await fetch(`/api/hadith/random?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Could not load a random hadith right now.');
      }
      const data = (await res.json()) as { hadith: Hadith };
      seenIdsRef.current.add(data.hadith.id);

      setIsFading(true);
      setTimeout(() => {
        const sliced = historyRef.current.slice(0, historyIndexRef.current + 1);
        const next = [...sliced, data.hadith].slice(-40);
        const nextIdx = next.length - 1;
        historyRef.current = next;
        historyIndexRef.current = nextIdx;
        setHistory(next);
        setHistoryIndex(nextIdx);
        setIsFading(false);
      }, 100);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while fetching random hadith.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [lockedCollectionId, selectedCollection]);

  const stepBack = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setIsFading(true);
    setTimeout(() => {
      setHistoryIndex(prevIdx);
      setIsFading(false);
    }, 90);
  };

  const stepForward = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setIsFading(true);
    setTimeout(() => {
      setHistoryIndex(nextIdx);
      setIsFading(false);
    }, 90);
  };

  const resetToInitial = () => {
    if (historyIndex === 0) return;
    setIsFading(true);
    setTimeout(() => {
      setHistoryIndex(0);
      setIsFading(false);
    }, 90);
  };

  return (
    <section
      aria-labelledby="featured-hadith-heading"
      className="flex flex-col gap-3"
    >
      {/* Header + Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            id="featured-hadith-heading"
            className="text-lg font-semibold text-[var(--text-primary)]"
          >
            {isShowingInitialDaily
              ? `Hadith of the Day · ${dailyDateIso}`
              : lockedCollectionId
                ? `Explore ${activeHadith.collectionName}`
                : 'Random Hadith'}
          </h2>
          {history.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={stepBack}
                disabled={historyIndex <= 0}
                aria-label="Previous hadith in session"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-35"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="px-1 text-xs tabular-nums text-[var(--text-muted)]">
                {historyIndex + 1}/{history.length}
              </span>
              <button
                type="button"
                onClick={stepForward}
                disabled={historyIndex >= history.length - 1}
                aria-label="Next hadith in history"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-35"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dailyDateIso && (
            <Link
              href="/daily"
              className="text-xs font-medium text-[var(--accent)] hover:underline"
            >
              Daily Card →
            </Link>
          )}
        </div>
      </div>

      {/* Random Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void fetchRandom()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] shadow-2xs transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Shuffle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>New random hadith</span>
          </button>

          {!lockedCollectionId && collections && collections.length > 0 && (
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              aria-label="Filter random hadith by collection"
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              <option value="">All 7 collections</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {dailyDateIso && historyIndex > 0 && (
          <button
            type="button"
            onClick={resetToInitial}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Hadith of the Day</span>
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-primary)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchRandom()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 font-medium text-[var(--accent-ink)]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className={`verse-fade ${isFading ? 'opacity-40' : 'opacity-100'}`}>
        <HadithCard key={activeHadith.id} hadith={activeHadith} />
      </div>
    </section>
  );
}
