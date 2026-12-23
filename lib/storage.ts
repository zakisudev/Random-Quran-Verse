import type { TranslationLanguageCode } from './content/types';

export interface BookmarkedVerse {
  surahNumber: number;
  ayahNumber: number;
  surahNameTranslit: string;
  surahNameArabic: string;
  arabicSnippet: string;
  translationSnippet: string;
  savedAt: string;
}

const KEYS = {
  language: 'rqv_language',
  reciter: 'rqv_reciter',
  fontScale: 'rqv_font_scale',
  bookmarks: 'rqv_bookmarks',
  recentSurahs: 'rqv_recent_surahs',
  theme: 'rqv_theme',
} as const;

export const PREFS_CHANGE_EVENT = 'rqv-prefs-change';

function notifyPrefsChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PREFS_CHANGE_EVENT));
  }
}

function safeGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
    notifyPrefsChange();
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

const VALID_LANGS: TranslationLanguageCode[] = ['amharic', 'oromo', 'somali', 'english'];

export function isValidTranslationLanguage(v: string | null | undefined): v is TranslationLanguageCode {
  return Boolean(v && VALID_LANGS.includes(v as TranslationLanguageCode));
}

export function getStoredLanguage(): TranslationLanguageCode {
  const val = safeGet(KEYS.language);
  return isValidTranslationLanguage(val) ? val : 'english';
}

export function setStoredLanguage(lang: TranslationLanguageCode): void {
  safeSet(KEYS.language, lang);
}

export function getStoredReciter(): string {
  return safeGet(KEYS.reciter) || '54';
}

export function setStoredReciter(reciterId: string): void {
  safeSet(KEYS.reciter, reciterId);
}

export function getStoredFontScale(): number {
  const raw = safeGet(KEYS.fontScale);
  const parsed = raw ? Number.parseFloat(raw) : 1;
  if (Number.isNaN(parsed)) return 1;
  return Math.min(1.45, Math.max(0.85, parsed));
}

export function setStoredFontScale(scale: number): void {
  const clamped = Math.min(1.45, Math.max(0.85, scale));
  safeSet(KEYS.fontScale, clamped.toFixed(2));
}

export function getBookmarks(): BookmarkedVerse[] {
  const raw = safeGet(KEYS.bookmarks);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isVerseBookmarked(surahNumber: number, ayahNumber: number): boolean {
  return getBookmarks().some(
    (b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber
  );
}

export function toggleBookmark(item: BookmarkedVerse): {
  bookmarks: BookmarkedVerse[];
  saved: boolean;
} {
  const current = getBookmarks();
  const exists = current.some(
    (b) => b.surahNumber === item.surahNumber && b.ayahNumber === item.ayahNumber
  );
  const next = exists
    ? current.filter(
        (b) => !(b.surahNumber === item.surahNumber && b.ayahNumber === item.ayahNumber)
      )
    : [item, ...current].slice(0, 100);
  safeSet(KEYS.bookmarks, JSON.stringify(next));
  return { bookmarks: next, saved: !exists };
}

export function getRecentSurahs(): number[] {
  const raw = safeGet(KEYS.recentSurahs);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 114)
      : [];
  } catch {
    return [];
  }
}

export function recordRecentSurah(surahNumber: number): number[] {
  if (surahNumber < 1 || surahNumber > 114) return getRecentSurahs();
  const current = getRecentSurahs().filter((n) => n !== surahNumber);
  const next = [surahNumber, ...current].slice(0, 10);
  safeSet(KEYS.recentSurahs, JSON.stringify(next));
  return next;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export function getStoredTheme(): ThemePreference {
  const val = safeGet(KEYS.theme);
  if (val === 'light' || val === 'dark' || val === 'system') return val;
  return 'light';
}

export function setStoredTheme(theme: ThemePreference): void {
  safeSet(KEYS.theme, theme);
}
