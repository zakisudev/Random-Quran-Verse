'use client';

import React from 'react';
import {
  Loader2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import { useAudio } from './AudioContext';
import { getSurahMetaByNumber } from '@/lib/content/quran-surahs';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export function AudioPlayer({ onPlayAction }: { onPlayAction?: () => void }) {
  const {
    reciters,
    selectedReciterId,
    setSelectedReciterId,
    currentSurah,
    currentAyah,
    playbackMode,
    setPlaybackMode,
    repeatAyah,
    setRepeatAyah,
    playbackRate,
    setPlaybackRate,
    isPlaying,
    isLoading,
    errorMessage,
    timingNotice,
    currentTime,
    duration,
    activeTrack,
    togglePlayPause,
    stop,
    seekTo,
    nextSurah,
    prevSurah,
    playSurah,
  } = useAudio();

  const surahMeta = getSurahMetaByNumber(currentSurah);
  const activeReciter = reciters.find((r) => r.id === selectedReciterId);

  const handlePlayPress = async () => {
    await togglePlayPause();
    onPlayAction?.();
  };

  return (
    <section
      aria-label="Quran audio player"
      className="flex flex-col gap-2.5 bg-[var(--bg-surface)] px-3.5 py-3 text-xs"
    >
      {/* Status line */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span className="truncate">
              {surahMeta
                ? `${surahMeta.number}. ${surahMeta.transliteration}`
                : `Surah ${currentSurah}`}
              {currentAyah ? ` · Ayah ${currentAyah}` : ''}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
            {isLoading
              ? `Loading ${activeReciter?.name ?? 'reciter'}…`
              : activeReciter?.name ?? activeTrack?.reciterName ?? 'Abdulrahman Alsudaes'}
          </p>
        </div>

        {/* Ayah vs Surah mode toggle */}
        <div
          role="group"
          aria-label="Playback scope"
          className="inline-flex shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5"
        >
          <button
            type="button"
            onClick={() => setPlaybackMode('ayah')}
            className={`min-h-[28px] rounded-md px-2 text-[11px] font-medium transition-colors ${
              playbackMode === 'ayah'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Ayah
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaybackMode('surah');
              if (isPlaying) void playSurah(currentSurah, currentAyah ?? undefined);
            }}
            className={`min-h-[28px] rounded-md px-2 text-[11px] font-medium transition-colors ${
              playbackMode === 'surah'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Surah
          </button>
        </div>
      </div>

      {/* Progress scrubber */}
      <div className="flex flex-col gap-1">
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.5}
          value={duration > 0 ? Math.min(currentTime, duration) : 0}
          onChange={(e) => seekTo(Number(e.target.value))}
          disabled={!activeTrack || duration <= 0}
          aria-label="Audio playback position"
          className="h-1.5 w-full cursor-pointer accent-[var(--accent)] disabled:cursor-default disabled:opacity-40"
        />
        <div className="flex justify-between text-[10px] tabular-nums text-[var(--text-muted)]">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Primary Transport Row */}
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => void prevSurah()}
            aria-label="Previous surah"
            title="Previous surah"
            className="inline-flex min-h-[38px] min-w-[34px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => void handlePlayPress()}
            aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
            title={isPlaying ? 'Pause' : 'Play'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm transition-colors hover:bg-[var(--accent-hover)]"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void nextSurah()}
            aria-label="Next surah"
            title="Next surah"
            className="inline-flex min-h-[38px] min-w-[34px] items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={stop}
            aria-label="Stop playback"
            title="Stop"
            className="inline-flex min-h-[38px] min-w-[32px] items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Ayah repeat + Speed */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-pressed={repeatAyah}
            onClick={() => setRepeatAyah(!repeatAyah)}
            aria-label="Repeat ayah for memorization"
            title="Repeat ayah (memorization)"
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-1.5 text-[11px] font-medium transition-colors ${
              repeatAyah
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Repeat className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Repeat</span>
          </button>

          <select
            aria-label="Playback speed"
            value={String(playbackRate)}
            onChange={(e) => setPlaybackRate(Number(e.target.value))}
            className="min-h-[34px] w-[50px] shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1 text-[11px] font-medium text-[var(--text-primary)]"
          >
            {SPEED_OPTIONS.map((rate) => (
              <option key={rate} value={String(rate)}>
                {rate}×
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reciter chooser */}
      <div className="flex flex-col gap-1">
        <label htmlFor="sidebar-reciter-select" className="sr-only">
          Select Quran Reciter
        </label>
        <select
          id="sidebar-reciter-select"
          value={selectedReciterId}
          onChange={(e) => setSelectedReciterId(e.target.value)}
          aria-label="Select Quran reciter"
          className="min-h-[38px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-xs text-[var(--text-primary)]"
        >
          {reciters.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
              {r.hasAyahTiming ? '' : ' (Surah audio)'}
            </option>
          ))}
        </select>
      </div>

      {(errorMessage || timingNotice) && (
        <p
          role="status"
          className={`text-[11px] leading-snug ${
            errorMessage ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--text-muted)]'
          }`}
        >
          {errorMessage ?? timingNotice}
        </p>
      )}

      <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
        <span>
          Audio:{' '}
          <a
            href="https://www.mp3quran.net"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--accent)]"
          >
            MP3Quran.net
          </a>
        </span>
        {activeReciter?.rewaya && (
          <span className="max-w-[155px] truncate" title={activeReciter.rewaya}>
            {activeReciter.rewaya}
          </span>
        )}
      </div>
    </section>
  );
}
