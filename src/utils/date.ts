import type { YearMonth } from '@/types';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const toYearMonth = (date: Date = new Date()): YearMonth => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
});

/**
 * Number of calendar months an employment spans, counting both the first and
 * the last month (e.g. October 2024 — February 2025 = 5 months).
 * `end = null` means "present" and resolves to the current month.
 */
export function countCalendarMonths(start: YearMonth, end: YearMonth | null, now: Date = new Date()): number {
  const to = end ?? toYearMonth(now);
  const months = (to.year - start.year) * 12 + (to.month - start.month) + 1;
  return Math.max(months, 1);
}

/** "5 months", "1 year", "1 year 3 months". */
export function formatMonths(total: number): string {
  const years = Math.floor(total / 12);
  const months = total % 12;
  const y = years ? `${years} ${years === 1 ? 'year' : 'years'}` : '';
  const m = months ? `${months} ${months === 1 ? 'month' : 'months'}` : '';
  return [y, m].filter(Boolean).join(' ');
}

export const formatYearMonth = (ym: YearMonth, style: 'short' | 'long' = 'short'): string =>
  `${(style === 'short' ? MONTHS_SHORT : MONTHS_LONG)[ym.month - 1]} ${ym.year}`;

/** "Oct 2024 — Feb 2025" or "Jan 2026 — Present". */
export const formatPeriod = (start: YearMonth, end: YearMonth | null): string =>
  `${formatYearMonth(start)} — ${end ? formatYearMonth(end) : 'Present'}`;

/** Full years between a birth month and now. */
export function ageFrom(birth: YearMonth, now: Date = new Date()): number {
  const current = toYearMonth(now);
  let age = current.year - birth.year;
  if (current.month < birth.month) age -= 1;
  return age;
}

/** macOS menu-bar clock: "Fri Dec 11 6:16 PM". */
export function formatMenuBarDate(d: Date): string {
  return `${WEEKDAYS_SHORT[d.getDay()]} ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} ${formatTime(d)}`;
}

/** "6:16 PM" */
export function formatTime(d: Date, withPeriod = true): string {
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return withPeriod ? `${h}:${m} ${d.getHours() < 12 ? 'AM' : 'PM'}` : `${h}:${m}`;
}

/** Lock-screen date: "Friday, December 11". */
export function formatLongDate(d: Date): string {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(d);
  return `${weekday}, ${MONTHS_LONG[d.getMonth()]} ${d.getDate()}`;
}

/** "3 days ago", "2 months ago". */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const minutes = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (minutes < 60) return rtf.format(-minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, 'hour');
  const days = Math.round(hours / 24);
  if (days < 30) return rtf.format(-days, 'day');
  const months = Math.round(days / 30);
  if (months < 12) return rtf.format(-months, 'month');
  return rtf.format(-Math.round(months / 12), 'year');
}
