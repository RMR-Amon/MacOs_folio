import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { useClickOutside } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';

interface MenuProps {
  /** Accessible name of the trigger button. */
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  align?: 'left' | 'right';
  panelClassName?: string;
  title?: string;
  children: (close: () => void) => ReactNode;
}

/** A macOS-style drop-down menu anchored to a menu-bar item. */
export function Menu({ label, trigger, triggerClassName, align = 'left', panelClassName, title, children }: MenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  return (
    <div ref={ref} className="relative flex">
      <button
        type="button"
        className={triggerClassName}
        aria-label={label}
        title={title}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-open={open}
        onClick={() => setOpen((o) => !o)}
      >
        {trigger}
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} className={cn('menu-panel', align === 'right' ? 'right-0' : 'left-0', panelClassName)}>
          {children(close)}
        </div>
      )}
    </div>
  );
}

interface MenuItemProps {
  close: () => void;
  onSelect: () => void;
  children: ReactNode;
  shortcut?: string;
  icon?: ReactNode;
  /** Radio-style item (e.g. appearance). */
  checked?: boolean;
}

export function MenuItem({ close, onSelect, children, shortcut, icon, checked }: MenuItemProps) {
  const radio = checked !== undefined;
  return (
    <button
      type="button"
      role={radio ? 'menuitemradio' : 'menuitem'}
      aria-checked={radio ? checked : undefined}
      className="menu-item"
      onClick={() => {
        close();
        onSelect();
      }}
    >
      {radio && <Check className={cn('size-3.5', !checked && 'invisible')} strokeWidth={2.5} aria-hidden="true" />}
      {icon}
      <span className="truncate">{children}</span>
      {shortcut && <span className="shortcut">{shortcut}</span>}
    </button>
  );
}

export const MenuSeparator = () => <div role="separator" className="menu-sep" />;
