import { useEffect } from 'react';
import { Wallpaper } from '@/components/Wallpaper';
import { currentWallpaper } from '@/lib/wallpaper';
import { Navbar } from '@/components/Navbar';
import { Welcome } from '@/components/Welcome';
import { SeasonalEffects } from '@/components/SeasonalEffects';
import { Desktop } from '@/components/Desktop';
import { Dock } from '@/components/Dock';
import { MobileHome, MobileNavbar } from '@/components/MobileHome';
import { Spotlight } from '@/components/Spotlight';
import { LockScreen } from '@/components/LockScreen';
import { ResumeDocument } from '@/components/ResumeDocument';
import { Windows } from '@/windows';
import { useIsMobile, isMobileNow } from '@/hooks/useMediaQuery';
import { useUiStore } from '@/store/ui';

/** Hides the boot screen once the wallpaper and fonts are ready (and the progress bar has run). */
function useBootScreen() {
  useEffect(() => {
    const boot = document.getElementById('boot');
    if (!boot) return;
    let cancelled = false;
    const root = document.documentElement;
    const minimum = root.classList.contains('booted') ? 350 : 1150;

    const wallpaper = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = img.onerror = () => resolve();
      img.src = currentWallpaper(root.classList.contains('dark'), isMobileNow());
    });
    const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 4000));

    void Promise.race([Promise.all([wallpaper, fonts]), timeout]).then(() => {
      window.setTimeout(
        () => {
          if (cancelled) return;
          boot.classList.add('is-done');
          try {
            sessionStorage.setItem('macfolio:booted', '1');
          } catch {
            /* storage unavailable */
          }
          window.setTimeout(() => boot.remove(), 700);
        },
        Math.max(0, minimum - performance.now()),
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);
}

/** ⌘K / Ctrl+K toggles Spotlight anywhere. */
function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const ui = useUiStore.getState();
        if (!ui.locked) ui.setSpotlight(!ui.spotlight);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export default function App() {
  const isMobile = useIsMobile();
  useBootScreen();
  useShortcuts();

  return (
    <>
      <main id="desktop">
        <Wallpaper />
        <Navbar />
        {isMobile && <MobileNavbar />}
        <Welcome />
        <SeasonalEffects />
        {isMobile ? <MobileHome /> : <Desktop />}
        <Windows />
        <Dock />
      </main>
      <Spotlight />
      <LockScreen />
      <div id="print-resume" aria-hidden="true">
        <ResumeDocument eager />
      </div>
    </>
  );
}
