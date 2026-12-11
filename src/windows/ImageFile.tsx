import { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WindowFrame } from '@/components/window/WindowFrame';
import { selectFocused, useWindowStore } from '@/store/windows';
import { openImage } from '@/lib/actions';

/** Preview: one image at a time, with ←/→ through its folder or album. */
export function ImageFile() {
  const data = useWindowStore((s) => s.windows.imgfile.data);
  const active = useWindowStore((s) => selectFocused(s) === 'imgfile');
  const items = data?.items ?? [];
  const index = data?.index ?? 0;
  const item = items[index];
  const many = items.length > 1;

  useEffect(() => {
    if (!active || !data || data.items.length < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const n = data.items.length;
      if (e.key === 'ArrowRight') openImage({ items: data.items, index: (data.index + 1) % n });
      if (e.key === 'ArrowLeft') openImage({ items: data.items, index: (data.index - 1 + n) % n });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, data]);

  const go = (step: number) => openImage({ items, index: (index + step + items.length) % items.length });

  return (
    <WindowFrame id="imgfile" label={item?.title ?? 'Preview'} title={item?.title} className="w-[min(42rem,calc(100vw-2rem))]" mobileBodyClassName="flex flex-col">
      {item && (
        <figure className="flex h-full flex-col">
          <div className="relative grid h-[min(64vh,30rem)] place-items-center bg-gray-100 p-3 max-sm:h-auto max-sm:flex-1 dark:bg-black/30">
            <img
              key={item.src}
              src={item.src}
              srcSet={item.srcSet}
              sizes="(max-width: 640px) 100vw, 42rem"
              alt={item.alt}
              className="max-h-full max-w-full rounded-md object-contain shadow-sm"
            />
            {many && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => go(-1)}
                  className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => go(1)}
                  className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          <figcaption className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-2 text-xs text-gray-500 dark:border-white/8 dark:text-gray-400">
            <span className="truncate">{item.alt}</span>
            {many && (
              <span className="shrink-0 tabular-nums">
                {index + 1} of {items.length}
              </span>
            )}
          </figcaption>
        </figure>
      )}
    </WindowFrame>
  );
}
