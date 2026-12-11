import { cn } from '@/utils/cn';

interface RmMarkProps {
  className?: string;
  strokeWidth?: number;
  /** Crop the empty margin around the letters (menu bar). */
  tight?: boolean;
}

/** The "RM" monogram — used in the menu bar, boot screen and About window. */
export function RmMark({ className, strokeWidth = 4.2, tight = false }: RmMarkProps) {
  return (
    <svg
      viewBox={tight ? '14 16 42 32' : '0 0 64 64'}
      className={cn('shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 44V20h11a7 7 0 0 1 0 14H18m11 0 6 10M38 44V20l7 12 7-12v24" />
    </svg>
  );
}
