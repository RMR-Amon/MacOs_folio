import { create } from 'zustand';
import type { ImageViewerData, TextDocument, WindowKey } from '@/types';

/** Data a window can be opened with. */
export interface WindowDataMap {
  finder: null;
  safari: null;
  photos: null;
  contact: null;
  terminal: null;
  resume: null;
  about: null;
  txtfile: TextDocument | null;
  imgfile: ImageViewerData | null;
}

export interface WindowState<K extends WindowKey = WindowKey> {
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  data: WindowDataMap[K];
}

type Windows = { [K in WindowKey]: WindowState<K> };

const BASE_Z = 1000;
/** Window z-indexes stay below the dock (5000) and the menu bar (6000). */
const MAX_Z = 4000;

const KEYS: WindowKey[] = ['finder', 'safari', 'photos', 'contact', 'terminal', 'resume', 'txtfile', 'imgfile', 'about'];

const closed = { isOpen: false, isMinimized: false, isMaximized: false, zIndex: BASE_Z, data: null };
const initialWindows = Object.fromEntries(KEYS.map((k) => [k, { ...closed }])) as unknown as Windows;

interface WindowStore {
  windows: Windows;
  topZ: number;
  openWindow: <K extends WindowKey>(key: K, data?: WindowDataMap[K]) => void;
  closeWindow: (key: WindowKey) => void;
  focusWindow: (key: WindowKey) => void;
  minimizeWindow: (key: WindowKey) => void;
  toggleMaximize: (key: WindowKey) => void;
}

/** Brings `key` to the front, renumbering z-indexes when they grow too large. */
function raise(windows: Windows, topZ: number, key: WindowKey): { windows: Windows; topZ: number } {
  let next = { ...windows };
  let top = topZ;
  if (top + 1 >= MAX_Z) {
    const order = KEYS.filter((k) => next[k].isOpen && k !== key).sort((a, b) => next[a].zIndex - next[b].zIndex);
    top = BASE_Z;
    for (const k of order) next = { ...next, [k]: { ...next[k], zIndex: ++top } };
  }
  top += 1;
  next = { ...next, [key]: { ...next[key], zIndex: top } };
  return { windows: next, topZ: top };
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: initialWindows,
  topZ: BASE_Z,

  openWindow: (key, data) => {
    const { windows, topZ } = get();
    const current = windows[key];
    const raised = raise(windows, topZ, key);
    set({
      topZ: raised.topZ,
      windows: {
        ...raised.windows,
        [key]: {
          ...raised.windows[key],
          isOpen: true,
          isMinimized: false,
          isMaximized: current.isOpen ? current.isMaximized : false,
          data: data === undefined ? current.data : data,
        },
      },
    });
  },

  closeWindow: (key) =>
    set((s) => ({ windows: { ...s.windows, [key]: { ...s.windows[key], isOpen: false, isMinimized: false, isMaximized: false } } })),

  focusWindow: (key) => {
    const { windows, topZ } = get();
    if (!windows[key].isOpen || windows[key].zIndex === topZ) return;
    set(raise(windows, topZ, key));
  },

  minimizeWindow: (key) => set((s) => ({ windows: { ...s.windows, [key]: { ...s.windows[key], isMinimized: true } } })),

  toggleMaximize: (key) =>
    set((s) => ({ windows: { ...s.windows, [key]: { ...s.windows[key], isMaximized: !s.windows[key].isMaximized } } })),
}));

/** The frontmost visible window, or null. */
export const selectFocused = (s: WindowStore): WindowKey | null => {
  let best: WindowKey | null = null;
  for (const k of KEYS) {
    const w = s.windows[k];
    if (w.isOpen && !w.isMinimized && (!best || w.zIndex > s.windows[best].zIndex)) best = k;
  }
  return best;
};

export const selectAnyOpen = (s: WindowStore): boolean => KEYS.some((k) => s.windows[k].isOpen && !s.windows[k].isMinimized);
