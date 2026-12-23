'use client';

import { useSyncExternalStore } from 'react';
import {
  type BookmarkedVerse,
  PREFS_CHANGE_EVENT,
  type ThemePreference,
  getBookmarks,
  getRecentSurahs,
  getStoredFontScale,
  getStoredLanguage,
  getStoredReciter,
  getStoredTheme,
} from './storage';
import type { TranslationLanguageCode } from './content/types';

function subscribePrefs(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(PREFS_CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(PREFS_CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

// Memoized snapshots so useSyncExternalStore receives referentially stable arrays
let cachedBookmarksRaw: string | null = null;
let cachedBookmarksVal: BookmarkedVerse[] = [];
const EMPTY_BOOKMARKS: BookmarkedVerse[] = [];

function getBookmarksSnapshot(): BookmarkedVerse[] {
  if (typeof window === 'undefined') return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem('rqv_bookmarks');
    if (raw === cachedBookmarksRaw) return cachedBookmarksVal;
    cachedBookmarksRaw = raw;
    cachedBookmarksVal = getBookmarks();
    return cachedBookmarksVal;
  } catch {
    return EMPTY_BOOKMARKS;
  }
}

let cachedRecentRaw: string | null = null;
let cachedRecentVal: number[] = [];
const EMPTY_RECENT: number[] = [];

function getRecentSnapshot(): number[] {
  if (typeof window === 'undefined') return EMPTY_RECENT;
  try {
    const raw = window.localStorage.getItem('rqv_recent_surahs');
    if (raw === cachedRecentRaw) return cachedRecentVal;
    cachedRecentRaw = raw;
    cachedRecentVal = getRecentSurahs();
    return cachedRecentVal;
  } catch {
    return EMPTY_RECENT;
  }
}

export function useStoredLanguage(): TranslationLanguageCode {
  return useSyncExternalStore(
    subscribePrefs,
    getStoredLanguage,
    () => 'english' as TranslationLanguageCode
  );
}

export function useStoredReciter(fallbackId = '54'): string {
  return useSyncExternalStore(
    subscribePrefs,
    () => getStoredReciter() || fallbackId,
    () => fallbackId
  );
}

export function useStoredTheme(): ThemePreference {
  return useSyncExternalStore(
    subscribePrefs,
    getStoredTheme,
    () => 'light' as ThemePreference
  );
}

export function useStoredFontScale(): number {
  return useSyncExternalStore(subscribePrefs, getStoredFontScale, () => 1);
}

export function useBookmarks(): BookmarkedVerse[] {
  return useSyncExternalStore(
    subscribePrefs,
    getBookmarksSnapshot,
    () => EMPTY_BOOKMARKS
  );
}

export function useIsVerseBookmarked(surahNumber: number, ayahNumber: number): boolean {
  const bookmarks = useBookmarks();
  return bookmarks.some(
    (b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber
  );
}

export function useRecentSurahs(): number[] {
  return useSyncExternalStore(subscribePrefs, getRecentSnapshot, () => EMPTY_RECENT);
}
