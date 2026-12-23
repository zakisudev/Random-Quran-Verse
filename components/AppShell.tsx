'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpenText,
  Library,
  Menu,
  Pause,
  Play,
  ScrollText,
  Share2,
  Shuffle,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useAudio } from './AudioContext';
import { useVerseSession } from './VerseSessionContext';
import { AudioPlayer } from './AudioPlayer';
import { SurahSelector } from './SurahSelector';
import { ThemeToggle } from './ThemeToggle';
import type { TranslationLanguageCode } from '@/lib/content/types';

function NavLinks({
  libraryEnabled,
  onNavigate,
}: {
  libraryEnabled: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { selectedLanguage, triggerNewVerse } = useVerseSession();

  const items = [
    {
      href: '/',
      label: 'Random Verse',
      icon: Shuffle,
      active: pathname === '/',
      onClick: () => {
        if (pathname === '/') {
          triggerNewVerse();
        }
        onNavigate?.();
      },
    },
    {
      href: `/read`,
      label: 'Read',
      icon: BookOpenText,
      active: pathname.startsWith('/read'),
      onClick: () => onNavigate?.(),
    },
    {
      href: '/hadith',
      label: 'Hadith',
      icon: ScrollText,
      active: pathname.startsWith('/hadith'),
      onClick: () => onNavigate?.(),
    },
    ...(libraryEnabled
      ? [
          {
            href: '/library',
            label: 'Library',
            icon: Library,
            active: pathname.startsWith('/library'),
            onClick: () => onNavigate?.(),
          },
        ]
      : []),
    {
      href: '/daily',
      label: 'Daily',
      icon: Sun,
      active: pathname.startsWith('/daily'),
      onClick: () => onNavigate?.(),
    },
  ];

  return (
    <nav aria-label="Main navigation" className="grid grid-cols-2 gap-1 px-3 py-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={item.onClick}
            data-lang={selectedLanguage}
            aria-current={item.active ? 'page' : undefined}
            className={`flex min-h-[40px] items-center gap-2 rounded-xl px-2.5 text-xs font-medium transition-colors ${
              item.active
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({
  libraryEnabled,
  footerSupportSlot,
  children,
}: {
  libraryEnabled: boolean;
  footerSupportSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  const {
    availableLanguages,
    selectedLanguage,
    setSelectedLanguage,
    isMobileDrawerOpen,
    setIsMobileDrawerOpen,
    triggerNewVerse,
    triggerShareVerse,
    focusVerseStage,
  } = useVerseSession();
  const { isPlaying, togglePlayPause } = useAudio();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileDrawerOpen(false);
        mobileMenuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileDrawerOpen, setIsMobileDrawerOpen]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:grid lg:grid-cols-[300px_1fr]">
      {/* Desktop Sticky Sidebar (300px left) */}
      <aside
        aria-label="Sidebar navigation and Quran player"
        className="hidden border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col"
      >
        {/* Site Name / Logo */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 py-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Random Quran
              </div>
              <div className="truncate text-[10px] text-[var(--text-muted)]">
                Read · Listen · Reflect
              </div>
            </div>
          </Link>
          <ThemeToggle />
        </div>

        {/* Navigation */}
        <div className="border-b border-[var(--border-subtle)]">
          <NavLinks libraryEnabled={libraryEnabled} />
        </div>

        {/* Surah Selector (scrollable middle) */}
        <div className="flex min-h-0 flex-1 flex-col">
          <SurahSelector />
        </div>

        {/* Audio Player pinned at bottom of sidebar */}
        <div className="shrink-0 border-t border-[var(--border-subtle)]">
          <AudioPlayer />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen min-w-0 flex-col">
        {/* Mobile Slim Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-1.5">
            <button
              ref={mobileMenuBtnRef}
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileDrawerOpen}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link
              href="/"
              className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Random Quran
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="mobile-top-lang" className="sr-only">
              Translation language
            </label>
            <select
              id="mobile-top-lang"
              value={selectedLanguage}
              onChange={(e) =>
                setSelectedLanguage(e.target.value as TranslationLanguageCode)
              }
              aria-label="Select translation language"
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
            >
              {availableLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            <ThemeToggle />
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 pb-24 lg:pb-10">{children}</main>

        {/* Shared Footer */}
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 pt-6 pb-24 text-xs text-[var(--text-muted)] sm:px-8 lg:pb-8">
          <div className="mx-auto flex max-w-4xl flex-col gap-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p>
                Built by{' '}
                <a
                  href="https://zakisu.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--accent)]"
                >
                  Zekaria Mohammed Hussien
                </a>
                {' · '}
                <span>quran.zakisu.com</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Link href="/read" className="hover:text-[var(--accent)]">
                  Read Quran
                </Link>
                <Link href="/hadith" className="hover:text-[var(--accent)]">
                  Hadith
                </Link>
                <Link href="/daily" className="hover:text-[var(--accent)]">
                  Daily Reflection
                </Link>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed">
              Quran text, translations, hadith records, and audio recitations are presented unchanged from their respective upstream sources with attribution on every page.
            </p>
            {footerSupportSlot}
          </div>
        </footer>
      </div>

      {/* Mobile Thumb-Zone Bottom Action Bar */}
      <nav
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => void togglePlayPause()}
            className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            )}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={triggerNewVerse}
            className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--accent)] text-[11px] font-semibold text-[var(--accent-ink)] shadow-xs hover:bg-[var(--accent-hover)]"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>New verse</span>
          </button>

          <button
            type="button"
            onClick={triggerShareVerse}
            className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {/* Mobile Full-Height Drawer */}
      {isMobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quran navigation, surah selector, and player"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
          />

          {/* Drawer sheet */}
          <div className="relative z-10 flex h-full w-full max-w-[340px] flex-col bg-[var(--bg-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Random Quran
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  focusVerseStage();
                }}
                aria-label="Close menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-[var(--border-subtle)]">
              <NavLinks
                libraryEnabled={libraryEnabled}
                onNavigate={() => setIsMobileDrawerOpen(false)}
              />
            </div>

            <div className="flex min-h-0 flex-1 flex-col">
              <SurahSelector
                onSelectComplete={() => {
                  setIsMobileDrawerOpen(false);
                  focusVerseStage();
                }}
              />
            </div>

            <div className="shrink-0 border-t border-[var(--border-subtle)]">
              <AudioPlayer
                onPlayAction={() => {
                  setIsMobileDrawerOpen(false);
                  focusVerseStage();
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
