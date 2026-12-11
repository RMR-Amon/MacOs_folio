import type { DocBlock, EducationItem, ExperienceItem, Project, TextDocument } from '@/types';
import { about } from './about';
import { profile } from './profile';
import { experience } from './experience';
import { education } from './education';
import { techs } from './skills';
import { categoryLabel } from './projects';
import { getProjectImage } from './projectImages';
import { avatar } from './photos';
import { ageFrom, countCalendarMonths, formatMonths, formatPeriod } from '@/utils/date';
import { hostOf } from '@/utils/skills';

/** Replaces `{age}` with the age calculated from the birth date in profile.ts. */
export const withAge = (text: string): string => text.replace('{age}', String(ageFrom(profile.birth)));

/** "R_M_R Store.txt" — file names can't contain slashes. */
export const fileName = (title: string, ext: string): string => `${title.replace(/[\\/:]/g, '–').trim()}.${ext}`;

export function projectDoc(p: Project): TextDocument {
  const shot = getProjectImage(p.slug);
  const blocks: DocBlock[] = [
    { type: 'paragraph', text: p.description },
    { type: 'heading', text: 'Purpose' },
    { type: 'paragraph', text: p.purpose },
    { type: 'heading', text: 'Problem it solves' },
    { type: 'paragraph', text: p.problem },
    { type: 'heading', text: 'Main features' },
    { type: 'list', items: p.features },
    { type: 'heading', text: 'Tech stack' },
    { type: 'tags', items: p.stack.map((id) => techs[id].name) },
  ];
  if (p.practices?.length) {
    blocks.push({ type: 'heading', text: 'Skills applied' }, { type: 'tags', items: p.practices.map((id) => techs[id].name) });
  }
  if (p.note) blocks.push({ type: 'note', text: p.note });
  blocks.push({
    type: 'links',
    items: [
      ...(p.demo ? [{ label: 'Open live demo', href: p.demo, primary: true }] : []),
      { label: 'View code on GitHub', href: p.repo, primary: !p.demo },
    ],
  });
  return {
    name: fileName(p.title, 'txt'),
    title: p.title,
    subtitle: `${categoryLabel[p.category]} · ${p.year}${p.featured ? ' · Featured' : ''}`,
    banner: shot ? { src: shot.src, srcSet: shot.srcSet, alt: `Screenshot of ${p.title}` } : undefined,
    blocks,
  };
}

export const jobDuration = (e: ExperienceItem): string => formatMonths(countCalendarMonths(e.start, e.end));

export function jobDoc(e: ExperienceItem): TextDocument {
  const info = e.companyInfo;
  const blocks: DocBlock[] = [
    {
      type: 'meta',
      items: [
        { label: 'Period', value: formatPeriod(e.start, e.end) },
        { label: 'Duration', value: jobDuration(e) },
        ...(e.location ? [{ label: 'Location', value: e.location }] : []),
        { label: 'Industry', value: info.industry },
      ],
    },
    { type: 'heading', text: 'About the company' },
    { type: 'paragraph', text: info.summary },
    { type: 'heading', text: 'Products & services' },
    { type: 'tags', items: info.services },
    { type: 'heading', text: 'Background' },
    { type: 'list', items: info.background },
  ];
  if (info.note) blocks.push({ type: 'note', text: info.note });
  if (info.website) blocks.push({ type: 'links', items: [{ label: `Visit ${hostOf(info.website)}`, href: info.website, primary: true }] });
  return {
    name: fileName(e.position, 'txt'),
    title: e.position,
    subtitle: `${e.company}${e.companyAlias ? ` (${e.companyAlias})` : ''}${e.end ? '' : ' · Current role'}`,
    avatar: e.logo ? { src: e.logo, alt: `${e.company} logo`, shape: 'square' } : undefined,
    blocks,
  };
}

export function educationDoc(ed: EducationItem): TextDocument {
  const blocks: DocBlock[] = [
    {
      type: 'meta',
      items: [...(ed.period ? [{ label: 'Period', value: ed.period }] : []), { label: 'Duration', value: ed.duration }],
    },
    { type: 'paragraph', text: ed.summary },
    { type: 'heading', text: 'Highlights' },
    { type: 'list', items: ed.highlights },
  ];
  if (ed.credentials?.length) blocks.push({ type: 'heading', text: 'Credentials' }, { type: 'tags', items: ed.credentials });
  return {
    name: fileName(ed.program, 'txt'),
    title: ed.institution,
    subtitle: ed.program,
    avatar: ed.logo ? { src: ed.logo, alt: `${ed.institution} logo`, shape: 'square' } : undefined,
    blocks,
  };
}

export function aboutDoc(): TextDocument {
  return {
    name: 'about-me.txt',
    title: `Hey, I’m ${profile.displayName} 👋`,
    subtitle: 'Developer by craft, teacher by choice.',
    avatar: { src: avatar.thumb, alt: avatar.alt, shape: 'round' },
    blocks: [
      ...about.paragraphs.map((text): DocBlock => ({ type: 'paragraph', text: withAge(text) })),
      { type: 'heading', text: 'How I work' },
      { type: 'definitions', items: about.principles.map((p) => ({ term: p.title, text: p.text })) },
      { type: 'quote', text: `${profile.quote.text} ${profile.quote.accent}`, author: profile.quote.author },
    ],
  };
}

/** Experience at a glance — the first file in the Experience folder. */
export function timelineDoc(): TextDocument {
  const items = [...experience].reverse();
  const total = experience.reduce((sum, e) => sum + countCalendarMonths(e.start, e.end), 0);
  return {
    name: 'timeline.txt',
    title: 'Where I’ve worked',
    subtitle: `${experience.length} roles · ${formatMonths(total)} in total`,
    blocks: [
      {
        type: 'paragraph',
        text: 'Each role taught me something about people, communication and responsibility — skills I now bring to frontend work and teaching.',
      },
      {
        type: 'definitions',
        items: items.map((e) => ({
          term: `${e.position} — ${e.company}`,
          text: `${formatPeriod(e.start, e.end)} · ${jobDuration(e)}${e.location ? ` · ${e.location}` : ''}`,
        })),
      },
    ],
  };
}

export function learningPathDoc(): TextDocument {
  return {
    name: 'learning-path.txt',
    title: 'Learning path',
    subtitle: 'From English to frontend engineering — every step built on the previous one.',
    blocks: [
      {
        type: 'definitions',
        items: education.map((ed) => ({
          term: `${ed.institution} — ${ed.program}`,
          text: [ed.period, ed.duration].filter(Boolean).join(' · '),
        })),
      },
    ],
  };
}

export const trashDocs = {
  firstTry: {
    name: 'works-on-first-try.txt',
    title: 'Programmer’s wisdom',
    blocks: [{ type: 'quote', text: `${profile.quote.text} ${profile.quote.accent}`, author: profile.quote.author }],
  } satisfies TextDocument,
  bugs: {
    name: 'bugs.txt',
    title: 'Known bugs',
    subtitle: 'Moved to Trash on Friday at 2:47 AM',
    blocks: [
      { type: 'list', items: ['“It works on my machine”', 'A missing semicolon (found it)', 'A CSS z-index of 999999 (replaced with a stacking context)'] },
      { type: 'paragraph', text: 'Everything else was fixed before it reached production. Probably.' },
    ],
  } satisfies TextDocument,
};
