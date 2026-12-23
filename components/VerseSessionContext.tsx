'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { TranslationLanguageCode, TranslationLanguageMeta } from '@/lib/content/types';
import { recordRecentSurah, setStoredLanguage } from '@/lib/storage';
import { useStoredLanguage } from '@/lib/usePrefs';

interface ExplorerHandlers {
  onSelectSurah: (surahNumber: number) => void;
  onNewVerse: () => void;
  onToggleShare: () => void;
}

interface VerseSessionContextValue {
  availableLanguages: TranslationLanguageMeta[];
  selectedLanguage: TranslationLanguageCode;
  setSelectedLanguage: (lang: TranslationLanguageCode) => void;
  activeSurahFilter: number | null;
  setActiveSurahFilter: (surahNumber: number | null) => void;
  surahOnlyRandom: boolean;
  setSurahOnlyRandom: (enabled: boolean) => void;
  registerExplorerHandlers: (handlers: ExplorerHandlers | null) => void;
  triggerNewVerse: () => void;
  triggerShareVerse: () => void;
  requestSurahInPlace: (surahNumber: number) => void;
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (open: boolean) => void;
  focusVerseStage: () => void;
  registerVerseStageRef: (el: HTMLElement | null) => void;
}

const VerseSessionContext = createContext<VerseSessionContextValue | null>(null);

export function VerseSessionProvider({
  availableLanguages,
  children,
}: {
  availableLanguages: TranslationLanguageMeta[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const verseStageElRef = useRef<HTMLElement | null>(null);
  const explorerHandlersRef = useRef<ExplorerHandlers | null>(null);

  const storedLang = useStoredLanguage();
  const selectedLanguage = availableLanguages.some((l) => l.code === storedLang)
    ? storedLang
    : availableLanguages[0]?.code ?? 'english';

  const [activeSurahFilter, setActiveSurahFilter] = useState<number | null>(null);
  const [surahOnlyRandom, setSurahOnlyRandom] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  const setSelectedLanguage = useCallback((lang: TranslationLanguageCode) => {
    setStoredLanguage(lang);
  }, []);

  const registerVerseStageRef = useCallback((el: HTMLElement | null) => {
    verseStageElRef.current = el;
  }, []);

  const registerExplorerHandlers = useCallback((handlers: ExplorerHandlers | null) => {
    explorerHandlersRef.current = handlers;
  }, []);

  const focusVerseStage = useCallback(() => {
    setTimeout(() => {
      verseStageElRef.current?.focus({ preventScroll: false });
    }, 50);
  }, []);

  const requestSurahInPlace = useCallback(
    (surahNumber: number) => {
      recordRecentSurah(surahNumber);
      setActiveSurahFilter(surahNumber);
      setIsMobileDrawerOpen(false);

      if (pathname === '/' && explorerHandlersRef.current) {
        explorerHandlersRef.current.onSelectSurah(surahNumber);
        focusVerseStage();
      } else {
        router.push(`/?surah=${surahNumber}`);
      }
    },
    [focusVerseStage, pathname, router]
  );

  const triggerNewVerse = useCallback(() => {
    setIsMobileDrawerOpen(false);
    if (pathname === '/' && explorerHandlersRef.current) {
      explorerHandlersRef.current.onNewVerse();
      focusVerseStage();
    } else {
      router.push('/');
    }
  }, [focusVerseStage, pathname, router]);

  const triggerShareVerse = useCallback(() => {
    if (pathname === '/' && explorerHandlersRef.current) {
      explorerHandlersRef.current.onToggleShare();
    } else {
      router.push('/daily');
    }
  }, [pathname, router]);

  return (
    <VerseSessionContext.Provider
      value={{
        availableLanguages,
        selectedLanguage,
        setSelectedLanguage,
        activeSurahFilter,
        setActiveSurahFilter,
        surahOnlyRandom,
        setSurahOnlyRandom,
        registerExplorerHandlers,
        triggerNewVerse,
        triggerShareVerse,
        requestSurahInPlace,
        isMobileDrawerOpen,
        setIsMobileDrawerOpen,
        focusVerseStage,
        registerVerseStageRef,
      }}
    >
      {children}
    </VerseSessionContext.Provider>
  );
}

export function useVerseSession(): VerseSessionContextValue {
  const ctx = useContext(VerseSessionContext);
  if (!ctx) {
    throw new Error('useVerseSession must be used inside VerseSessionProvider');
  }
  return ctx;
}
