import { useMemo, useState, type CSSProperties } from 'react';
import { FolderKanban, Heart, Images, Sparkles, Users, type LucideIcon } from 'lucide-react';
import { WindowFrame } from '@/components/window/WindowFrame';
import { albumItems, albums, type AlbumId, type GalleryItem } from '@/data/gallery';
import { openImage } from '@/lib/actions';
import { cn } from '@/utils/cn';

const ALBUM_ICON: Record<AlbumId, LucideIcon> = {
  library: Images,
  people: Users,
  memories: Sparkles,
  projects: FolderKanban,
  favorites: Heart,
};

/** Grid areas of the 4-photo collage (5 × 5 grid), as in the reference design. */
const COLLAGE = ['1 / 1 / span 3 / span 3', '1 / 4 / span 3 / span 2', '4 / 3 / span 2 / span 3', '4 / 1 / span 2 / span 2'];

function Thumb({ item, onOpen, className, style }: { item: GalleryItem; onOpen: () => void; className?: string; style?: CSSProperties }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      style={style}
      aria-label={`Open ${item.title}`}
      className={cn('group overflow-hidden rounded-xl bg-gray-100 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10', className)}
    >
      <img
        src={item.thumb}
        alt={item.alt}
        loading="lazy"
        draggable={false}
        style={{ objectPosition: item.position }}
        className="size-full object-cover transition duration-300 group-hover:scale-[1.04]"
      />
    </button>
  );
}

/** Photos ("Gallery"): portraits and project screenshots, grouped in albums. */
export function Photos() {
  const [album, setAlbum] = useState<AlbumId>('people');
  const items = useMemo(() => albumItems(album), [album]);
  const open = (index: number) => openImage({ items, index });
  const title = albums.find((a) => a.id === album)?.title ?? 'Gallery';

  return (
    <WindowFrame
      id="photos"
      label="Gallery"
      title="Gallery"
      className="h-[min(34rem,calc(100dvh-8rem))] w-3xl"
      bodyClassName="flex"
      mobileTitle={title}
      mobileBodyClassName="flex flex-col"
    >
      <aside className="w-1/4 shrink-0 border-r border-gray-200 bg-gray-50/80 p-3 max-sm:w-auto max-sm:border-r-0 max-sm:bg-transparent max-sm:px-4 dark:border-white/8 dark:bg-white/3">
        <h2 className="mb-2 px-2 text-[11px] font-semibold text-gray-400 max-sm:hidden">Photos</h2>
        <ul className="space-y-0.5 max-sm:flex max-sm:gap-2 max-sm:space-y-0 max-sm:overflow-x-auto">
          {albums.map(({ id, title: name }) => {
            const Icon = ALBUM_ICON[id];
            const active = album === id;
            return (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setAlbum(id)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors max-sm:rounded-full max-sm:px-3.5',
                    active ? 'bg-blue-100 text-blue-700 dark:bg-white/12 dark:text-white' : 'text-gray-700 hover:bg-gray-200/60 max-sm:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/6 max-sm:dark:bg-white/8',
                  )}
                >
                  <Icon className="size-4 shrink-0 text-[#0a84ff]" strokeWidth={1.8} aria-hidden="true" />
                  {name}
                  <span className="ml-auto text-[11px] text-gray-400 max-sm:hidden">{albumItems(id).length}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-5 max-sm:p-4">
        {items.length === 4 ? (
          <div className="grid h-full min-h-[24rem] grid-cols-5 grid-rows-5 gap-2.5 max-sm:min-h-[28rem]">
            {items.map((item, i) => (
              <Thumb key={item.id} item={item} onOpen={() => open(i)} style={{ gridArea: COLLAGE[i] }} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 max-sm:grid-cols-2">
            {items.map((item, i) => (
              <Thumb key={item.id} item={item} onOpen={() => open(i)} className="aspect-[4/3]" />
            ))}
          </div>
        )}
      </div>
    </WindowFrame>
  );
}
