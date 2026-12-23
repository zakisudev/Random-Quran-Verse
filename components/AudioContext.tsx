'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { AudioReciter, AudioTrack, AyahTiming } from '@/lib/content/types';
import { setStoredReciter } from '@/lib/storage';
import { useStoredReciter } from '@/lib/usePrefs';

export type PlaybackMode = 'ayah' | 'surah';

interface AudioContextValue {
  reciters: AudioReciter[];
  selectedReciterId: string;
  setSelectedReciterId: (id: string) => void;
  currentSurah: number;
  currentAyah: number | null;
  playbackMode: PlaybackMode;
  setPlaybackMode: (mode: PlaybackMode) => void;
  repeatAyah: boolean;
  setRepeatAyah: (repeat: boolean) => void;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  isPlaying: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  timingNotice: string | null;
  currentTime: number;
  duration: number;
  activeTrack: AudioTrack | null;
  syncSelection: (surahNumber: number, ayahNumber?: number | null) => void;
  playAyah: (surahNumber: number, ayahNumber: number) => Promise<void>;
  playSurah: (surahNumber: number, startAtAyah?: number) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  stop: () => void;
  seekTo: (seconds: number) => void;
  nextSurah: () => Promise<void>;
  prevSurah: () => Promise<void>;
}

const AudioContext = createContext<AudioContextValue | null>(null);

function findTimingForAyah(
  timings: AyahTiming[] | undefined,
  ayahNumber: number | null
): AyahTiming | undefined {
  if (!timings || ayahNumber === null) return undefined;
  return timings.find((t) => t.ayah === ayahNumber);
}

function findAyahAtMs(timings: AyahTiming[] | undefined, ms: number): number | null {
  if (!timings || timings.length === 0) return null;
  let lo = 0;
  let hi = timings.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const item = timings[mid];
    if (ms >= item.startMs && ms < item.endMs) {
      return item.ayah;
    }
    if (ms < item.startMs) {
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return null;
}

export function AudioProvider({
  initialReciters,
  children,
}: {
  initialReciters: AudioReciter[];
  children: React.ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackCacheRef = useRef<Map<string, AudioTrack>>(new Map());
  const loadRequestIdRef = useRef<number>(0);

  const [reciters] = useState<AudioReciter[]>(initialReciters);
  const storedReciter = useStoredReciter('54');
  const selectedReciterId = reciters.some((r) => r.id === storedReciter)
    ? storedReciter
    : reciters[0]?.id ?? '54';
  const [currentSurah, setCurrentSurah] = useState<number>(1);
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('ayah');
  const [repeatAyah, setRepeatAyah] = useState<boolean>(false);
  const [playbackRate, setPlaybackRateState] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [timingNotice, setTimingNotice] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [activeTrack, setActiveTrack] = useState<AudioTrack | null>(null);

  const fetchTrack = useCallback(
    async (surahNumber: number, reciterId: string): Promise<AudioTrack> => {
      const key = `${reciterId}:${surahNumber}`;
      const cached = trackCacheRef.current.get(key);
      if (cached) return cached;

      const res = await fetch(
        `/api/audio?surah=${encodeURIComponent(String(surahNumber))}&reciter=${encodeURIComponent(reciterId)}`
      );
      if (!res.ok) {
        throw new Error('Could not load recitation audio track.');
      }
      const track = (await res.json()) as AudioTrack;
      trackCacheRef.current.set(key, track);
      return track;
    },
    []
  );

  const loadTrackForSelection = useCallback(
    async (
      surahNumber: number,
      reciterId: string,
      options: { mode: PlaybackMode; ayahNumber?: number | null; autoPlay: boolean }
    ) => {
      const audio = audioRef.current;
      if (!audio) return;

      const requestId = ++loadRequestIdRef.current;
      setIsLoading(true);
      setErrorMessage(null);
      setTimingNotice(null);

      try {
        const track = await fetchTrack(surahNumber, reciterId);
        if (requestId !== loadRequestIdRef.current) return;

        setActiveTrack(track);
        setCurrentSurah(surahNumber);

        const targetAyah = options.ayahNumber ?? (options.mode === 'ayah' ? 1 : null);
        setCurrentAyah(targetAyah);

        const sameSrc = audio.src === track.audioUrl;
        if (!sameSrc) {
          if (!options.autoPlay) {
            audio.pause();
            setIsPlaying(false);
          }
          audio.preload = 'metadata';
          audio.src = track.audioUrl;
          audio.load();
        }
        audio.playbackRate = playbackRate;

        const timing = findTimingForAyah(track.ayahTimings, targetAyah);
        if (options.mode === 'ayah' && targetAyah && !timing) {
          setTimingNotice('Ayah timestamps unavailable for this reciter; using full surah.');
        }

        const startSec = timing ? Math.max(0, timing.startMs / 1000) : 0;

        if (!sameSrc) {
          await new Promise<void>((resolve) => {
            const onReady = () => {
              audio.removeEventListener('loadedmetadata', onReady);
              resolve();
            };
            audio.addEventListener('loadedmetadata', onReady, { once: true });
            setTimeout(resolve, 2500);
          });
          if (requestId !== loadRequestIdRef.current) return;
        }

        if (Number.isFinite(audio.duration)) {
          setDuration(audio.duration);
        } else {
          setDuration(0);
        }

        if (startSec > 0 && Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(startSec, Math.max(0, audio.duration - 0.1));
        } else {
          audio.currentTime = startSec;
        }
        setCurrentTime(audio.currentTime);

        if (options.autoPlay) {
          await audio.play();
          setIsPlaying(true);
        }
      } catch (err) {
        if (requestId !== loadRequestIdRef.current) return;
        setIsPlaying(false);
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to load Quran recitation.'
        );
      } finally {
        if (requestId === loadRequestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [fetchTrack, playbackRate]
  );

  const syncSelection = useCallback(
    (surahNumber: number, ayahNumber: number | null = null) => {
      if (isPlaying) return;
      const changedSurah = surahNumber !== currentSurah;
      const changedAyah = (ayahNumber ?? null) !== currentAyah;
      if (!changedSurah && !changedAyah) return;

      setCurrentSurah(surahNumber);
      setCurrentAyah(ayahNumber ?? null);
      if (ayahNumber !== null) {
        setPlaybackMode('ayah');
      } else {
        setPlaybackMode('surah');
      }

      if (changedSurah) {
        const audio = audioRef.current;
        if (audio && audio.src) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        }
        setActiveTrack(null);
        setCurrentTime(0);
        setDuration(0);
        setTimingNotice(null);
        setErrorMessage(null);
      } else if (activeTrack && ayahNumber !== null) {
        const timing = findTimingForAyah(activeTrack.ayahTimings, ayahNumber);
        const startSec = timing ? Math.max(0, timing.startMs / 1000) : 0;
        const audio = audioRef.current;
        if (audio && Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(startSec, Math.max(0, audio.duration - 0.1));
          setCurrentTime(audio.currentTime);
        }
      }
    },
    [activeTrack, currentAyah, currentSurah, isPlaying]
  );

  const playAyah = useCallback(
    async (surahNumber: number, ayahNumber: number) => {
      setPlaybackMode('ayah');
      await loadTrackForSelection(surahNumber, selectedReciterId, {
        mode: 'ayah',
        ayahNumber,
        autoPlay: true,
      });
    },
    [loadTrackForSelection, selectedReciterId]
  );

  const playSurah = useCallback(
    async (surahNumber: number, startAtAyah?: number) => {
      setPlaybackMode('surah');
      await loadTrackForSelection(surahNumber, selectedReciterId, {
        mode: 'surah',
        ayahNumber: startAtAyah ?? null,
        autoPlay: true,
      });
    },
    [loadTrackForSelection, selectedReciterId]
  );

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (!activeTrack || !audio.src) {
      await loadTrackForSelection(currentSurah, selectedReciterId, {
        mode: playbackMode,
        ayahNumber: currentAyah,
        autoPlay: true,
      });
      return;
    }

    try {
      audio.playbackRate = playbackRate;
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to resume audio.');
    }
  }, [
    activeTrack,
    currentAyah,
    currentSurah,
    isPlaying,
    loadTrackForSelection,
    playbackMode,
    playbackRate,
    selectedReciterId,
  ]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, Math.min(seconds, audio.duration || seconds));
    setCurrentTime(audio.currentTime);
  }, []);

  const nextSurah = useCallback(async () => {
    const next = currentSurah >= 114 ? 1 : currentSurah + 1;
    await playSurah(next);
  }, [currentSurah, playSurah]);

  const prevSurah = useCallback(async () => {
    const prev = currentSurah <= 1 ? 114 : currentSurah - 1;
    await playSurah(prev);
  }, [currentSurah, playSurah]);

  const setSelectedReciterId = useCallback(
    (id: string) => {
      setStoredReciter(id);
      const targetAyah =
        currentAyah ?? (playbackMode === 'ayah' ? 1 : null);
      void loadTrackForSelection(currentSurah, id, {
        mode: playbackMode,
        ayahNumber: targetAyah,
        autoPlay: isPlaying,
      });
    },
    [currentAyah, currentSurah, isPlaying, loadTrackForSelection, playbackMode]
  );

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  // Audio time tracking, ayah boundary repeat/pause, and surah auto-advance
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handleTimeUpdate = () => {
      const sec = audio.currentTime;
      setCurrentTime(sec);
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }

      if (!activeTrack?.ayahTimings || activeTrack.ayahTimings.length === 0) return;

      const ms = sec * 1000;
      const ayahTiming = findTimingForAyah(activeTrack.ayahTimings, currentAyah);

      if (ayahTiming && ms >= ayahTiming.endMs - 60) {
        if (repeatAyah) {
          audio.currentTime = Math.max(0, ayahTiming.startMs / 1000);
          return;
        }
        if (playbackMode === 'ayah') {
          audio.pause();
          audio.currentTime = Math.max(0, ayahTiming.startMs / 1000);
          setIsPlaying(false);
          return;
        }
      }

      if (playbackMode === 'surah' && !repeatAyah) {
        const liveAyah = findAyahAtMs(activeTrack.ayahTimings, ms);
        if (liveAyah !== null && liveAyah !== currentAyah) {
          setCurrentAyah(liveAyah);
        }
      }
    };

    const handleEnded = () => {
      if (repeatAyah && activeTrack) {
        const timing = findTimingForAyah(activeTrack.ayahTimings, currentAyah);
        audio.currentTime = timing ? Math.max(0, timing.startMs / 1000) : 0;
        void audio.play();
        return;
      }
      if (playbackMode === 'surah' && currentSurah < 114) {
        void playSurah(currentSurah + 1);
      } else {
        setIsPlaying(false);
      }
    };

    const handlePause = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
    };
  }, [activeTrack, currentAyah, currentSurah, playSurah, playbackMode, repeatAyah]);

  return (
    <AudioContext.Provider
      value={{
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
        syncSelection,
        playAyah,
        playSurah,
        togglePlayPause,
        stop,
        seekTo,
        nextSurah,
        prevSurah,
      }}
    >
      <audio ref={audioRef} preload="none" className="hidden" aria-hidden="true" />
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used inside AudioProvider');
  }
  return ctx;
}
