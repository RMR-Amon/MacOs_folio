import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowRight } from 'lucide-react';
import { Wallpaper } from './Wallpaper';
import { useUiStore } from '@/store/ui';
import { useNow } from '@/hooks/useNow';
import { prefersReducedMotion } from '@/hooks/useMediaQuery';
import { profile } from '@/data/profile';
import { avatar } from '@/data/photos';
import { formatLongDate, formatTime } from '@/utils/date';

function Lock() {
  const setLocked = useUiStore((s) => s.setLocked);
  const now = useNow();
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);

  const unlock = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (prefersReducedMotion() || !ref.current) return setLocked(false);
    gsap.to(ref.current, { opacity: 0, scale: 1.04, duration: 0.45, ease: 'power2.in', onComplete: () => setLocked(false) });
  };

  useEffect(() => {
    buttonRef.current?.focus();
    if (ref.current && !prefersReducedMotion()) gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
  }, []);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Lock screen"
      className="fixed inset-0 z-[9000] overflow-hidden text-white select-none"
      onClick={unlock}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') unlock();
      }}
    >
      <Wallpaper className="absolute" />
      <div className="absolute inset-0 bg-black/20 backdrop-blur-2xl" />
      <div className="relative flex h-full flex-col items-center justify-between py-[9vh] drop-shadow-[0_2px_12px_rgb(0_0_0/0.3)]">
        <div className="text-center">
          <p className="text-xl font-semibold opacity-90 max-sm:text-lg">{formatLongDate(now)}</p>
          <p className="font-georama text-[7.5rem] leading-none font-semibold tabular-nums max-sm:text-[5.5rem]">{formatTime(now, false)}</p>
        </div>
        <div className="flex flex-col items-center gap-3">
          <img src={avatar.thumb} alt="" className="size-16 rounded-full object-cover ring-2 ring-white/40" style={{ objectPosition: avatar.position }} />
          <p className="text-sm font-semibold">{profile.fullName}</p>
          <button
            ref={buttonRef}
            type="button"
            onClick={unlock}
            className="flex items-center gap-2 rounded-full bg-white/20 py-1.5 pr-2 pl-4 text-xs backdrop-blur transition hover:bg-white/30"
          >
            Click to unlock
            <span className="grid size-5 place-items-center rounded-full bg-white/30">
              <ArrowRight className="size-3" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/** macOS-style lock screen (logo menu → Lock Screen). */
export function LockScreen() {
  const locked = useUiStore((s) => s.locked);
  return locked ? <Lock /> : null;
}
