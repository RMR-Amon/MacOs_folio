import { Flower2, Leaf, Monitor, Moon, Search, Snowflake, Sun, SunMedium, User, Wifi } from 'lucide-react';
import { Menu, MenuItem, MenuSeparator } from './Menu';
import { RmMark } from './RmMark';
import { navLinks } from '@/data/apps';
import { profile } from '@/data/profile';
import { contacts } from '@/data/contacts';
import { useWindowStore } from '@/store/windows';
import { useThemeStore, type ThemeMode } from '@/store/theme';
import { useUiStore } from '@/store/ui';
import { useNow } from '@/hooks/useNow';
import { downloadResume, openFinder, openLink, openNodeById } from '@/lib/actions';
import { formatMenuBarDate } from '@/utils/date';
import { resolveSeason } from '@/features/seasonal/season';
import type { Season, WindowKey } from '@/types';

const open = (key: WindowKey) => useWindowStore.getState().openWindow(key);

const NAV_ACTIONS: Record<string, () => void> = {
  projects: () => openFinder('work'),
  about: () => openNodeById('about:txt'),
  experience: () => openFinder('experience'),
  skills: () => open('terminal'),
  contact: () => open('contact'),
  resume: () => open('resume'),
};

/** Restarts the "computer": clears the session flag so the full boot screen plays again. */
function restart() {
  try {
    sessionStorage.removeItem('macfolio:booted');
  } catch {
    /* storage unavailable */
  }
  window.location.reload();
}

function LogoMenu() {
  const telegram = contacts.find((c) => c.id === 'telegram');
  const setSpotlight = useUiStore((s) => s.setSpotlight);
  const setLocked = useUiStore((s) => s.setLocked);
  return (
    <Menu label="Portfolio menu" triggerClassName="icon px-2" trigger={<RmMark tight className="h-[14px] w-[19px]" strokeWidth={4.6} />}>
      {(close) => (
        <>
          <MenuItem close={close} onSelect={() => open('about')}>
            About This Portfolio
          </MenuItem>
          <MenuSeparator />
          <MenuItem close={close} onSelect={() => setSpotlight(true)} shortcut="⌘K">
            Spotlight Search…
          </MenuItem>
          <MenuItem close={close} onSelect={() => open('resume')}>
            Open Resume
          </MenuItem>
          <MenuItem close={close} onSelect={downloadResume}>
            {profile.cv.url ? 'Download Resume (PDF)' : 'Save Resume as PDF…'}
          </MenuItem>
          <MenuSeparator />
          <MenuItem close={close} onSelect={() => openLink(profile.github.url)}>
            GitHub Profile ↗
          </MenuItem>
          {telegram && (
            <MenuItem close={close} onSelect={() => openLink(telegram.href)}>
              Message on Telegram ↗
            </MenuItem>
          )}
          <MenuSeparator />
          <MenuItem close={close} onSelect={() => setLocked(true)}>
            Lock Screen
          </MenuItem>
          <MenuItem close={close} onSelect={restart}>
            Restart…
          </MenuItem>
        </>
      )}
    </Menu>
  );
}

const MODES: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'Auto (system)', icon: Monitor },
];

function ThemeMenu() {
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  return (
    <Menu
      label="Appearance"
      title="Appearance"
      align="right"
      triggerClassName="icon"
      trigger={
        <>
          <Moon className="hidden size-4 dark:block" strokeWidth={2} />
          <SunMedium className="size-4 dark:hidden" strokeWidth={2} />
        </>
      }
      panelClassName="min-w-44"
    >
      {(close) => (
        <>
          <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold opacity-50">Appearance</p>
          {MODES.map((m) => (
            <MenuItem key={m.id} close={close} onSelect={() => setMode(m.id)} checked={mode === m.id}>
              {m.label}
            </MenuItem>
          ))}
        </>
      )}
    </Menu>
  );
}

const SEASON_ICON: Record<Season, typeof Sun> = { winter: Snowflake, spring: Flower2, summer: Sun, autumn: Leaf };
const SEASON_EFFECT: Record<Season, string> = {
  winter: 'Snowfall',
  spring: 'Falling petals',
  summer: 'Summer light',
  autumn: 'Falling leaves',
};
const season = resolveSeason();

function SeasonToggle() {
  const effects = useUiStore((s) => s.effects);
  const setEffects = useUiStore((s) => s.setEffects);
  const Icon = SEASON_ICON[season];
  const label = `${SEASON_EFFECT[season]}: ${effects ? 'on' : 'off'}`;
  return (
    <button type="button" className="icon" aria-pressed={effects} aria-label={label} title={label} onClick={() => setEffects(!effects)}>
      <Icon className={effects ? 'size-4' : 'size-4 opacity-40'} strokeWidth={2} />
    </button>
  );
}

function Clock() {
  const now = useNow();
  return (
    <time dateTime={now.toISOString()} className="px-1.5 whitespace-nowrap tabular-nums">
      {formatMenuBarDate(now)}
    </time>
  );
}

/** The macOS menu bar (hidden on phones, which get an iOS status bar). */
export function Navbar() {
  const setSpotlight = useUiStore((s) => s.setSpotlight);
  return (
    <nav className="menubar" aria-label="Menu bar">
      <div className="flex min-w-0 items-center gap-0.5">
        <LogoMenu />
        <p className="px-1.5 font-bold whitespace-nowrap">{profile.displayName}’s Portfolio</p>
        <ul className="flex items-center gap-0.5 max-md:hidden">
          {navLinks.map((link) => (
            <li key={link.id} className={link.wideOnly ? 'max-lg:hidden' : undefined}>
              <button type="button" className="menubar-link" onClick={NAV_ACTIONS[link.id]}>
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <SeasonToggle />
        <span className="icon max-md:hidden" title="Connected" aria-hidden="true">
          <Wifi className="size-4" strokeWidth={2} />
        </span>
        <button type="button" className="icon" aria-label="Spotlight Search (⌘K)" title="Spotlight Search (⌘K)" onClick={() => setSpotlight(true)}>
          <Search className="size-4" strokeWidth={2} />
        </button>
        <button type="button" className="icon" aria-label="About me" title="About me" onClick={() => openNodeById('about:txt')}>
          <User className="size-4" strokeWidth={2} />
        </button>
        <ThemeMenu />
        <Clock />
      </div>
    </nav>
  );
}
