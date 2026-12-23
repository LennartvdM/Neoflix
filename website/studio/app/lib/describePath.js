/**
 * describePath.js — a repository path as the person editing knows it:
 * "Quick-start" rather than docs-content/welcome/quick-start/README.md,
 * "Homepage" rather than website/pages/home/story/story.data.js.
 *
 * The site files are the ones website/site.pages.js lists.
 */
import { STUDIO, isDocPath, docRel } from '../config.js';
import { href } from './router.js';
import { SITE_FILES, pageOfFile } from '../../core/sitePages.js';
import { WHOSE_FILE } from '../../core/whose.js';
import { ADDRESS_FILES } from '../../core/addresses.js';

/** → { kind: 'doc'|'site'|'file'|'other', label, sub, href } */
export function describePath(path, pages = {}) {
  if (isDocPath(path)) {
    const rel = docRel(path);
    return { kind: 'doc', label: pages[path]?.title || rel.replace(/(\/README)?\.md$/i, '').split('/').pop(), sub: rel, href: href('docs', rel) };
  }
  const site = SITE_FILES[path];
  if (site) return { kind: 'site', label: site.page.name, sub: site.label, href: href('site', site.page.id) };
  if (ADDRESS_FILES.includes(path)) return { kind: 'site', label: 'Old addresses', sub: 'Where the addresses of moved and deleted pages lead', href: null };
  const owner = pageOfFile(path);
  if (owner) return { kind: 'file', label: path.split('/').pop(), sub: `${owner.name} · ${path.split('.').pop().toUpperCase()}`, href: href('site', owner.id) };
  if (path === WHOSE_FILE) return { kind: 'file', label: 'Whose the files are', sub: 'Files & media', href: `${href('media')}?filter=whose` };
  if (path.startsWith(`${STUDIO.assetsDir}/`)) return { kind: 'file', label: path.slice(STUDIO.assetsDir.length + 1), sub: 'Files & media', href: href('media') };
  return { kind: 'other', label: path.split('/').pop(), sub: path, href: null };
}
