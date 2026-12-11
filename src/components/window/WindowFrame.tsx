import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { ChevronLeft } from 'lucide-react';
import type { WindowKey } from '@/types';
import { selectFocused, useWindowStore } from '@/store/windows';
import { prefersReducedMotion, useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';
import { WindowControls } from './WindowControls';
import { clampToViewport, dragBounds, MENUBAR_HEIGHT, minimizeDelta, placeWindow, zoomedSize } from './layout';

export interface WindowFrameProps {
  id: WindowKey;
  /** Accessible name of the window. */
  label: string;
  /** Centred title in the title bar. */
  title?: ReactNode;
  /** Extra title-bar content after the traffic lights. */
  toolbar?: ReactNode;
  /** Size classes of the desktop window. */
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  canMaximize?: boolean;
  /** Phone layout (full-screen sheet with a back button). */
  mobileTitle?: string;
  backLabel?: string;
  /** Back button on phones — closes the window by default. */
  onBack?: () => void;
  mobileToolbar?: ReactNode;
  mobileBodyClassName?: string;
  children: ReactNode;
}

type Phase = 'closed' | 'open' | 'minimized';

const getXY = (el: HTMLElement) => ({ x: Number(gsap.getProperty(el, 'x')), y: Number(gsap.getProperty(el, 'y')) });

/**
 * A desktop window (draggable by its title bar, with open / close / minimize /
 * zoom animations) — or, on phones, a full-screen sheet. The content mounts the
 * first time the window opens and then stays mounted, so state survives closing.
 */
export function WindowFrame(props: WindowFrameProps) {
  const isOpen = useWindowStore((s) => s.windows[props.id].isOpen);
  const isMobile = useIsMobile();
  const [mounted, setMounted] = useState(isOpen);
  if (isOpen && !mounted) setMounted(true);
  if (!mounted) return null;
  return isMobile ? <MobileWindow {...props} /> : <DesktopWindow {...props} />;
}

function DesktopWindow({ id, label, title, toolbar, className, headerClassName, bodyClassName, canMaximize = true, children }: WindowFrameProps) {
  const w = useWindowStore((s) => s.windows[id]);
  const focused = useWindowStore((s) => selectFocused(s) === id);
  const focus = useWindowStore((s) => s.focusWindow);
  const toggleMaximize = useWindowStore((s) => s.toggleMaximize);

  const shellRef = useRef<HTMLElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const phase = useRef<Phase | null>(null);
  const placed = useRef(false);
  const drag = useRef<Draggable | null>(null);
  /** Position and size before zooming — restored by the green button. */
  const restore = useRef<{ x: number; y: number; width: number; height: number } | null>(null);

  // Drag by the title bar (buttons and inputs in it stay clickable).
  useEffect(() => {
    const shell = shellRef.current;
    const header = headerRef.current;
    if (!shell || !header) return;
    const [instance] = Draggable.create(shell, {
      type: 'x,y',
      trigger: header,
      dragClickables: false,
      zIndexBoost: false,
      allowContextMenu: true,
      onPress: () => drag.current?.applyBounds(dragBounds(shell.offsetWidth)),
    });
    drag.current = instance;
    if (restore.current) instance.disable();
    return () => {
      instance.kill();
      drag.current = null;
    };
  }, []);

  // Open / close / minimize.
  useLayoutEffect(() => {
    const shell = shellRef.current;
    const win = winRef.current;
    if (!shell || !win) return;
    const next: Phase = !w.isOpen ? 'closed' : w.isMinimized ? 'minimized' : 'open';
    const prev = phase.current;
    if (next === prev) return;
    phase.current = next;

    const reduced = prefersReducedMotion();
    gsap.killTweensOf(win, 'x,y,scale,opacity');
    const hide = () => {
      shell.style.display = 'none';
      gsap.set(win, { x: 0, y: 0, scale: 1, opacity: 1 });
    };

    if (next === 'open') {
      shell.style.display = '';
      if (!placed.current) {
        gsap.set(shell, placeWindow(id, win.offsetWidth, win.offsetHeight));
        placed.current = true;
      } else if (!restore.current) {
        const { x, y } = getXY(shell);
        gsap.set(shell, clampToViewport(x, y, win.offsetWidth, win.offsetHeight));
      }
      if (reduced) {
        gsap.set(win, { x: 0, y: 0, scale: 1, opacity: 1 });
      } else if (prev === 'minimized') {
        const d = minimizeDelta(id, win);
        gsap.fromTo(win, { x: d.x, y: d.y, scale: 0.1, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out' });
      } else {
        gsap.fromTo(win, { scale: 0.8, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
      }
      return;
    }

    if (prev !== 'open' || reduced) {
      hide();
    } else if (next === 'minimized') {
      const d = minimizeDelta(id, win);
      gsap.to(win, { x: d.x, y: d.y, scale: 0.1, opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: hide });
    } else {
      gsap.to(win, { scale: 0.92, opacity: 0, duration: 0.16, ease: 'power2.in', onComplete: hide });
    }
  }, [id, w.isOpen, w.isMinimized]);

  // Zoom (green button / double-click on the title bar).
  useLayoutEffect(() => {
    const shell = shellRef.current;
    const win = winRef.current;
    if (!shell || !win) return;
    const duration = w.isOpen && !w.isMinimized && !prefersReducedMotion() ? 0.38 : 0;
    const ease = 'power3.inOut';
    if (w.isMaximized && !restore.current) {
      restore.current = { ...getXY(shell), width: win.offsetWidth, height: win.offsetHeight };
      gsap.set(win, { width: win.offsetWidth, height: win.offsetHeight, maxWidth: 'none', maxHeight: 'none' });
      gsap.to(shell, { x: 0, y: MENUBAR_HEIGHT, duration, ease });
      gsap.to(win, { ...zoomedSize(), duration, ease });
      drag.current?.disable();
    } else if (!w.isMaximized && restore.current) {
      const r = restore.current;
      restore.current = null;
      gsap.to(shell, { ...clampToViewport(r.x, r.y, r.width, r.height), duration, ease });
      gsap.to(win, {
        width: r.width,
        height: r.height,
        duration,
        ease,
        onComplete: () => gsap.set(win, { clearProps: 'width,height,maxWidth,maxHeight' }),
      });
      drag.current?.enable();
    }
  }, [w.isMaximized, w.isOpen, w.isMinimized]);

  // Keep windows reachable when the browser window is resized.
  useEffect(() => {
    const onResize = () => {
      const shell = shellRef.current;
      const win = winRef.current;
      if (!shell || !win || phase.current !== 'open') return;
      if (restore.current) {
        gsap.set(shell, { x: 0, y: MENUBAR_HEIGHT });
        gsap.set(win, zoomedSize());
        return;
      }
      const b = dragBounds(win.offsetWidth);
      const { x, y } = getXY(shell);
      gsap.set(shell, { x: Math.min(Math.max(x, b.minX), b.maxX), y: Math.min(Math.max(y, b.minY), b.maxY) });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const onHeaderDoubleClick = (e: MouseEvent) => {
    if (!canMaximize || (e.target as HTMLElement).closest('button, input, a, select, textarea, label, [role="tab"]')) return;
    toggleMaximize(id);
  };

  return (
    <section ref={shellRef} className="window-shell" style={{ zIndex: w.zIndex }} aria-label={label} onPointerDownCapture={() => focus(id)}>
      <div ref={winRef} className={cn('window', className)} data-focused={focused}>
        <div ref={headerRef} className={cn('window-header', headerClassName)} onDoubleClick={onHeaderDoubleClick}>
          <WindowControls id={id} canMaximize={canMaximize} />
          {title !== undefined && <h2 className="window-title">{title}</h2>}
          {toolbar}
        </div>
        <div className={cn('window-body', bodyClassName)}>{children}</div>
      </div>
    </section>
  );
}

function MobileWindow({ id, label, title, mobileTitle, backLabel, onBack, mobileToolbar, bodyClassName, mobileBodyClassName, children }: WindowFrameProps) {
  const w = useWindowStore((s) => s.windows[id]);
  const close = useWindowStore((s) => s.closeWindow);
  const ref = useRef<HTMLElement>(null);
  const shownRef = useRef<boolean | null>(null);
  const shown = w.isOpen && !w.isMinimized;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || shownRef.current === shown) return;
    const was = shownRef.current;
    shownRef.current = shown;
    const reduced = prefersReducedMotion();
    gsap.killTweensOf(el);
    if (shown) {
      el.style.display = '';
      if (!reduced) gsap.fromTo(el, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' });
    } else if (was && !reduced) {
      gsap.to(el, {
        y: 48,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          el.style.display = 'none';
        },
      });
    } else {
      el.style.display = 'none';
    }
  }, [shown]);

  const heading = mobileTitle ?? (typeof title === 'string' ? title : label);

  return (
    <section ref={ref} className="mobile-window" style={{ zIndex: w.zIndex }} aria-label={label}>
      <header className="relative flex h-11 shrink-0 items-center border-b border-gray-200 px-1.5 dark:border-white/10">
        <button
          type="button"
          className="flex min-w-0 items-center rounded-md py-1 pr-2 text-[15px] text-[#0a84ff] active:opacity-50"
          onClick={onBack ?? (() => close(id))}
        >
          <ChevronLeft className="size-6 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span className="max-w-[6.5rem] truncate">{backLabel ?? 'Go Back'}</span>
        </button>
        <h2 className="pointer-events-none absolute inset-x-28 truncate text-center text-[15px] font-semibold">{heading}</h2>
        {mobileToolbar && <div className="ml-auto flex items-center gap-1 pr-1.5">{mobileToolbar}</div>}
      </header>
      <div className={cn('mobile-window-body', mobileBodyClassName ?? bodyClassName)}>{children}</div>
    </section>
  );
}
