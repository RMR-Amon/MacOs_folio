import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, PanelLeft, Plus, Share, ShieldHalf } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { WindowFrame } from '@/components/window/WindowFrame';
import { projects, categoryLabel } from '@/data/projects';
import { getProjectImage } from '@/data/projectImages';
import { techs } from '@/data/skills';
import { profile } from '@/data/profile';
import { useGitHubStats } from '@/hooks/useGitHubStats';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { copyText, openLink, openProject } from '@/lib/actions';
import { hostOf } from '@/utils/skills';
import { timeAgo } from '@/utils/date';
import { cn } from '@/utils/cn';
import { icons } from '@/data/icons';

type Tab = 'projects' | 'github';

const live = projects.filter((p) => p.demo);

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Python: '#3572a5',
  Vue: '#41b883',
  Shell: '#89e051',
};

function matches(query: string, text: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = text.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

function ProjectsTab({ query }: { query: string }) {
  const list = useMemo(
    () =>
      live.filter((p) =>
        matches(query, [p.title, p.short, p.category, categoryLabel[p.category], p.year, ...p.stack.map((id) => techs[id].name), p.demo ?? ''].join(' ')),
      ),
    [query],
  );

  return (
    <div className="mx-auto max-w-3xl px-10 py-8 max-sm:px-5 max-sm:py-6">
      <h2 className="text-2xl font-bold text-pink-600 dark:text-pink-400">Live Projects</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {query ? `${list.length} of ${live.length} live projects match “${query}”.` : `${live.length} projects deployed and running — open any of them right here.`}
      </p>

      <div className="mt-7 space-y-7">
        {list.map((p) => {
          const shot = getProjectImage(p.slug);
          return (
            <article key={p.slug} className="grid grid-cols-12 items-center gap-5 max-sm:gap-3">
              <button
                type="button"
                className="col-span-4 overflow-hidden rounded-lg bg-gray-100 shadow-sm ring-1 ring-black/5 max-sm:col-span-12 dark:bg-white/5 dark:ring-white/10"
                onClick={() => openProject(p.slug)}
                aria-label={`Details of ${p.title}`}
              >
                {shot ? (
                  <img src={shot.thumb} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-300 hover:scale-[1.03]" />
                ) : (
                  <span className="grid aspect-[16/10] place-items-center bg-gradient-to-br from-sky-400 to-indigo-500 text-2xl font-bold text-white">{p.title.slice(0, 2)}</span>
                )}
              </button>
              <div className="col-span-8 min-w-0 space-y-1 max-sm:col-span-12">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {p.year} · {categoryLabel[p.category]}
                  {p.featured && ' · ★ Featured'}
                </p>
                <h3 className="text-lg leading-snug font-semibold">{p.title}</h3>
                <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{p.short}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm">
                  <a href={p.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-[#0a84ff] hover:underline">
                    Visit {hostOf(p.demo!)}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-800 hover:underline dark:hover:text-gray-200">
                    <SiGithub className="size-3.5" aria-hidden="true" />
                    Source code
                  </a>
                </div>
              </div>
            </article>
          );
        })}
        {list.length === 0 && <p className="py-10 text-center text-sm text-gray-400">No live project matches “{query}”.</p>}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-gray-50 p-4 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 truncate text-2xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function GitHubTab() {
  const state = useGitHubStats(profile.github.username);
  const { username, url } = profile.github;

  return (
    <div className="mx-auto max-w-2xl px-10 py-8 max-sm:px-5">
      <header className="flex items-center gap-4">
        <SiGithub className="size-14 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="text-2xl font-bold">{username}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {profile.fullName} · {profile.role}
          </p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-black max-sm:hidden dark:bg-white dark:text-gray-900"
        >
          Follow <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </header>

      {state.status === 'loading' && (
        <div className="mt-8 grid animate-pulse grid-cols-3 gap-3" aria-label="Loading GitHub stats">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-gray-100 dark:bg-white/5" />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <p className="mt-8 rounded-xl bg-gray-50 p-5 text-sm text-gray-600 dark:bg-white/5 dark:text-gray-300">
          GitHub isn’t answering right now (the public API allows 60 requests an hour).{' '}
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-[#0a84ff] hover:underline">
            Open the profile on GitHub ↗
          </a>
        </p>
      )}

      {state.status === 'ready' && (
        <>
          <dl className="mt-8 grid grid-cols-3 gap-3 max-sm:grid-cols-2">
            <Stat label="Public repositories" value={state.data.publicRepos} />
            <Stat label="Followers" value={state.data.followers} />
            <Stat label="Projects in this portfolio" value={projects.length} />
          </dl>

          {state.data.lastPush && (
            <p className="mt-5 text-sm text-gray-600 dark:text-gray-300">
              Last push:{' '}
              <a href={state.data.lastPush.url} target="_blank" rel="noopener noreferrer" className="font-medium text-[#0a84ff] hover:underline">
                {state.data.lastPush.name}
              </a>{' '}
              · {timeAgo(state.data.lastPush.pushedAt)}
            </p>
          )}

          {state.data.languages.length > 0 && (
            <section className="mt-7">
              <h3 className="text-sm font-semibold">Languages</h3>
              <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                {state.data.languages.map((l) => (
                  <span key={l.name} style={{ width: `${l.share * 100}%`, background: LANGUAGE_COLORS[l.name] ?? '#9ca3af' }} />
                ))}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                {state.data.languages.map((l) => (
                  <li key={l.name} className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full" style={{ background: LANGUAGE_COLORS[l.name] ?? '#9ca3af' }} aria-hidden="true" />
                    <span className="font-medium">{l.name}</span>
                    <span className="text-gray-400">{Math.round(l.share * 100)}%</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {state.stale && <p className="mt-6 text-xs text-gray-400">Showing saved stats — refreshing…</p>}
        </>
      )}
    </div>
  );
}

/** Safari: the live projects, plus a GitHub tab with live stats. */
export function Safari() {
  const [tab, setTab] = useState<Tab>('projects');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const isMobile = useIsMobile();

  const address = tab === 'github' ? `github.com/${profile.github.username}` : '';

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = query.trim();
    // Something that looks like an address opens in a real browser tab.
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value)) {
      openLink(`https://${value.replace(/^https?:\/\//, '')}`);
      setQuery('');
    }
  };

  const share = async () => {
    if (await copyText(window.location.origin)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const addressBar = (
    <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-md min-w-0 items-center gap-2 rounded-lg bg-white px-3 py-1 ring-1 ring-gray-200 dark:bg-white/10 dark:ring-white/10">
      <ShieldHalf className="size-3.5 shrink-0 text-gray-400" aria-hidden="true" />
      <input
        type="text"
        value={tab === 'github' ? address : query}
        readOnly={tab === 'github'}
        onFocus={() => tab === 'github' && setTab('projects')}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search projects or enter website name"
        aria-label="Search projects or enter a website"
        className="w-full min-w-0 bg-transparent text-center text-[13px] text-gray-700 outline-none placeholder:text-gray-400 focus:text-left dark:text-gray-200"
      />
    </form>
  );

  const toolbar = (
    <div className="flex min-w-0 flex-1 items-center gap-2 text-gray-500">
      <span className="tb-btn" aria-hidden="true">
        <PanelLeft className="size-[18px]" />
      </span>
      <div className="flex items-center max-lg:hidden">
        <button type="button" className="tb-btn" aria-label="Back" disabled>
          <ChevronLeft className="size-[18px]" />
        </button>
        <button type="button" className="tb-btn" aria-label="Forward" disabled>
          <ChevronRight className="size-[18px]" />
        </button>
      </div>
      {addressBar}
      <div className="flex items-center gap-0.5">
        <button type="button" className="tb-btn" aria-label={copied ? 'Link copied' : 'Copy link to this portfolio'} title={copied ? 'Copied!' : 'Share'} onClick={share}>
          {copied ? <Check className="size-[18px] text-green-600" /> : <Share className="size-[18px]" />}
        </button>
        <button type="button" className="tb-btn" aria-label="Open GitHub tab" title="New tab" onClick={() => setTab('github')}>
          <Plus className="size-[18px]" />
        </button>
        <span className="tb-btn max-lg:hidden" aria-hidden="true">
          <Copy className="size-[18px]" />
        </span>
      </div>
    </div>
  );

  const tabs: Array<{ id: Tab; label: string; icon: ReactNode }> = [
    { id: 'projects', label: 'Live Projects', icon: <img src={icons.safari} alt="" className="size-3.5" /> },
    { id: 'github', label: `GitHub — ${profile.github.username}`, icon: <SiGithub className="size-3.5" aria-hidden="true" /> },
  ];

  return (
    <WindowFrame
      id="safari"
      label="Safari"
      toolbar={toolbar}
      className="h-[min(40rem,calc(100dvh-8rem))] w-4xl"
      bodyClassName="flex flex-col"
      mobileBodyClassName="flex flex-col"
    >
      {isMobile && <div className="px-4 pt-3">{addressBar}</div>}
      <div role="tablist" aria-label="Tabs" className="flex gap-1.5 border-b border-gray-200 bg-gray-100 px-2 py-1.5 max-sm:mt-3 max-sm:bg-transparent dark:border-white/8 dark:bg-black/20">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex min-w-0 flex-1 items-center justify-center gap-2 rounded-md px-3 py-1 text-xs transition-colors',
              tab === t.id ? 'bg-white font-medium text-gray-800 shadow-sm dark:bg-white/15 dark:text-white' : 'text-gray-500 hover:bg-gray-200/80 dark:hover:bg-white/5',
            )}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" className="scroll-thin min-h-0 flex-1 overflow-y-auto">
        {tab === 'projects' ? <ProjectsTab query={query} /> : <GitHubTab />}
      </div>
    </WindowFrame>
  );
}
