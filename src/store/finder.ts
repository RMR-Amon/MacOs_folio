import { create } from 'zustand';

interface FinderStore {
  /** Visited folder ids — powers the ‹ › buttons. */
  history: string[];
  index: number;
  query: string;
  navigate: (id: string) => void;
  back: () => void;
  forward: () => void;
  setQuery: (q: string) => void;
}

export const useFinderStore = create<FinderStore>((set) => ({
  history: ['work'],
  index: 0,
  query: '',
  navigate: (id) =>
    set((s) => {
      if (s.history[s.index] === id) return { query: '' };
      const history = [...s.history.slice(0, s.index + 1), id].slice(-50);
      return { history, index: history.length - 1, query: '' };
    }),
  back: () => set((s) => (s.index > 0 ? { index: s.index - 1, query: '' } : s)),
  forward: () => set((s) => (s.index < s.history.length - 1 ? { index: s.index + 1, query: '' } : s)),
  setQuery: (query) => set({ query }),
}));

export const selectLocation = (s: FinderStore): string => s.history[s.index];
