import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Download, ExternalLink, Lock, Mail, Moon, Search, Send, Sparkles, type LucideIcon } from 'lucide-react';
import { dockApps } from '@/data/apps';
import { icons } from '@/data/icons';
import { projects, categoryLabel } from '@/data/projects';
import { techs } from '@/data/skills';
import { contacts } from '@/data/contacts';
import { profile } from '@/data/profile';
import { experienceFolder, educationFolder, aboutFolder } from '@/data/filesystem';
import { useWindowStore } from '@/store/windows';
import { useThemeStore } from '@/store/theme';
import { useUiStore } from '@/store/ui';
import { activateApp, downloadResume, openFinder, openLink, openNodeById, openProject } from '@/lib/actions';
import { cn } from '@/utils/cn';
import type { FsNode } from '@/types';

type Group = 'Applications' | 'Projects' | 'Documents' | 'Actions';

interface Result {
  id: string;
  title: string;
  subtitle?: string;
  group: Group;
  icon: string | LucideIcon;
  keywords?: string;
  run: () => void;
}

const GROUP_ORDER: Group[] = ['Applications', 'Projects', 'Documents', 'Actions'];

function buildIndex(): Result[] {
  const apps: Result[] = dockApps
    .filter((a) => a.id !== 'trash')
    .map((a) => ({ id: `app:${a.id}`, title: a.name, group: 'Applications', icon: a.icon, keywords: `${a.id} ${a.window}`, run: () => activateApp(a.id) }));
  apps.push({
    id: 'app:about',
    title: 'About This Portfolio',
    group: 'Applications',
    icon: icons.finder,
    keywords: 'about info version',
    run: () => useWindowStore.getState().openWindow('about'),
  });

  const projectResults: Result[] = projects.map((p) => ({
    id: `project:${p.slug}`,
    title: p.title,
    subtitle: `${categoryLabel[p.category]} · ${p.year}${p.featured ? ' · ★' : ''}`,
    group: 'Projects',
    icon: icons.folder,
    keywords: `${p.slug} ${p.short} ${p.stack.map((id) => techs[id].name).join(' ')} ${(p.practices ?? []).map((id) => techs[id].name).join(' ')}`,
    run: () => openProject(p.slug),
  }));

  const docs: Result[] = [];
  const collect = (node: FsNode, where: string) => {
    if (node.kind === 'folder') {
      node.children.forEach((c) => collect(c, node.name));
      return;
    }
    if (node.fileType !== 'txt') return;
    docs.push({
      id: node.id,
      title: node.name,
      subtitle: node.doc?.title ? `${node.doc.title} — ${where}` : where,
      group: 'Documents',
      icon: icons.txt,
      keywords: `${node.doc?.subtitle ?? ''}`,
      run: () => openNodeById(node.id),
    });
  };
  [aboutFolder, experienceFolder, educationFolder].forEach((f) => collect(f, f.name));
  docs.push({
    id: 'resume:pdf',
    title: 'Resume.pdf',
    subtitle: 'Résumé · CV',
    group: 'Documents',
    icon: icons.pdf,
    keywords: 'cv resume',
    run: () => useWindowStore.getState().openWindow('resume'),
  });

  const email = contacts.find((c) => c.id === 'email');
  const telegram = contacts.find((c) => c.id === 'telegram');
  const actions: Result[] = [
    { id: 'act:theme', title: 'Toggle Dark Mode', group: 'Actions', icon: Moon, keywords: 'appearance light theme', run: () => useThemeStore.getState().toggle() },
    { id: 'act:download', title: profile.cv.url ? 'Download Resume' : 'Save Resume as PDF', group: 'Actions', icon: Download, keywords: 'cv pdf print', run: downloadResume },
    { id: 'act:github', title: 'Open GitHub Profile', subtitle: `github.com/${profile.github.username}`, group: 'Actions', icon: ExternalLink, keywords: 'code repos', run: () => openLink(profile.github.url) },
    ...(email ? [{ id: 'act:email', title: 'Send an Email', subtitle: email.value, group: 'Actions' as const, icon: Mail, keywords: 'contact mail', run: () => openLink(email.href) }] : []),
    ...(telegram ? [{ id: 'act:telegram', title: 'Message on Telegram', subtitle: telegram.value, group: 'Actions' as const, icon: Send, keywords: 'contact chat', run: () => openLink(telegram.href) }] : []),
    { id: 'act:effects', title: 'Toggle Seasonal Effects', group: 'Actions', icon: Sparkles, keywords: 'snow weather particles', run: () => useUiStore.getState().setEffects(!useUiStore.getState().effects) },
    { id: 'act:lock', title: 'Lock Screen', group: 'Actions', icon: Lock, keywords: 'sleep', run: () => useUiStore.getState().setLocked(true) },
    { id: 'act:finder', title: 'Browse All Files', group: 'Actions', icon: Search, keywords: 'finder files', run: () => openFinder('root') },
  ];

  return [...apps, ...projectResults, ...docs, ...actions];
}

function score(r: Result, terms: string[]): number {
  const title = r.title.toLowerCase();
  const hay = `${title} ${r.subtitle ?? ''} ${r.keywords ?? ''}`.toLowerCase();
  if (!terms.every((t) => hay.includes(t))) return 0;
  const first = terms[0];
  if (title.startsWith(first)) return 3;
  if (title.split(/[\s—–-]+/).some((w) => w.startsWith(first))) return 2;
  return 1;
}

function ResultIcon({ icon }: { icon: Result['icon'] }) {
  if (typeof icon === 'string') return <img src={icon} alt="" className="size-7 shrink-0" />;
  const Icon = icon;
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-md bg-gray-200 text-gray-700 dark:bg-white/15 dark:text-gray-200">
      <Icon className="size-4" />
    </span>
  );
}

function Panel() {
  const setSpotlight = useUiStore((s) => s.setSpotlight);
  const index = useMemo(() => buildIndex(), []);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) {
      const featured = new Set(projects.filter((p) => p.featured).map((p) => `project:${p.slug}`));
      return index.filter((r) => r.group === 'Applications' || featured.has(r.id));
    }
    return index
      .map((r) => ({ r, s: score(r, terms) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => GROUP_ORDER.indexOf(a.r.group) - GROUP_ORDER.indexOf(b.r.group) || b.s - a.s)
      .slice(0, 14)
      .map((x) => x.r);
  }, [index, query]);

  const close = () => setSpotlight(false);
  const choose = (r: Result | undefined) => {
    if (!r) return;
    close();
    r.run();
  };

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  };

  const groupTitle = (g: Group) => (query ? g : g === 'Projects' ? 'Featured projects' : g);

  return (
    <div className="fixed inset-0 z-[7000] flex justify-center px-4 pt-[18vh] max-sm:pt-16" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight Search"
        className="flex max-h-[60vh] w-full max-w-[38rem] flex-col overflow-hidden rounded-2xl bg-white/80 shadow-2xl ring-1 ring-black/10 backdrop-blur-2xl backdrop-saturate-150 [animation:menu-in_.14s_ease-out] dark:bg-[#2a2a2a]/85 dark:ring-white/15"
        onKeyDown={onKeyDown}
      >
        <label className="flex items-center gap-3 px-4 py-3">
          <Search className="size-6 shrink-0 text-gray-400" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="Spotlight Search"
            aria-label="Spotlight Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="spotlight-results"
            aria-activedescendant={results[active] ? `spot-${active}` : undefined}
            className="w-full bg-transparent text-xl font-light text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
          />
        </label>
        {results.length > 0 ? (
          <ul ref={listRef} id="spotlight-results" role="listbox" className="scroll-thin overflow-y-auto border-t border-black/5 p-2 dark:border-white/10">
            {results.map((r, i) => {
              const header = i === 0 || results[i - 1].group !== r.group ? groupTitle(r.group) : null;
              return (
                <li key={r.id} role="presentation">
                  {header && <p className="px-2.5 pt-2 pb-1 text-[11px] font-semibold text-gray-500 dark:text-gray-400">{header}</p>}
                  <div
                    id={`spot-${i}`}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    onPointerMove={() => setActive(i)}
                    onClick={() => choose(r)}
                    className={cn('flex cursor-default items-center gap-3 rounded-lg px-2.5 py-1.5', i === active && 'bg-[#0a84ff] text-white')}
                  >
                    <ResultIcon icon={r.icon} />
                    <span className="min-w-0 flex-1 truncate text-sm">{r.title}</span>
                    {r.subtitle && <span className={cn('max-w-[45%] truncate text-xs', i === active ? 'text-white/80' : 'text-gray-500')}>{r.subtitle}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="border-t border-black/5 px-5 py-6 text-sm text-gray-500 dark:border-white/10">No results for “{query}”.</p>
        )}
      </div>
    </div>
  );
}

/** ⌘K / Ctrl+K — search apps, projects, documents and actions. */
export function Spotlight() {
  const open = useUiStore((s) => s.spotlight);
  return open ? <Panel /> : null;
}
