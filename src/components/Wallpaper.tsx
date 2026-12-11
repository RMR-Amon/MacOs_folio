import { cn } from '@/utils/cn';

/**
 * Dynamic wallpaper: a light and a dark layer that cross-fade with the
 * appearance (the images themselves are set in index.css, per breakpoint).
 */
export function Wallpaper({ className }: { className?: string }) {
  return (
    <div className={cn('wallpaper', className)} aria-hidden="true">
      <div className="wp-light" />
      <div className="wp-dark" />
    </div>
  );
}
