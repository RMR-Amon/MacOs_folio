import type { FsNode, ImageViewerData, TextDocument } from '@/types';
import type { DockAppId } from '@/data/apps';
import { useWindowStore } from '@/store/windows';
import { useFinderStore } from '@/store/finder';
import { ROOT_ID, findNode, imageSiblings } from '@/data/filesystem';
import { projects } from '@/data/projects';
import { projectDoc } from '@/data/documents';
import { profile } from '@/data/profile';
import { isMobileNow } from '@/hooks/useMediaQuery';

/**
 * High-level actions shared by the dock, menu bar, desktop icons, Finder,
 * Spotlight and Terminal — so every entry point behaves the same way.
 */

const win = () => useWindowStore.getState();

/** Opens the Finder, optionally at a folder and with a search query. */
export function openFinder(locationId?: string, query?: string) {
  const finder = useFinderStore.getState();
  const target = locationId ?? (isMobileNow() ? ROOT_ID : undefined);
  if (target) finder.navigate(target);
  if (query !== undefined) useFinderStore.getState().setQuery(query);
  win().openWindow('finder');
}

export const openDoc = (doc: TextDocument) => win().openWindow('txtfile', doc);

export const openImage = (data: ImageViewerData) => win().openWindow('imgfile', data);

export function openLink(href: string) {
  if (href.startsWith('mailto:') || href.startsWith('tel:')) {
    window.location.href = href;
    return;
  }
  window.open(href, '_blank', 'noopener,noreferrer');
}

/** Double-click / tap on anything in the Finder or on the desktop. */
export function openFsNode(node: FsNode) {
  if (node.kind === 'folder') {
    openFinder(node.id);
    return;
  }
  switch (node.fileType) {
    case 'txt':
      if (node.doc) openDoc(node.doc);
      break;
    case 'img':
      openImage(imageSiblings(node.id));
      break;
    case 'url':
    case 'repo':
      if (node.href) openLink(node.href);
      break;
    case 'pdf':
      win().openWindow('resume');
      break;
  }
}

export function openProject(slug: string) {
  const p = projects.find((x) => x.slug === slug);
  if (p) openDoc(projectDoc(p));
}

export function openNodeById(id: string) {
  const node = findNode(id);
  if (node) openFsNode(node);
}

/** Dock click: open, restore from the dock, bring to front — or close if already in front. */
export function activateApp(id: DockAppId) {
  if (id === 'trash') {
    openFinder('trash');
    return;
  }
  if (id === 'finder') {
    const s = win();
    const w = s.windows.finder;
    if (w.isOpen && !w.isMinimized && w.zIndex === s.topZ && !isMobileNow()) s.closeWindow('finder');
    else openFinder();
    return;
  }
  const s = win();
  const w = s.windows[id];
  if (w.isOpen && !w.isMinimized && w.zIndex === s.topZ && !isMobileNow()) s.closeWindow(id);
  else s.openWindow(id);
}

/**
 * Résumé download: the PDF from public/cv when `profile.cv.url` is set,
 * otherwise the browser's "Save as PDF" of the generated résumé.
 */
export function downloadResume() {
  if (profile.cv.url) {
    const a = document.createElement('a');
    a.href = profile.cv.url;
    a.download = profile.cv.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  window.print();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
