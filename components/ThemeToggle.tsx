'use client';

import React, { useEffect } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import {
  type ThemePreference,
  setStoredTheme,
} from '@/lib/storage';
import { useStoredTheme } from '@/lib/usePrefs';

function applyThemeToDom(pref: ThemePreference) {
  const root = document.documentElement;
  if (pref === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else if (pref === 'system') {
    root.setAttribute('data-theme', 'system');
  } else {
    root.setAttribute('data-theme', 'light');
  }
}

export function ThemeToggle() {
  const theme = useStoredTheme();

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  const cycleTheme = () => {
    const next: ThemePreference =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setStoredTheme(next);
    applyThemeToDom(next);
  };

  const label =
    theme === 'light'
      ? 'Theme: Light (click for Dark)'
      : theme === 'dark'
        ? 'Theme: Dark (click for System)'
        : 'Theme: System (click for Light)';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
    >
      {theme === 'light' ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : theme === 'dark' ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Monitor className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
