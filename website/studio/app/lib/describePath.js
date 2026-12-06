/**
 * describePath.js — a repository path as the person editing knows it:
 * "Quick-start" rather than docs-content/welcome/quick-start/README.md,
 * "Homepage" rather than website/pages/home/story/story.data.js.
 *
 * The site files are the ones the Studio's site editors write (their
 * paths are exported as constants in studio/app/site/*; rule 13 in
 * CLAUDE.md). They are spelled out here so the top bar doesn't have to
 * load those editors to name a file.
 */
import { STUDIO, isDocPath, docRel } from '../config.js';
import { href } from './router.js';

const SITE_FILES = {
  'website/pages/home/story/story.data.js': ['Homepage', 'home', 'Laptop headlines'],
  'website/pages/home/HomePhone.jsx': ['Homepage', 'home', 'Phone panels'],
  'website/pages/home/content.js': ['Homepage', 'home', 'Tagline'],
  'website/pages/home/intro/RecordReflectRefine.jsx': ['Homepage', 'home', 'Record, Reflect, Refine'],
  'website/pages/neoflix/content.js': ['Neoflix page', 'neoflix', 'Sections'],
  'website/pages/publications/content.js': ['Publications', 'publications', 'Text'],
  'website/pages/publications/records.js': ['Publications', 'publications', 'Citations'],
  'website/shared/routeMeta.js': ['Search & sharing', 'seo', 'Titles and descriptions'],
};

/** → { kind: 'doc'|'site'|'file'|'other', label, sub, href } */
export function describePath(path, pages = {}) {
  if (isDocPath(path)) {
    const rel = docRel(path);
    return { kind: 'doc', label: pages[path]?.title || rel.replace(/(\/README)?\.md$/i, '').split('/').pop(), sub: rel, href: href('docs', rel) };
  }
  const site = SITE_FILES[path];
  if (site) return { kind: 'site', label: site[0], sub: site[2], href: href('site', site[1]) };
  if (path.startsWith('website/public/papers/')) return { kind: 'file', label: path.split('/').pop(), sub: 'Publications · PDF', href: href('site', 'publications') };
  if (path.startsWith(`${STUDIO.assetsDir}/`)) return { kind: 'file', label: path.slice(STUDIO.assetsDir.length + 1), sub: 'Files & media', href: href('media') };
  return { kind: 'other', label: path.split('/').pop(), sub: path, href: null };
}

export const SITE_FILE_PATHS = Object.keys(SITE_FILES);
