/**
 * pages.js — what the Studio knows about every toolbox page at once:
 * titles, icons and descriptions for the tree, plain text for search,
 * links and asset references for the health checks and the media library.
 *
 * Built lazily (all pages are read once, then kept current as drafts
 * change). Cheap regex analysis, not a full parse: it runs over all 74
 * pages on every save.
 */
import { createStore, useStore } from './store.js';
import { ws, readMany, listFiles, readText } from './workspace.js';
import { flatten } from '../../core/summary.js';
import { STUDIO, docAbs, docRel } from '../config.js';
import { splitFrontmatter, parseFrontmatter } from '../../core/gitbook/frontmatter.js';
import { newsOf } from '../../../pages/toolbox/news.js';
import { checkedOn } from '../../../pages/toolbox/checked.js';
import { pathOf } from '../../../pages/toolbox/address.js';
import { pageSlugFromRelPath } from '../../../scripts/lib/compile-docs.mjs';

export const pagesIndex = createStore({ status: 'idle', pages: {}, builtFor: null });
export const usePagesIndex = (sel) => useStore(pagesIndex, sel);

const decode = (s) => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function analyzePage(path, text) {
  const rel = docRel(path);
  const out = {
    path,
    rel,
    slug: pageSlugFromRelPath(rel),
    title: '',
    description: '',
    icon: '',
    cover: '',
    news: null,
    checked: null,
    listsPages: false,
    hidden: false,
    headings: [],
    text: '',
    links: [],
    assets: [],
    words: 0,
    images: [],
  };
  if (text == null) return out;
  const { fm, body } = splitFrontmatter(text);
  const data = fm != null ? parseFrontmatter(fm) : {};
  out.description = typeof data.description === 'string' ? data.description : '';
  out.icon = typeof data.icon === 'string' ? data.icon : '';
  out.cover = typeof data.cover === 'string' ? data.cover : '';
  out.news = newsOf(data);
  out.checked = checkedOn(data);
  out.listsPages = /^\{%\s*pages\s*%\}/m.test(body);
  out.hidden = data.hidden === true;

  const lines = body.split('\n');
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const h = line.match(/^(#{1,6})\s+(.*?)\s*(?:<a [^>]*><\/a>)?\s*$/);
    if (h) {
      const t = decode(h[2].replace(/[*_`]/g, '').replace(/\\(.)/g, '$1'));
      if (h[1].length === 1 && !out.title) out.title = t;
      else out.headings.push({ level: h[1].length, text: t });
    }
  }
  if (!out.title) out.title = rel.split('/').pop().replace(/\.md$/, '');

  // Links: markdown, HTML, liquid.
  const add = (list, v) => v && !list.includes(v) && list.push(v);
  for (const m of body.matchAll(/!?\[[^\]]*\]\((<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const url = m[1].replace(/^<|>$/g, '');
    if (m[0].startsWith('!')) add(out.images, url);
    add(/\.gitbook\/assets\//.test(url) ? out.assets : out.links, url);
  }
  for (const m of body.matchAll(/\b(?:href|src|url)="([^"]+)"/g)) {
    const url = decode(m[1]);
    add(/\.gitbook\/assets\//.test(url) ? out.assets : out.links, url);
    if (/\bsrc="/.test(m[0]) && /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(url)) add(out.images, url);
  }
  if (out.cover) add(out.assets, out.cover);

  out.text = body
    .replace(/\{%[^%]*%\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/&#?[a-z0-9]+;/gi, ' ') // before '#' goes, or &#x20; leaves "& x20;"
    .replace(/[#>*_`~|\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  out.words = out.text ? out.text.split(' ').length : 0;
  return out;
}

let building = null;

/** Make sure every page is read and analysed (once per branch). */
export function ensurePagesIndex() {
  const { branch, head } = ws.get();
  const key = `${branch}@${head}`;
  if (pagesIndex.get().builtFor === key && pagesIndex.get().status === 'ready') return Promise.resolve(pagesIndex.get().pages);
  if (building?.key === key) return building.promise;
  pagesIndex.set({ status: 'loading' });
  const promise = (async () => {
    const paths = listFiles().map((f) => f.path).filter((p) => p.endsWith('.md') && p !== STUDIO.summaryPath && !p.includes('/.gitbook/'));
    const texts = await readMany(paths);
    const pages = {};
    for (const p of paths) pages[p] = analyzePage(p, texts[p]);
    pagesIndex.set({ status: 'ready', pages, builtFor: key });
    return pages;
  })();
  building = { key, promise };
  promise.catch(() => pagesIndex.set({ status: 'error' })).finally(() => {
    if (building?.promise === promise) building = null;
  });
  return promise;
}

/** Re-analyse one page after an edit (called from workspace subscribers). */
export async function reindexPage(path) {
  if (pagesIndex.get().status !== 'ready') return;
  const text = await readText(path);
  pagesIndex.set((s) => {
    const pages = { ...s.pages };
    if (text == null) delete pages[path];
    else pages[path] = analyzePage(path, text);
    return { pages };
  });
}

// Keep the index current as drafts come and go.
let lastDrafts = ws.get().drafts;
let lastBranch = ws.get().branch;
ws.subscribe(() => {
  const { drafts, branch } = ws.get();
  if (branch !== lastBranch) {
    lastBranch = branch;
    lastDrafts = drafts;
    pagesIndex.set({ status: 'idle', builtFor: null });
    return;
  }
  if (drafts === lastDrafts) return;
  const changed = new Set([...Object.keys(drafts), ...Object.keys(lastDrafts)].filter((p) => drafts[p] !== lastDrafts[p]));
  lastDrafts = drafts;
  for (const p of changed) if (p.endsWith('.md') && p.startsWith(`${STUDIO.docsRoot}/`) && p !== STUDIO.summaryPath) reindexPage(p);
});

/** The pages of the toolbox that stand on a list of pages ({% pages %}), in the tree's order: [{ slug, title }]. */
export function listedPages(tree, pages) {
  return flatten(tree)
    .filter((e) => e.node.path && e.parent && pages[docAbs(e.parent.path)]?.listsPages)
    .map((e) => ({ slug: pageSlugFromRelPath(e.node.path), title: e.node.title }));
}

export const sitePathFor = (rel) => pathOf(pageSlugFromRelPath(rel));
export const liveUrlFor = (rel) => `${STUDIO.siteUrl}${sitePathFor(rel)}`;
