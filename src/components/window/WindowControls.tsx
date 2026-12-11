import type { WindowKey } from '@/types';
import { useWindowStore } from '@/store/windows';

/** Close · minimize · zoom — the "traffic lights" (glyphs appear on hover, like macOS). */
export function WindowControls({ id, canMaximize = true }: { id: WindowKey; canMaximize?: boolean }) {
  const close = useWindowStore((s) => s.closeWindow);
  const minimize = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximize = useWindowStore((s) => s.toggleMaximize);
  const maximized = useWindowStore((s) => s.windows[id].isMaximized);

  return (
    <div className="traffic">
      <button type="button" className="close" aria-label="Close window" title="Close" onClick={() => close(id)}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.2 3.2l5.6 5.6M8.8 3.2L3.2 8.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <button type="button" className="minimize" aria-label="Minimize window" title="Minimize" onClick={() => minimize(id)}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.6 6h6.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        className="maximize"
        aria-label={maximized ? 'Restore window size' : 'Zoom window'}
        title={maximized ? 'Restore' : 'Zoom'}
        disabled={!canMaximize}
        onClick={() => toggleMaximize(id)}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 3h4.6L3 7.6zM9 9H4.4L9 4.4z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
