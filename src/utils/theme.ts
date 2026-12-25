export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'ngo-photo-guide-theme-v1';

export function resolveInitialTheme(
  stored: string | null | undefined,
  _prefersDark?: boolean,
): ThemeMode {
  if (stored === 'dark') return 'dark';
  if (stored === 'light') return 'light';
  return 'light';
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  return current === 'light' ? 'dark' : 'light';
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}
