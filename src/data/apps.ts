import type { WindowKey } from '@/types';
import { icons } from './icons';

export type DockAppId = 'finder' | 'safari' | 'photos' | 'contact' | 'terminal' | 'resume' | 'trash';

export interface DockApp {
  id: DockAppId;
  /** Tooltip / accessible name. */
  name: string;
  icon: string;
  /** Window the app opens (Trash opens the Finder at the Trash). */
  window: WindowKey;
  showOnMobile: boolean;
}

export const dockApps: DockApp[] = [
  { id: 'finder', name: 'Portfolio', icon: icons.finder, window: 'finder', showOnMobile: true },
  { id: 'safari', name: 'Live Projects', icon: icons.safari, window: 'safari', showOnMobile: true },
  { id: 'photos', name: 'Gallery', icon: icons.photos, window: 'photos', showOnMobile: true },
  { id: 'contact', name: 'Contact', icon: icons.contact, window: 'contact', showOnMobile: true },
  { id: 'terminal', name: 'Skills', icon: icons.terminal, window: 'terminal', showOnMobile: false },
  { id: 'resume', name: 'Resume', icon: icons.resume, window: 'resume', showOnMobile: false },
  { id: 'trash', name: 'Trash', icon: icons.trash, window: 'finder', showOnMobile: false },
];

/** Window → dock icon it minimizes into (documents go to the right end of the dock). */
export const minimizeTarget: Partial<Record<WindowKey, DockAppId>> = {
  finder: 'finder',
  safari: 'safari',
  photos: 'photos',
  contact: 'contact',
  terminal: 'terminal',
  resume: 'resume',
};

/** Menu-bar links (the reference shows Projects · Contact · Resume). */
export const navLinks: Array<{ id: string; label: string; wideOnly?: boolean }> = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About', wideOnly: true },
  { id: 'experience', label: 'Experience', wideOnly: true },
  { id: 'skills', label: 'Skills', wideOnly: true },
  { id: 'contact', label: 'Contact' },
  { id: 'resume', label: 'Resume' },
];
