import { useMemo, type ReactNode } from 'react';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  CircleUser,
  FileText,
  FolderKanban,
  GraduationCap,
  Search,
  Star,
  Trash,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { FsNode, ProjectCategory } from '@/types';
import { WindowFrame } from '@/components/window/WindowFrame';
import { featuredFolders, findFolder, parentOf, pathTo, root, ROOT_ID, tagFolders, work } from '@/data/filesystem';
import { projects } from '@/data/projects';
import { icons } from '@/data/icons';
import { selectLocation, useFinderStore } from '@/store/finder';
import { useWindowStore } from '@/store/windows';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { openFsNode } from '@/lib/actions';
import { cn } from '@/utils/cn';

const FAVORITES: Array<{ id: string; label: string; icon: LucideIcon }> = [
  { id: 'work', label: 'Projects', icon: FolderKanban },
  { id: 'about', label: 'About me', icon: CircleUser },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'trash', label: 'Trash', icon: Trash },
];

/** Finder colour tags, one per project category. */
const TAG_COLORS: Record<ProjectCategory, string> = {
  'web-app': '#0a84ff',
  'e-commerce': '#30d158',
  landing: '#bf5af2',
  game: '#ff9f0a',
};

const categoryOf = new Map(projects.map((p) => [`project:${p.slug}`, p.category]));

/** Recursive search through the whole portfolio ("This Mac"). */
function searchAll(query: string): FsNode[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const out: FsNode[] = [];
  const visit = (node: FsNode) => {
    const haystack = `${node.name} ${node.kind === 'folder' ? (node.keywords ?? '') : ''}`.toLowerCase();
    if (node.id !== ROOT_ID && terms.every((t) => haystack.includes(t))) out.push(node);
    if (node.kind === 'folder') node.children.forEach(visit);
  };
  visit(root);
  return out;
}

function NodeIcon({ node }: { node: FsNode }) {
  if (node.kind === 'folder') {
    return (
      <span className="relative block size-16">
        <img src={icons.folder} alt="" className="size-16" draggable={false} />
        {node.badge && (
          <img src={node.badge} alt="" className="absolute bottom-[0.6rem] left-1/2 size-6 -translate-x-1/2 rounded-md bg-white object-contain p-0.5 shadow-sm" />
        )}
        {node.starred && <Star className="absolute top-1 -right-0.5 size-3.5 fill-amber-400 text-amber-400 drop-shadow-sm" aria-label="Featured" />}
      </span>
    );
  }
  if (node.fileType === 'img' && node.image) {
    return (
      <span className="grid size-16 place-items-center">
        <img
          src={node.image.thumb ?? node.image.src}
          alt=""
          loading="lazy"
          className="max-h-14 max-w-16 rounded-[3px] border-2 border-white bg-white object-cover shadow-md dark:border-gray-200"
          draggable={false}
        />
      </span>
    );
  }
  const src = { txt: icons.txt, pdf: icons.pdf, repo: icons.repo, url: icons.safari, img: icons.image }[node.fileType];
  return <img src={src} alt="" className={cn('size-16', node.fileType === 'url' && 'scale-[0.8]')} draggable={false} />;
}

function Item({ node }: { node: FsNode }) {
  const category = categoryOf.get(node.id);
  return (
    <li>
      <button
        type="button"
        className="group flex w-full flex-col items-center gap-1 rounded-lg p-1.5 text-center outline-none"
        title={node.name}
        onClick={() => openFsNode(node)}
      >
        <span className="rounded-lg p-1 transition-colors group-hover:bg-gray-200/70 group-focus-visible:bg-gray-200/70 dark:group-hover:bg-white/10 dark:group-focus-visible:bg-white/10">
          <NodeIcon node={node} />
        </span>
        <span className="line-clamp-2 rounded px-1 text-xs leading-tight break-words group-focus-visible:bg-[#0a84ff] group-focus-visible:text-white">
          {category && <span className="mr-1 inline-block size-2 rounded-full align-[0.05em]" style={{ background: TAG_COLORS[category] }} aria-hidden="true" />}
          {node.name}
        </span>
      </button>
    </li>
  );
}

function SidebarButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[13px] transition-colors',
        active ? 'bg-blue-100 text-blue-700 dark:bg-white/12 dark:text-white' : 'text-gray-700 hover:bg-gray-200/60 dark:text-gray-300 dark:hover:bg-white/6',
      )}
    >
      {children}
    </button>
  );
}

function Sidebar({ location, navigate }: { location: string; navigate: (id: string) => void }) {
  return (
    <aside className="scroll-thin w-48 shrink-0 space-y-4 overflow-y-auto border-r border-gray-200 bg-gray-50/80 p-2.5 dark:border-white/8 dark:bg-white/3">
      <section>
        <h3 className="mb-0.5 px-2 text-[11px] font-semibold text-gray-400">Favorites</h3>
        <ul>
          {FAVORITES.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <SidebarButton active={location === id} onClick={() => navigate(id)}>
                <Icon className="size-4 shrink-0 text-[#0a84ff]" strokeWidth={1.8} aria-hidden="true" />
                {label}
              </SidebarButton>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="mb-0.5 px-2 text-[11px] font-semibold text-gray-400">Featured</h3>
        <ul>
          {featuredFolders.map((f) => (
            <li key={f.id}>
              <SidebarButton active={location === f.id} onClick={() => navigate(f.id)}>
                <img src={icons.folder} alt="" className="size-4 shrink-0" />
                <span className="truncate">{f.name}</span>
              </SidebarButton>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="mb-0.5 px-2 text-[11px] font-semibold text-gray-400">Tags</h3>
        <ul>
          {tagFolders.map((t) => (
            <li key={t.id}>
              <SidebarButton active={location === t.id} onClick={() => navigate(t.id)}>
                <span className="ml-0.5 size-2.5 shrink-0 rounded-full" style={{ background: TAG_COLORS[t.id.slice(4) as ProjectCategory] }} aria-hidden="true" />
                <span className="truncate">{t.name}</span>
              </SidebarButton>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

function SearchField({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={cn('flex items-center gap-1.5 rounded-md bg-gray-200/70 px-2 py-1 text-gray-500 dark:bg-white/10 dark:text-gray-400', className)}>
      <Search className="size-3.5 shrink-0" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        aria-label="Search the portfolio"
        className="w-full min-w-0 bg-transparent text-[13px] text-gray-800 outline-none placeholder:text-gray-500 dark:text-gray-100 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10">
          <X className="size-3" />
        </button>
      )}
    </label>
  );
}

export function Finder() {
  const location = useFinderStore(selectLocation);
  const canBack = useFinderStore((s) => s.index > 0);
  const canForward = useFinderStore((s) => s.index < s.history.length - 1);
  const query = useFinderStore((s) => s.query);
  const { navigate, back, forward, setQuery } = useFinderStore.getState();
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const isMobile = useIsMobile();

  const folder = findFolder(location) ?? work;
  const results = useMemo(() => (query.trim() ? searchAll(query) : null), [query]);
  const items = results ?? folder.children;
  const path = pathTo(folder.id);
  const parentId = parentOf(folder.id);
  const parent = parentId ? findFolder(parentId) : undefined;
  const title = results ? `Searching “${query.trim()}”` : folder.name;

  const toolbar = (
    <div className="ml-1 flex min-w-0 flex-1 items-center gap-2">
      <div className="flex items-center">
        <button type="button" className="tb-btn" aria-label="Back" disabled={!canBack} onClick={back}>
          <ChevronLeft className="size-[18px]" />
        </button>
        <button type="button" className="tb-btn" aria-label="Forward" disabled={!canForward} onClick={forward}>
          <ChevronRight className="size-[18px]" />
        </button>
      </div>
      <h2 className="truncate text-[13px] font-bold text-gray-700 dark:text-gray-200">{title}</h2>
      <SearchField value={query} onChange={setQuery} className="ml-auto w-40 transition-[width] focus-within:w-56" />
    </div>
  );

  return (
    <WindowFrame
      id="finder"
      label="Finder"
      toolbar={toolbar}
      className="h-[min(34rem,calc(100dvh-8rem))] w-3xl"
      bodyClassName="flex"
      mobileTitle={folder.name}
      backLabel={parent?.name ?? 'Go Back'}
      onBack={() => (parent ? navigate(parent.id) : closeWindow('finder'))}
      mobileBodyClassName="flex flex-col"
    >
      {!isMobile && <Sidebar location={location} navigate={navigate} />}
      <div className="flex min-w-0 flex-1 flex-col">
        {isMobile && (
          <div className="space-y-2 px-4 pt-3">
            <SearchField value={query} onChange={setQuery} className="rounded-lg py-1.5" />
            <nav aria-label="Path" className="flex flex-wrap items-center gap-1 text-xs text-gray-500">
              {path.map((f, i) => (
                <span key={f.id} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="size-3" aria-hidden="true" />}
                  <button type="button" onClick={() => navigate(f.id)} className={i === path.length - 1 ? 'font-semibold text-gray-800 dark:text-gray-100' : ''}>
                    {f.name}
                  </button>
                </span>
              ))}
            </nav>
          </div>
        )}

        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
          {items.length > 0 ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] content-start gap-x-1 gap-y-3 p-4 max-sm:grid-cols-3">
              {items.map((node) => (
                <Item key={node.id} node={node} />
              ))}
            </ul>
          ) : (
            <p className="grid h-full place-items-center p-8 text-center text-sm text-gray-400">
              {results ? 'No results' : folder.id === 'trash:node_modules' ? 'Empty — it was 1.2 GB a minute ago.' : 'This folder is empty'}
            </p>
          )}
        </div>

        {!isMobile && (
          <footer className="flex items-center justify-between gap-4 border-t border-gray-200 px-3 py-1 text-[11px] text-gray-500 dark:border-white/8 dark:text-gray-400">
            <nav aria-label="Path" className="flex min-w-0 items-center gap-1 truncate">
              {path.map((f, i) => (
                <span key={f.id} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="size-3 shrink-0" aria-hidden="true" />}
                  <button type="button" className="flex items-center gap-1 hover:text-gray-800 dark:hover:text-gray-100" onClick={() => navigate(f.id)}>
                    <img src={icons.folder} alt="" className="size-3.5" />
                    {f.name}
                  </button>
                </span>
              ))}
            </nav>
            <span className="shrink-0">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </footer>
        )}
      </div>
    </WindowFrame>
  );
}
