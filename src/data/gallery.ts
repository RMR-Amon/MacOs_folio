import type { ImageItem } from '@/types';
import { portraitPhotos } from './photos';
import { projects } from './projects';
import { getProjectImage } from './projectImages';

export type AlbumId = 'library' | 'people' | 'memories' | 'projects' | 'favorites';

export const albums: Array<{ id: AlbumId; title: string }> = [
  { id: 'library', title: 'Library' },
  { id: 'people', title: 'People' },
  { id: 'memories', title: 'Memories' },
  { id: 'projects', title: 'Projects' },
  { id: 'favorites', title: 'Favorites' },
];

export interface GalleryItem extends ImageItem {
  id: string;
  albums: AlbumId[];
  /** Small image for the grid. */
  thumb: string;
  position?: string;
}

const people: GalleryItem[] = portraitPhotos.map((p) => ({
  id: `photo:${p.id}`,
  title: p.file,
  src: p.src,
  srcSet: p.srcSet,
  thumb: p.thumb,
  alt: p.alt,
  position: p.position,
  albums: [
    'library',
    'people',
    ...(p.id.startsWith('proweb') ? (['memories'] as const) : []),
    ...(p.id === 'navy' ? (['favorites'] as const) : []),
  ],
}));

const shots: GalleryItem[] = projects.flatMap((p) => {
  const img = getProjectImage(p.slug);
  if (!img) return [];
  return [
    {
      id: `shot:${p.slug}`,
      title: `${p.slug}.png`,
      src: img.src,
      srcSet: img.srcSet,
      thumb: img.thumb,
      alt: `Screenshot of ${p.title}`,
      albums: ['library', 'projects', ...(p.featured ? (['favorites'] as const) : [])],
    },
  ];
});

export const galleryItems: GalleryItem[] = [...people, ...shots];

export const albumItems = (id: AlbumId): GalleryItem[] => galleryItems.filter((i) => i.albums.includes(id));
