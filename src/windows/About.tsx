import { WindowFrame } from '@/components/window/WindowFrame';
import { RmMark } from '@/components/RmMark';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { experience } from '@/data/experience';
import { useWindowStore } from '@/store/windows';
import { openFinder } from '@/lib/actions';
import { formatYearMonth } from '@/utils/date';

const SPECS: Array<[string, string]> = [
  ['Developer', profile.fullName],
  ['Role', profile.role],
  ['Based in', profile.location],
  ['Coding since', formatYearMonth(profile.codingSince, 'long')],
  ['Projects', `${projects.length} on GitHub`],
  ['Experience', `${experience.length} roles`],
  ['Built with', 'React · TypeScript · GSAP · Tailwind'],
];

/** "About This Mac" — for the portfolio. */
export function AboutWindow() {
  const openWindow = useWindowStore((s) => s.openWindow);
  return (
    <WindowFrame id="about" label="About This Portfolio" className="w-[23rem]" headerClassName="border-b-0 bg-transparent dark:bg-transparent" canMaximize={false}>
      <div className="flex flex-col items-center px-7 pt-1 pb-7 text-center">
        <span className="grid size-24 place-items-center rounded-[1.6rem] bg-gradient-to-b from-[#2b2d42] to-black text-white shadow-lg ring-1 ring-black/10 dark:ring-white/15">
          <RmMark className="size-16" strokeWidth={3.6} />
        </span>
        <h2 className="mt-5 text-xl font-bold">{profile.displayName}’s Portfolio</h2>
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">macOS-style edition</p>

        <dl className="mt-5 grid w-full grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-left text-xs">
          {SPECS.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-right font-semibold">{k}</dt>
              <dd className="text-gray-600 dark:text-gray-300">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => openFinder('about')}
            className="rounded-md bg-white px-3 py-1 text-[13px] shadow-sm ring-1 ring-black/10 hover:bg-gray-50 dark:bg-white/15 dark:ring-white/10 dark:hover:bg-white/20"
          >
            More Info…
          </button>
          <button
            type="button"
            onClick={() => openWindow('resume')}
            className="rounded-md bg-[#0a84ff] px-3 py-1 text-[13px] text-white shadow-sm hover:bg-[#0071e3]"
          >
            Resume
          </button>
        </div>
        <p className="mt-6 text-[10px] leading-snug text-gray-400">
          ™ and © {new Date().getFullYear()} {profile.fullName}.
          <br />
          Inspired by macOS. Not affiliated with Apple Inc.
        </p>
      </div>
    </WindowFrame>
  );
}
