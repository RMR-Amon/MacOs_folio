import type { FsFile, FsFolder, FsNode, Project, ProjectCategory, TextDocument } from '@/types';
import { projects, projectCategories } from './projects';
import { experience } from './experience';
import { education } from './education';
import { portraitPhotos } from './photos';
import { techs } from './skills';
import { getProjectImage } from './projectImages';
import {
  aboutDoc,
  educationDoc,
  jobDoc,
  learningPathDoc,
  projectDoc,
  timelineDoc,
  trashDocs,
} from './documents';
import { hostOf } from '@/utils/skills';

/**
 * The Finder's file system, generated from the content in src/data —
 * add a project / job / school there and it shows up here automatically.
 */

const txt = (id: string, doc: TextDocument): FsFile => ({ id, kind: 'file', fileType: 'txt', name: doc.name, doc });

function projectFolder(p: Project): FsFolder {
  const shot = getProjectImage(p.slug);
  const children: FsNode[] = [txt(`${p.slug}:txt`, projectDoc(p))];
  if (shot) {
    const name = `${p.slug}.png`;
    children.push({
      id: `${p.slug}:img`,
      kind: 'file',
      fileType: 'img',
      name,
      image: { title: name, src: shot.src, srcSet: shot.srcSet, thumb: shot.thumb, alt: `Screenshot of ${p.title}` },
    });
  }
  if (p.demo) children.push({ id: `${p.slug}:url`, kind: 'file', fileType: 'url', name: hostOf(p.demo), href: p.demo });
  children.push({ id: `${p.slug}:repo`, kind: 'file', fileType: 'repo', name: 'GitHub repo', href: p.repo });
  return {
    id: `project:${p.slug}`,
    kind: 'folder',
    name: p.title,
    starred: p.featured,
    children,
    keywords: [
      p.category,
      p.year,
      p.short,
      ...p.stack.map((id) => techs[id].name),
      ...(p.practices ?? []).map((id) => techs[id].name),
    ].join(' '),
  };
}

const projectFolders = projects.map(projectFolder);

export const work: FsFolder = { id: 'work', kind: 'folder', name: 'Projects', children: projectFolders };

/** Virtual folders behind the Finder's colour tags. */
export const tagFolders: FsFolder[] = projectCategories
  .filter((c): c is { id: ProjectCategory; label: string } => c.id !== 'all')
  .map((c) => ({
    id: `tag:${c.id}`,
    kind: 'folder',
    name: c.label,
    children: projectFolders.filter((f) => projects.find((p) => `project:${p.slug}` === f.id)?.category === c.id),
  }));

export const experienceFolder: FsFolder = {
  id: 'experience',
  kind: 'folder',
  name: 'Experience',
  children: [
    txt('experience:timeline', timelineDoc()),
    ...[...experience].reverse().map((e): FsFolder => {
      const children: FsNode[] = [txt(`job:${e.id}:txt`, jobDoc(e))];
      if (e.logo) {
        children.push({
          id: `job:${e.id}:logo`,
          kind: 'file',
          fileType: 'img',
          name: 'logo.png',
          image: { title: `${e.company} — logo.png`, src: e.logo, alt: `${e.company} logo` },
        });
      }
      if (e.companyInfo.website) {
        children.push({ id: `job:${e.id}:url`, kind: 'file', fileType: 'url', name: hostOf(e.companyInfo.website), href: e.companyInfo.website });
      }
      return { id: `job:${e.id}`, kind: 'folder', name: e.company, badge: e.logo, children, keywords: `${e.position} ${e.companyAlias ?? ''}` };
    }),
  ],
};

export const educationFolder: FsFolder = {
  id: 'education',
  kind: 'folder',
  name: 'Education',
  children: [
    txt('education:path', learningPathDoc()),
    ...[...education].reverse().map((ed): FsFolder => {
      const children: FsNode[] = [txt(`edu:${ed.id}:txt`, educationDoc(ed))];
      if (ed.logo) {
        children.push({
          id: `edu:${ed.id}:logo`,
          kind: 'file',
          fileType: 'img',
          name: 'logo.png',
          image: { title: `${ed.institution} — logo.png`, src: ed.logo, alt: `${ed.institution} logo` },
        });
      }
      return { id: `edu:${ed.id}`, kind: 'folder', name: ed.institution, badge: ed.logo, children, keywords: ed.program };
    }),
  ],
};

export const aboutFolder: FsFolder = {
  id: 'about',
  kind: 'folder',
  name: 'About me',
  children: [
    ...portraitPhotos.map(
      (ph): FsFile => ({
        id: `about:${ph.id}`,
        kind: 'file',
        fileType: 'img',
        name: ph.file,
        image: { title: ph.file, src: ph.src, srcSet: ph.srcSet, thumb: ph.thumb, alt: ph.alt },
      }),
    ),
    txt('about:txt', aboutDoc()),
  ],
};

export const resumeFolder: FsFolder = {
  id: 'resume',
  kind: 'folder',
  name: 'Resume',
  children: [{ id: 'resume:pdf', kind: 'file', fileType: 'pdf', name: 'Resume.pdf' }],
};

export const trashFolder: FsFolder = {
  id: 'trash',
  kind: 'folder',
  name: 'Trash',
  children: [
    txt('trash:first-try', trashDocs.firstTry),
    txt('trash:bugs', trashDocs.bugs),
    { id: 'trash:node_modules', kind: 'folder', name: 'node_modules', children: [] },
  ],
};

export const ROOT_ID = 'root';

export const root: FsFolder = {
  id: ROOT_ID,
  kind: 'folder',
  name: 'Portfolio',
  children: [work, aboutFolder, experienceFolder, educationFolder, resumeFolder, trashFolder],
};

/* ---------------- Lookup ---------------- */

const index = new Map<string, { node: FsNode; parent: string | null }>();
function walk(node: FsNode, parent: string | null) {
  if (!index.has(node.id)) index.set(node.id, { node, parent });
  if (node.kind === 'folder') node.children.forEach((c) => walk(c, node.id));
}
walk(root, null);
tagFolders.forEach((t) => index.set(t.id, { node: t, parent: ROOT_ID }));

export const findNode = (id: string): FsNode | undefined => index.get(id)?.node;

export const findFolder = (id: string): FsFolder | undefined => {
  const n = findNode(id);
  return n?.kind === 'folder' ? n : undefined;
};

/** Folders from the root down to `id` (inclusive). */
export function pathTo(id: string): FsFolder[] {
  const out: FsFolder[] = [];
  let cur: string | null = id;
  while (cur) {
    const entry = index.get(cur);
    if (!entry) break;
    if (entry.node.kind === 'folder') out.unshift(entry.node);
    cur = entry.parent;
  }
  return out;
}

export const parentOf = (id: string): string | null => index.get(id)?.parent ?? null;

/** Siblings of an image file — lets Preview flip through a folder with ←/→. */
export function imageSiblings(fileId: string) {
  const parent = parentOf(fileId);
  const folder = parent ? findFolder(parent) : undefined;
  const files = (folder?.children ?? []).filter((c): c is FsFile => c.kind === 'file' && c.fileType === 'img' && !!c.image);
  return { items: files.map((f) => f.image!), index: Math.max(0, files.findIndex((f) => f.id === fileId)) };
}

export const featuredFolders = projectFolders.filter((f) => f.starred);
