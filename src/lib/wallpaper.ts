import light from '@/assets/wallpapers/light.webp';
import dark from '@/assets/wallpapers/dark.webp';
import lightMobile from '@/assets/wallpapers/light-mobile.webp';
import darkMobile from '@/assets/wallpapers/dark-mobile.webp';

/** The wallpaper the visitor sees first — the boot screen waits for it (index.css shows it). */
export function currentWallpaper(isDark: boolean, isMobile: boolean): string {
  if (isMobile) return isDark ? darkMobile : lightMobile;
  return isDark ? dark : light;
}
