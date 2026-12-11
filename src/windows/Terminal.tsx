import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, Flag } from 'lucide-react';
import { WindowFrame } from '@/components/window/WindowFrame';
import { skillGroups, techs } from '@/data/skills';
import { projects } from '@/data/projects';
import { experience } from '@/data/experience';
import { education } from '@/data/education';
import { contacts } from '@/data/contacts';
import { profile } from '@/data/profile';
import { about } from '@/data/about';
import { root } from '@/data/filesystem';
import { jobDuration, withAge } from '@/data/documents';
import { selectFocused, useWindowStore } from '@/store/windows';
import { isMobileNow } from '@/hooks/useMediaQuery';
import { useThemeStore } from '@/store/theme';
import { openFinder, openLink, openProject } from '@/lib/actions';
import { formatPeriod } from '@/utils/date';
import type { WindowKey } from '@/types';

const USER = profile.displayName.toLowerCase();

function Prompt({ cmd }: { cmd?: string }) {
  return (
    <p className="break-all">
      <span className="font-semibold text-[#00a154]">@{USER}</span> <span className="text-gray-400">%</span> <span>{cmd}</span>
    </p>
  );
}

function TechStack() {
  const timeRef = useRef<HTMLSpanElement>(null);
  const [startedAt] = useState(() => performance.now());
  useLayoutEffect(() => {
    if (timeRef.current) timeRef.current.textContent = `${Math.max(1, Math.round(performance.now() - startedAt))}ms`;
  }, [startedAt]);

  return (
    <div className="mt-3 mb-1">
      <div className="mb-3 flex gap-x-6 border-b border-dashed border-gray-300 pb-2 text-gray-500 max-sm:hidden dark:border-white/15">
        <p className="w-44 shrink-0">Category</p>
        <p>Technologies</p>
      </div>
      <ul className="space-y-2.5">
        {skillGroups.map((g) => (
          <li key={g.id} className="flex items-start gap-x-6 max-sm:flex-col">
            <span className="flex w-44 shrink-0 items-center gap-2">
              <Check className="size-4 shrink-0 text-[#00a154]" strokeWidth={3} aria-hidden="true" />
              <span className="font-semibold text-[#00a154]">{g.title}</span>
            </span>
            <span className="text-gray-700 max-sm:pl-6 dark:text-gray-300">{g.items.map((id) => techs[id].name).join(', ')}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-1 border-t border-dashed border-gray-300 pt-3 dark:border-white/15">
        <p className="flex items-center gap-2 text-[#00a154]">
          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          {skillGroups.length} of {skillGroups.length} stacks loaded successfully (100%)
        </p>
        <p className="flex items-center gap-2 text-gray-500">
          <Flag className="size-3.5" aria-hidden="true" />
          Render time: <span ref={timeRef}>…</span>
        </p>
      </div>
    </div>
  );
}

const ok = (text: ReactNode) => <p className="text-[#00a154]">{text}</p>;
const muted = (text: ReactNode) => <p className="text-gray-500">{text}</p>;

const APPS: Record<string, { key: WindowKey; name: string; run?: () => void }> = {
  finder: { key: 'finder', name: 'Finder', run: () => openFinder('work') },
  projects: { key: 'finder', name: 'Projects', run: () => openFinder('work') },
  safari: { key: 'safari', name: 'Safari' },
  photos: { key: 'photos', name: 'Gallery' },
  gallery: { key: 'photos', name: 'Gallery' },
  contact: { key: 'contact', name: 'Contacts' },
  resume: { key: 'resume', name: 'Resume' },
  cv: { key: 'resume', name: 'Resume' },
  about: { key: 'about', name: 'About This Portfolio' },
};

const OPEN_TARGETS = [...Object.keys(APPS), ...projects.map((p) => p.slug)];

interface Ctx {
  close: () => void;
}

interface Command {
  usage?: string;
  description: string;
  run: (args: string[], ctx: Ctx) => ReactNode;
}

const COMMANDS: Record<string, Command> = {
  help: {
    description: 'list the available commands',
    run: () => (
      <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-0.5">
        {Object.entries(COMMANDS).map(([name, c]) => (
          <div key={name} className="contents">
            <span className="text-[#0a84ff]">{c.usage ?? name}</span>
            <span className="text-gray-500">{c.description}</span>
          </div>
        ))}
      </div>
    ),
  },
  about: { description: 'a few words about me', run: () => <p>{withAge(about.paragraphs[0])}</p> },
  whoami: {
    description: 'print the current user',
    run: () => (
      <p>
        {USER} — {profile.role}, {profile.location}
      </p>
    ),
  },
  skills: { description: 'show the tech stack', run: () => <TechStack /> },
  projects: {
    description: 'list my projects',
    run: () => (
      <div>
        <ul>
          {projects.map((p) => (
            <li key={p.slug} className="flex gap-3">
              <span className="w-44 shrink-0 truncate text-[#0a84ff] max-sm:w-32">{p.slug}</span>
              <span className="truncate">
                {p.title} <span className="text-gray-500">({p.year})</span>
                {p.featured && <span className="text-amber-500"> ★</span>}
              </span>
            </li>
          ))}
        </ul>
        {muted('Tip: open <slug> shows the details.')}
      </div>
    ),
  },
  open: {
    usage: 'open <name>',
    description: 'open an app (finder, safari, photos, contact, resume) or a project',
    run: ([target]) => {
      const name = (target ?? '').toLowerCase();
      if (!name) return muted('usage: open <name> — try "open safari" or "open projects"');
      const app = APPS[name];
      if (app) {
        if (app.run) app.run();
        else useWindowStore.getState().openWindow(app.key);
        return ok(`Opening ${app.name}…`);
      }
      const project = projects.find((p) => p.slug === name) ?? projects.find((p) => p.slug.startsWith(name) || p.title.toLowerCase().startsWith(name));
      if (project) {
        openProject(project.slug);
        return ok(`Opening ${project.title}…`);
      }
      return <p className="text-red-500">open: {target}: no such app or project</p>;
    },
  },
  ls: {
    description: 'list the portfolio folders',
    run: () => (
      <p className="flex flex-wrap gap-x-5">
        {root.children.map((n) => (
          <span key={n.id} className="text-[#0a84ff]">
            {n.name}/
          </span>
        ))}
      </p>
    ),
  },
  experience: {
    description: 'where I’ve worked',
    run: () => (
      <ul>
        {[...experience].reverse().map((e) => (
          <li key={e.id}>
            <span className="font-semibold">{e.position}</span> — {e.company}{' '}
            <span className="text-gray-500">
              ({formatPeriod(e.start, e.end)} · {jobDuration(e)})
            </span>
          </li>
        ))}
      </ul>
    ),
  },
  education: {
    description: 'where I’ve studied',
    run: () => (
      <ul>
        {[...education].reverse().map((ed) => (
          <li key={ed.id}>
            <span className="font-semibold">{ed.institution}</span> — {ed.program} <span className="text-gray-500">({ed.duration})</span>
          </li>
        ))}
      </ul>
    ),
  },
  contact: {
    description: 'how to reach me',
    run: () => (
      <ul>
        {contacts.map((c) => (
          <li key={c.id} className="flex gap-3">
            <span className="w-20 shrink-0 text-gray-500">{c.label}</span>
            <a href={c.href} target={c.external ? '_blank' : undefined} rel="noopener noreferrer" className="text-[#0a84ff] hover:underline">
              {c.value}
            </a>
          </li>
        ))}
      </ul>
    ),
  },
  github: {
    description: 'open my GitHub profile',
    run: () => {
      openLink(profile.github.url);
      return ok(`Opening ${profile.github.url}…`);
    },
  },
  resume: {
    description: 'open my résumé',
    run: () => {
      useWindowStore.getState().openWindow('resume');
      return ok('Opening Resume.pdf…');
    },
  },
  theme: {
    usage: 'theme <light|dark|auto>',
    description: 'switch the appearance',
    run: ([mode]) => {
      const m = mode === 'auto' || mode === 'system' ? 'system' : mode;
      if (m !== 'light' && m !== 'dark' && m !== 'system') return muted('usage: theme <light|dark|auto>');
      useThemeStore.getState().setMode(m);
      return ok(`Appearance: ${m === 'system' ? 'auto' : m}`);
    },
  },
  date: { description: 'print the date and time', run: () => <p>{new Date().toString()}</p> },
  echo: { usage: 'echo <text>', description: 'print some text', run: (args) => <p>{args.join(' ')}</p> },
  clear: { description: 'clear the screen', run: () => null },
  exit: {
    description: 'close the terminal',
    run: (_args, ctx) => {
      ctx.close();
      return null;
    },
  },
  sudo: {
    usage: 'sudo hire-me',
    description: 'you know you want to',
    run: (args) => {
      if (args.join('-').toLowerCase() !== 'hire-me') return <p className="text-red-500">{USER} is not in the sudoers file. This incident will be reported 🙂</p>;
      window.setTimeout(() => useWindowStore.getState().openWindow('contact'), 900);
      return (
        <div>
          {muted('[sudo] password for recruiter: ••••••••')}
          {ok('✓ Access granted. Opening Contacts…')}
        </div>
      );
    },
  },
};

const NAMES = Object.keys(COMMANDS);

interface Line {
  id: number;
  node: ReactNode;
}

function TerminalSession() {
  const [lines, setLines] = useState<Line[]>(() => [
    {
      id: 0,
      node: (
        <>
          <Prompt cmd="show tech stack" />
          <TechStack />
        </>
      ),
    },
    { id: 1, node: muted('Type “help” to see what else I can do.') },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const nextId = useRef(2);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const frontmost = useWindowStore((s) => selectFocused(s) === 'terminal');

  // Like Terminal.app: bringing the window to the front puts the cursor in the prompt (not on phones — no surprise keyboard).
  useEffect(() => {
    if (frontmost && !isMobileNow()) inputRef.current?.focus({ preventScroll: true });
  }, [frontmost]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && lines.length > 2) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const append = (node: ReactNode) => setLines((ls) => [...ls, { id: nextId.current++, node }]);

  const run = (raw: string) => {
    const text = raw.trim();
    if (text) setHistory((h) => (h[h.length - 1] === text ? h : [...h, text]).slice(-50));
    setCursor(null);
    setInput('');
    if (!text) return append(<Prompt />);
    const [name, ...args] = text.split(/\s+/);
    const key = name.toLowerCase();
    if (key === 'clear') return setLines([]);
    const command = COMMANDS[key];
    const output = command ? (
      command.run(args, { close: () => closeWindow('terminal') })
    ) : (
      <p>
        zsh: command not found: {name}. Type <span className="text-[#0a84ff]">help</span> to see all commands.
      </p>
    );
    append(
      <>
        <Prompt cmd={raw} />
        {output}
      </>,
    );
  };

  const complete = () => {
    const parts = input.trimStart().split(/\s+/);
    const options =
      parts.length === 1
        ? NAMES.filter((n) => n.startsWith(parts[0].toLowerCase()))
        : parts[0] === 'open' && parts.length === 2
          ? OPEN_TARGETS.filter((t) => t.startsWith(parts[1].toLowerCase()))
          : [];
    if (options.length === 1) setInput(parts.length === 1 ? `${options[0]} ` : `open ${options[0]}`);
    else if (options.length > 1)
      append(
        <>
          <Prompt cmd={input} />
          <p className="flex flex-wrap gap-x-4 text-gray-500">{options.map((o) => <span key={o}>{o}</span>)}</p>
        </>,
      );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(input);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const i = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(i);
      setInput(history[i]);
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      e.preventDefault();
      const i = cursor + 1;
      setCursor(i >= history.length ? null : i);
      setInput(i >= history.length ? '' : history[i]);
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key.toLowerCase() === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      append(<Prompt cmd={`${input}^C`} />);
      setInput('');
    }
  };

  return (
    <div
      ref={scrollRef}
      className="scroll-thin h-full overflow-y-auto p-5 font-roboto text-[13px] leading-relaxed max-sm:p-4"
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
      }}
    >
      {lines.map((l) => (
        <div key={l.id} className="mb-2">
          {l.node}
        </div>
      ))}
      <label className="flex items-center gap-2">
        <span className="shrink-0">
          <span className="font-semibold text-[#00a154]">@{USER}</span> <span className="text-gray-400">%</span>
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setCursor(null);
          }}
          onKeyDown={onKeyDown}
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent caret-[#00a154] outline-none"
        />
      </label>
    </div>
  );
}

/** Terminal: the tech stack, plus a small interactive shell. */
export function Terminal() {
  return (
    <WindowFrame id="terminal" label="Terminal" title="Tech Stack" className="h-[min(36rem,calc(100dvh-8rem))] w-[42rem]" bodyClassName="relative" mobileTitle="Skills">
      <div className="absolute inset-0 max-sm:static max-sm:h-full">
        <TerminalSession />
      </div>
    </WindowFrame>
  );
}
