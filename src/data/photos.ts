import navy880 from '@/assets/images/profile/slides/navy-880.webp';
import navy440 from '@/assets/images/profile/slides/navy-440.webp';
import suit880 from '@/assets/images/profile/slides/suit-880.webp';
import suit440 from '@/assets/images/profile/slides/suit-440.webp';
import proweb880 from '@/assets/images/profile/slides/proweb-880.webp';
import proweb440 from '@/assets/images/profile/slides/proweb-440.webp';
import original from '@/assets/images/profile/maxmudjon-original.jpg';

export interface PortraitPhoto {
  id: string;
  /** File name shown in Finder / Preview. */
  file: string;
  src: string;
  /** Small version for thumbnails and avatars. */
  thumb: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position — keeps the face in frame. */
  position?: string;
}

/**
 * Portraits (4:5). Backgrounds of the slides were blurred locally ("portrait
 * mode"), keeping only Maxmudjon sharp. `original` is the unedited studio shot.
 */
export const portraitPhotos: PortraitPhoto[] = [
  {
    id: 'navy',
    file: 'me.png',
    src: navy880,
    thumb: navy440,
    srcSet: `${navy440} 440w, ${navy880} 880w`,
    width: 880,
    height: 1100,
    alt: 'Maxmudjon Raximjonov in a navy suit and tie',
    position: '50% 20%',
  },
  {
    id: 'suit',
    file: 'suit-me.png',
    src: suit880,
    thumb: suit440,
    srcSet: `${suit440} 440w, ${suit880} 880w`,
    width: 880,
    height: 1100,
    alt: 'Maxmudjon Raximjonov in a dark pinstripe double-breasted suit',
    position: '50% 15%',
  },
  {
    id: 'proweb',
    file: 'casual-me.png',
    src: proweb880,
    thumb: proweb440,
    srcSet: `${proweb440} 440w, ${proweb880} 705w`,
    width: 705,
    height: 881,
    alt: 'Maxmudjon Raximjonov sitting in an armchair in a white T-shirt',
    position: '50% 25%',
  },
  {
    id: 'proweb-studio',
    file: 'proweb-academy.png',
    src: original,
    thumb: original,
    width: 705,
    height: 1280,
    alt: 'Maxmudjon Raximjonov in the PROWEB Academy studio under a neon PROWEB sign',
    position: '50% 45%',
  },
];

/** The portrait used as avatar everywhere (contact card, about, résumé). */
export const avatar = portraitPhotos[0];
