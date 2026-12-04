'use client';

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY } from '@/lib/theme-config';

export type Theme = 'dark' | 'light' | 'system';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const CAMBIO = 'vet-farfan-theme-change';

type ThemeState = {
  theme: Theme;
  /** true si el tema efectivo es oscuro (resuelve 'system'). */
  isDark: boolean;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(DARK_QUERY);
  mql.addEventListener('change', onChange);
  window.addEventListener('storage', onChange);
  window.addEventListener(CAMBIO, onChange);
  return () => {
    mql.removeEventListener('change', onChange);
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CAMBIO, onChange);
  };
}

const leerTema = (): Theme => (localStorage.getItem(THEME_STORAGE_KEY) as Theme | null) ?? 'system';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, leerTema, () => 'system' as Theme);
  const systemDark = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
  const isDark = theme === 'dark' || (theme === 'system' && systemDark);

  // Sincroniza la clase del <html> con el tema (sistema externo: el DOM).
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
  }, [isDark]);

  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem(THEME_STORAGE_KEY, t);
    window.dispatchEvent(new Event(CAMBIO));
  }, []);

  return <ThemeContext.Provider value={{ theme, isDark, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return ctx;
}
