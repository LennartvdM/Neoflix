/**
 * sitePages.js — looking things up in the site's list of editable pages
 * (website/site.pages.js). The gate reads it in Node: no browser here.
 */
import { SITE_PAGES } from '../../site.pages.js';

/** What the Studio calls a page in a list: its short name, and the homepage in full. */
export const areaOf = (page) => (page.live === '/' ? page.name : page.nav);

/** What the page at `address` is called, else the address itself. */
export const pageNameAt = (address) => {
  const page = SITE_PAGES.find((p) => p.live === address);
  return page ? areaOf(page) : address;
};

/** Every file of every page: { path: { page, label, names, preview } }. */
export const SITE_FILES = Object.fromEntries(SITE_PAGES.flatMap((page) => Object.entries(page.files).map(([path, f]) => [path, { page, ...f }])));

/** The page an address on the site belongs to, or undefined. */
export const pageAt = (address) =>
  SITE_PAGES.find((p) => p.live && (p.live === address || p.also?.includes(address) || (p.below && address.startsWith(`${p.live}/`))));

/** The page a file belongs to, its uploads included, or undefined. */
export const pageOfFile = (path) => SITE_FILES[path]?.page || SITE_PAGES.find((p) => [p.uploads, p.pictures].some((folder) => folder && path.startsWith(folder)));
