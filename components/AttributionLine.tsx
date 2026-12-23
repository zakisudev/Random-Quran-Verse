import React from 'react';
import type { Attribution } from '@/lib/content/types';

export function AttributionLine({
  arabicAttribution,
  translationAttribution,
  compact = false,
}: {
  arabicAttribution?: Attribution;
  translationAttribution?: Attribution;
  compact?: boolean;
}) {
  if (!arabicAttribution && !translationAttribution) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--text-muted)] ${
        compact ? 'text-xs' : 'text-xs sm:text-[13px]'
      }`}
    >
      {translationAttribution && (
        <span>
          {translationAttribution.translator ? (
            <>
              Translation: <span className="font-medium text-[var(--text-secondary)]">{translationAttribution.translator}</span>
              {' · '}
            </>
          ) : null}
          <a
            href={translationAttribution.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--accent)]"
          >
            {translationAttribution.sourceName}
          </a>
          {translationAttribution.version ? (
            <span className="ml-1 opacity-80">({translationAttribution.version})</span>
          ) : null}
        </span>
      )}
      {arabicAttribution && translationAttribution ? (
        <span aria-hidden="true">·</span>
      ) : null}
      {arabicAttribution && (
        <span>
          Arabic:{' '}
          <a
            href={arabicAttribution.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--accent)]"
          >
            {arabicAttribution.sourceName}
          </a>
        </span>
      )}
    </div>
  );
}
