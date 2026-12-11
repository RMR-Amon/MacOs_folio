import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import type { WindowKey } from '@/types';
import { dockApps, type DockApp } from '@/data/apps';
import { icons } from '@/data/icons';
import { useWindowStore } from '@/store/windows';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { activateApp } from '@/lib/actions';

/** Documents minimize into their own tiles at the right end of the dock, like macOS. */
const DOC_WINDOWS = ['txtfile', 'imgfile', 'about'] as const;
const DOC_TILE: Record<(typeof DOC_WINDOWS)[number], { icon: string; name: string }> = {
  txtfile: { icon: icons.txt, name: 'Document' },
  imgfile: { icon: icons.image, name: 'Preview' },
  about: { icon: icons.finder, name: 'About This Portfolio' },
};

function DockTile({ id, name, icon, running, onClick }: { id: string; name: string; icon: string; running?: boolean; onClick: () => void }) {
  return (
    <div className="dock-item">
      <button type="button" className="dock-icon" data-dock-id={id} aria-label={running ? `${name} (open)` : name} onClick={onClick}>
        <img src={icon} alt="" draggable={false} />
      </button>
      <span className="dock-tooltip" aria-hidden="true">
        {name}
      </span>
      {running && <span className="dock-dot" aria-hidden="true" />}
    </div>
  );
}

export function Dock() {
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const windows = useWindowStore((s) => s.windows);
  const openWindow = useWindowStore((s) => s.openWindow);

  const apps = dockApps.filter((a) => !isMobile || a.showOnMobile);
  const main = apps.filter((a) => a.id !== 'trash');
  const trash = apps.find((a) => a.id === 'trash');
  const minimizedDocs = isMobile ? [] : DOC_WINDOWS.filter((k) => windows[k].isOpen && windows[k].isMinimized);
  const isRunning = (app: DockApp) => app.id !== 'trash' && windows[app.window as WindowKey].isOpen;

  // Magnification: icons near the cursor grow and lift.
  useGSAP(
    () => {
      const dock = ref.current;
      if (!dock || isMobile || reduced || !window.matchMedia('(hover: hover)').matches) return;
      const tiles = dock.querySelectorAll<HTMLElement>('.dock-icon');

      const onMove = (e: globalThis.MouseEvent) => {
        const { left } = dock.getBoundingClientRect();
        const mouseX = e.clientX - left;
        tiles.forEach((tile) => {
          const { left: l, width: w } = tile.getBoundingClientRect();
          const distance = Math.abs(mouseX - (l - left + w / 2));
          const intensity = Math.exp(-(distance ** 2.5) / 20000);
          gsap.to(tile, { scale: 1 + 0.25 * intensity, y: -15 * intensity, duration: 0.2, ease: 'power1.out' });
        });
      };
      const onLeave = () => tiles.forEach((tile) => gsap.to(tile, { scale: 1, y: 0, duration: 0.3, ease: 'power1.out' }));

      dock.addEventListener('mousemove', onMove);
      dock.addEventListener('mouseleave', onLeave);
      return () => {
        dock.removeEventListener('mousemove', onMove);
        dock.removeEventListener('mouseleave', onLeave);
      };
    },
    { dependencies: [isMobile, reduced, minimizedDocs.length], scope: ref, revertOnUpdate: true },
  );

  return (
    <section id="dock" aria-label="Dock">
      <div ref={ref} className="dock-container">
        {main.map((app) => (
          <DockTile key={app.id} id={app.id} name={app.name} icon={app.icon} running={isRunning(app)} onClick={() => activateApp(app.id)} />
        ))}
        {!isMobile && (trash || minimizedDocs.length > 0) && <span className="dock-sep" aria-hidden="true" />}
        {minimizedDocs.map((k) => (
          <DockTile key={k} id={`win:${k}`} name={DOC_TILE[k].name} icon={DOC_TILE[k].icon} onClick={() => openWindow(k)} />
        ))}
        {trash && <DockTile id={trash.id} name={trash.name} icon={trash.icon} onClick={() => activateApp('trash')} />}
      </div>
    </section>
  );
}
