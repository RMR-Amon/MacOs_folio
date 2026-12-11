import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

const KEY = 'macfolio:theme';
const mql = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function readMode(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* storage unavailable */
  }
  return 'system';
}

function apply(mode: ThemeMode) {
  const dark = mode === 'dark' || (mode === 'system' && !!mql?.matches);
  document.documentElement.classList.toggle('dark', dark);
}

interface ThemeStore {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  mode: readMode(),
  setMode: (mode) => {
    try {
      if (mode === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, mode);
    } catch {
      /* storage unavailable */
    }
    apply(mode);
    set({ mode });
  },
  toggle: () => get().setMode(document.documentElement.classList.contains('dark') ? 'light' : 'dark'),
}));

// Follow the OS appearance while in "system" mode.
mql?.addEventListener('change', () => {
  if (useThemeStore.getState().mode === 'system') apply('system');
});
apply(useThemeStore.getState().mode);
