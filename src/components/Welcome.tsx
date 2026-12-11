import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { profile } from '@/data/profile';

/** Variable-font weight range of each line — the letters "swell" under the cursor. */
const WEIGHTS = {
  subtitle: { min: 100, max: 400, base: 100 },
  title: { min: 400, max: 900, base: 400 },
} as const;

type Line = keyof typeof WEIGHTS;

function letters(text: string, className: string, weight: number) {
  return [...text].map((ch, i) => (
    <span key={i} className={className} style={{ fontVariationSettings: `'wght' ${weight}` }}>
      {ch === ' ' ? ' ' : ch}
    </span>
  ));
}

function setupHover(container: HTMLElement | null, line: Line) {
  if (!container) return () => {};
  const spans = container.querySelectorAll<HTMLSpanElement>('span[style]');
  const { min, max, base } = WEIGHTS[line];

  const animate = (el: HTMLElement, weight: number, duration = 0.25) =>
    gsap.to(el, { duration, ease: 'power2.out', fontVariationSettings: `'wght' ${weight}` });

  const onMove = (e: MouseEvent) => {
    const { left } = container.getBoundingClientRect();
    const mouseX = e.clientX - left;
    spans.forEach((span) => {
      const { left: l, width: w } = span.getBoundingClientRect();
      const distance = Math.abs(mouseX - (l - left + w / 2));
      const intensity = Math.exp(-(distance ** 2) / 20000);
      animate(span, min + (max - min) * intensity);
    });
  };
  const onLeave = () => spans.forEach((span) => animate(span, base, 0.3));

  container.addEventListener('mousemove', onMove);
  container.addEventListener('mouseleave', onLeave);
  return () => {
    container.removeEventListener('mousemove', onMove);
    container.removeEventListener('mouseleave', onLeave);
  };
}

const SUBTITLE = `Hey, I’m ${profile.displayName}! Welcome to my`;
const TITLE = 'portfolio.';

/** The big centred greeting on the desktop. */
export function Welcome() {
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const a = setupHover(subtitleRef.current, 'subtitle');
    const b = setupHover(titleRef.current, 'title');
    return () => {
      a();
      b();
    };
  }, []);

  return (
    <section id="welcome">
      <p ref={subtitleRef}>
        <span className="sr-only">{SUBTITLE}</span>
        <span aria-hidden="true">{letters(SUBTITLE, 'font-georama text-3xl max-sm:text-xl', WEIGHTS.subtitle.base)}</span>
      </p>
      <h1 ref={titleRef} className="mt-7 max-sm:mt-3">
        <span className="sr-only">{TITLE}</span>
        <span aria-hidden="true">{letters(TITLE, 'font-georama text-9xl italic max-sm:text-6xl', WEIGHTS.title.base)}</span>
      </h1>
    </section>
  );
}
