import { useRef } from 'react';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { useGSAP } from '@gsap/react';
import { featuredFolders } from '@/data/filesystem';
import { icons } from '@/data/icons';
import { openFinder } from '@/lib/actions';

/** Featured projects as folders on the desktop — click to open, drag to rearrange. */
export function Desktop() {
  const ref = useRef<HTMLDivElement>(null);
  /** Set when a press turned into a drag, so the click that follows is ignored. */
  const dragged = useRef(false);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>('.desktop-item');
      const instances = Draggable.create(items, {
        type: 'x,y',
        bounds: ref.current,
        dragClickables: true,
        zIndexBoost: true,
        minimumMovement: 4,
        onPress: () => {
          dragged.current = false;
        },
        onDragStart: () => {
          dragged.current = true;
        },
      });
      return () => instances.forEach((d) => d.kill());
    },
    { scope: ref },
  );

  return (
    <div ref={ref} id="home" className="pointer-events-none absolute inset-x-0 top-9 bottom-28">
      <ul aria-label="Desktop">
        {featuredFolders.map((folder, i) => (
          <li key={folder.id} className="desktop-item pointer-events-auto" style={{ top: `${1.25 + i * 7.5}rem`, left: '1.25rem' }}>
            <button
              type="button"
              onClick={() => {
                if (dragged.current) {
                  dragged.current = false;
                  return;
                }
                openFinder(folder.id);
              }}
            >
              <img src={icons.folder} alt="" draggable={false} />
              <p>{folder.name}</p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
