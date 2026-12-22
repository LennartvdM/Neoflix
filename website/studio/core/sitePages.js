/**
 * sitePages.js — looking things up in the site's list of editable pages
 * (website/site.pages.js). The gate reads it in Node: no browser here.
 */
import { SITE_PAGES } from '../../site.pages.js';
import { fileOf } from './describedPage.js';

/** What the Studio calls a page in a list: its short name, and the homepage in full. */
export const areaOf = (page) => (page.live === '/' ? page.name : page.nav);

/** What the page at `address` is called, else the address itself. */
export const pageNameAt = (address) => {
  const page = SITE_PAGES.find((p) => p.live === address);
  return page ? areaOf(page) : address;
};

/** Is there something to show of this page when the mouse rests on it? Its live address, or how the pages look in Google. */
export const hasPeek = (page) => !!page.live || page.editor === 'seo';

/** May someone with this role (server/accounts.js) change this page? Without a role she signed in with GitHub, and has her own rights there. */
export const mayEdit = (page, role) => !(page.admins && role === 'moderator');

/** Every file of every page: { path: { page, label, names, preview } }. */
export const SITE_FILES = Object.fromEntries(SITE_PAGES.flatMap((page) => Object.entries(page.files).map(([path, f]) => [path, { page, ...f }])));

/** The page an address on the site belongs to, or undefined. */
export const pageAt = (address) =>
  SITE_PAGES.find((p) => p.live && (p.live === address || p.also?.includes(address) || (p.below && address.startsWith(`${p.live}/`))));

/** The page a file belongs to, its uploads included, or undefined. */
export const pageOfFile = (path) => SITE_FILES[path]?.page || SITE_PAGES.find((p) => [p.uploads, p.pictures].some((folder) => folder && path.startsWith(folder)));

/** The page the switch at `at` ('PARTS.stories.on') puts on the site, while it is off; else undefined. */
export const offPageOf = (at) => SITE_PAGES.find((p) => p.off && `PARTS.${p.part}.on` === at);

/** Where a page that is off is switched on: { page, file, at }, or null when only the code can. */
export function switchOf({ part }) {
  const at = `PARTS.${part}.on`;
  const page = SITE_PAGES.find((p) => p.edit?.blocks.some((b) => b.fields.some((f) => f.type === 'switch' && f.at === at)));
  return page ? { page, file: fileOf(page, at), at } : null;
}
