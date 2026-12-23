import React from 'react';

export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-8 lg:px-12"
    >
      <div className="h-8 w-48 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
        <div className="ml-auto h-10 w-3/4 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
        <div className="ml-auto h-10 w-1/2 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
        <div className="mt-4 h-6 w-full animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
        <div className="h-6 w-4/5 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}
