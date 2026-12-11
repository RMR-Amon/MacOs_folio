import { BatteryFull, Search, Signal, Wifi } from 'lucide-react';
import { icons } from '@/data/icons';
import { profile } from '@/data/profile';
import { useWindowStore } from '@/store/windows';
import { useUiStore } from '@/store/ui';
import { useNow } from '@/hooks/useNow';
import { openFinder, openLink } from '@/lib/actions';
import { formatTime } from '@/utils/date';

/** iOS-style status bar (phones only). */
export function MobileNavbar() {
  const now = useNow();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[6000] flex h-12 items-center justify-between px-7 text-[15px] font-semibold text-black dark:text-white">
      <time dateTime={now.toISOString()} className="tabular-nums">
        {formatTime(now, false)}
      </time>
      <span className="absolute top-2 left-1/2 h-[1.85rem] w-[6.6rem] -translate-x-1/2 rounded-full bg-black" aria-hidden="true" />
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <Signal className="size-4" strokeWidth={2.5} />
        <Wifi className="size-4" strokeWidth={2.5} />
        <BatteryFull className="size-6" strokeWidth={1.8} />
      </span>
    </div>
  );
}

/** Home-screen apps that aren't in the phone dock. */
export function MobileHome() {
  const openWindow = useWindowStore((s) => s.openWindow);
  const setSpotlight = useUiStore((s) => s.setSpotlight);

  const apps = [
    { id: 'resume', name: 'Resume', icon: icons.resume, run: () => openWindow('resume') },
    { id: 'terminal', name: 'Skills', icon: icons.terminal, run: () => openWindow('terminal') },
    { id: 'about', name: 'About me', icon: icons.folder, run: () => openFinder('about') },
    { id: 'github', name: 'GitHub', icon: icons.repo, run: () => openLink(profile.github.url) },
  ];

  return (
    <>
      <ul aria-label="Home screen" className="absolute inset-x-0 top-16 z-[3] grid grid-cols-4 gap-y-5 px-5">
        {apps.map((app) => (
          <li key={app.id}>
            <button type="button" onClick={app.run} className="mx-auto flex w-[4.5rem] flex-col items-center gap-1.5 active:opacity-70">
              <img src={app.icon} alt="" className="size-[3.6rem]" draggable={false} />
              <span className="text-xs font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">{app.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setSpotlight(true)}
        className="absolute bottom-[7.4rem] left-1/2 z-[3] flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/30 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md active:bg-white/40 dark:bg-white/15"
      >
        <Search className="size-3" strokeWidth={3} aria-hidden="true" />
        Search
      </button>
    </>
  );
}
