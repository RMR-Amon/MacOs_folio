import type { WindowKey } from '@/types';
import { minimizeTarget } from '@/data/apps';

/** Height of the menu bar (h-9). Windows never go above it. */
export const MENUBAR_HEIGHT = 36;
/** Room kept for the dock when a window is zoomed (green button). */
export const DOCK_RESERVE = 100;
const GAP = 8;

type Placer = (vw: number, vh: number, w: number, h: number) => { x: number; y: number };

/** Where each window first appears — the same spots as in the reference design. */
const presets: Record<WindowKey, Placer> = {
  finder: () => ({ x: 160, y: 80 }),
  safari: (vw) => ({ x: vw / 6, y: 112 }),
  photos: (vw, _vh, w, h) => ({ x: (vw - w) / 2, y: 384 - h / 2 }),
  contact: (vw) => ({ x: (vw * 5) / 12, y: 200 }),
  terminal: (vw) => ({ x: vw / 12, y: 128 }),
  resume: (vw) => ({ x: (vw * 7) / 12, y: 64 }),
  txtfile: (vw, _vh, w) => ({ x: vw - w - 128, y: 112 }),
  imgfile: (vw) => ({ x: vw / 6, y: 144 }),
  about: (vw, vh, w, h) => ({ x: (vw - w) / 2, y: vh * 0.42 - h / 2 }),
};

/** Keeps a window fully on screen when it fits, otherwise pins it below the menu bar. */
export function clampToViewport(x: number, y: number, w: number, h: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxX = vw - w - GAP;
  const nx = maxX < GAP ? Math.max(0, (vw - w) / 2) : Math.min(Math.max(x, GAP), maxX);
  const ny = Math.max(MENUBAR_HEIGHT + GAP, Math.min(y, vh - h - 16));
  return { x: Math.round(nx), y: Math.round(ny) };
}

export function placeWindow(id: WindowKey, w: number, h: number) {
  const p = presets[id](window.innerWidth, window.innerHeight, w, h);
  return clampToViewport(p.x, p.y, w, h);
}

/** Drag limits: a window may leave the screen, but its title bar stays reachable. */
export function dragBounds(w: number) {
  return {
    minX: -(w - 120),
    maxX: window.innerWidth - 120,
    minY: MENUBAR_HEIGHT,
    maxY: window.innerHeight - 48,
  };
}

/** Size of a zoomed window: everything between the menu bar and the dock. */
export const zoomedSize = () => ({
  width: window.innerWidth,
  height: window.innerHeight - MENUBAR_HEIGHT - DOCK_RESERVE,
});

/** The dock tile a window minimizes into. */
export const dockTileId = (id: WindowKey): string => minimizeTarget[id] ?? `win:${id}`;

/** Offset from the window's centre to its dock tile — the end point of the minimize animation. */
export function minimizeDelta(id: WindowKey, el: HTMLElement) {
  const tile = document.querySelector<HTMLElement>(`[data-dock-id="${dockTileId(id)}"]`) ?? document.querySelector<HTMLElement>('#dock');
  const r = el.getBoundingClientRect();
  if (!tile) return { x: 0, y: window.innerHeight - r.top };
  const t = tile.getBoundingClientRect();
  return {
    x: t.left + t.width / 2 - (r.left + r.width / 2),
    y: t.top + t.height / 2 - (r.top + r.height / 2),
  };
}
