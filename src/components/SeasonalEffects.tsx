import { useEffect, useRef } from 'react';
import { useUiStore } from '@/store/ui';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { createSeasonEngine } from '@/features/seasonal/engine';
import { resolveSeason } from '@/features/seasonal/season';

const season = resolveSeason();

/**
 * Seasonal ambience over the wallpaper (ported from the original portfolio):
 * snow in winter, petals in spring, light motes in summer, leaves in autumn.
 * Off for visitors who prefer reduced motion; toggled from the menu bar.
 */
export function SeasonalEffects() {
  const effects = useUiStore((s) => s.effects);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  const active = effects && !reduced;

  useEffect(() => {
    if (!active || !ref.current) return;
    const engine = createSeasonEngine(ref.current, season);
    return () => engine.destroy();
  }, [active]);

  if (!active) return null;
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[2] [animation:fade-in_1.2s_ease]" aria-hidden="true" />;
}
