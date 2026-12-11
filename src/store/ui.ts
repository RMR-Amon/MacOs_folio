import { create } from 'zustand';

const EFFECTS_KEY = 'macfolio:effects';

function readEffects(): boolean {
  try {
    return localStorage.getItem(EFFECTS_KEY) !== 'off';
  } catch {
    return true;
  }
}

interface UiStore {
  spotlight: boolean;
  setSpotlight: (open: boolean) => void;
  locked: boolean;
  setLocked: (locked: boolean) => void;
  /** Seasonal particles (snow, petals, leaves) on the desktop. */
  effects: boolean;
  setEffects: (on: boolean) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  spotlight: false,
  setSpotlight: (spotlight) => set({ spotlight }),
  locked: false,
  setLocked: (locked) => set({ locked }),
  effects: readEffects(),
  setEffects: (effects) => {
    try {
      localStorage.setItem(EFFECTS_KEY, effects ? 'on' : 'off');
    } catch {
      /* storage unavailable */
    }
    set({ effects });
  },
}));
