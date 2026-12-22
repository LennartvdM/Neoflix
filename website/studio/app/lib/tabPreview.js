/**
 * tabPreview.js — the site she is editing, in a real browser tab and in
 * the frame beside the editor (components/SiteFrame.jsx).
 *
 * The preview pane inside the Studio shows one article. This shows the
 * site: the page behind its real address, with the navbar, the backdrop,
 * the navigation, search, previous/next — and the phone layout when the
 * window is narrow. The tab runs the site's own code; the only thing
 * that differs from what a visitor gets is which toolbox it is given.
 *
 * How (previewChannel.js has the protocol): the Studio opens a tab with a
 * known name, the site notices the name and asks for the toolbox, and the
 * Studio answers with every page compiled by the very function the build
 * uses (scripts/lib/assemble-toolbox.mjs) — drafts included. After that
 * each edit sends just the pages it changed, and opening another page in
 * the Studio moves the tab to it.
 *
 * The site's own words (homepage, /neoflix, /publications) go the same
 * way: for each file in site.pages.js, the values the Studio edits, read
 * from her working copy with jsfields, sent before the toolbox so that a
 * page drawn from both never shows half of each.
 *
 * Any number of listeners: the tab, and a frame per open preview pane.
 * Each says hello with its own id and bye when it goes.
 *
 * Nothing is uploaded: both tabs are in her browser. Nothing is published:
 * the tab is told what to draw, the site's files don't change.
 */
import { ws, listFiles, readMany, assetUrl, currentCR, flushEdits } from '../state/workspace.js';
import { getField } from '../../core/jsfields.js';
import { mapPictures } from '../../core/describedPage.js';
import { pictureFile } from '../../core/pictures.js';
import { pagesIndex } from '../state/pages.js';
import { STUDIO, docRel } from '../config.js';
import { parseHash, go } from './router.js';
import { toast } from '../components/toast.js';
import { assembleToolbox } from '../../../scripts/lib/assemble-toolbox.mjs';
import { kindsWithPage, latestSent } from '../../../scripts/lib/latest-sent.mjs';
import { pageSlugFromRelPath } from '../../../scripts/lib/compile-docs.mjs';
import { PREVIEW_CHANNEL, PREVIEW_WINDOW } from '../../../pages/toolbox/previewChannel.js';
import { SITE_FILES, pageAt } from '../../core/sitePages.js';

let channel = null;
const listeners = new Set(); // ids of the tabs and frames listening
const watched = () => listeners.size > 0;
let cache = new Map(); // assembleToolbox's memory: unchanged pages aren't compiled twice
let cachedFor = null; // …for this branch (asset addresses carry the branch)
let sent = null; // the compiled pages the tab already has
let timer = null;
let running = false;
let again = false; // an edit arrived mid-send: go round once more
let againFull = false;

const pathFor = (rel) => {
  const slug = pageSlugFromRelPath(rel);
  return slug ? `/toolbox/${slug}` : '/toolbox';
};

function labelFor(state) {
  const cr = currentCR(state);
  const unsaved = Object.keys(state.drafts).length;
  const plus = unsaved ? `, with ${unsaved} unsaved change${unsaved > 1 ? 's' : ''}` : '';
  return cr ? `Change request “${cr.title}”${plus}` : `The live version${plus}`;
}

/** The whole toolbox as the Studio sees it (drafts over the branch), compiled. */
async function assemble() {
  const state = ws.get();
  if (cachedFor !== state.branch) {
    cache = new Map();
    cachedFor = state.branch;
  }
  const files = listFiles(state);
  const assets = `${STUDIO.assetsDir}/`;
  const pagePaths = files.map((f) => f.path).filter((p) => p.endsWith('.md') && !p.startsWith(assets));
  const texts = await readMany(pagePaths);
  const text = new Map();
  for (const p of pagePaths) if (texts[p] != null) text.set(docRel(p), texts[p]);
  const assetMap = new Map(files.filter((f) => f.path.startsWith(assets)).map((f) => [f.path.slice(assets.length), f.path.slice(assets.length)]));
  const sentIn = await readMany(kindsWithPage().map((k) => k.file));
  const latest = latestSent((file) => sentIn[file]);
  // A page that doesn't compile is left out rather than taking the preview down with it.
  return assembleToolbox({ files: text, assetMap, assetUrl: (name) => assetUrl(assets + name), cache, latest, onError: () => {} });
}

/** A picture that the site may not have yet, from where the Studio can show it. */
function pictureAsSheHasIt(folder, address) {
  const file = pictureFile(folder, address);
  const { drafts, branch, live } = ws.get();
  return file && (drafts[file]?.base64 || branch !== live) ? assetUrl(file) : address;
}

/** The site's words as she has them: { file: { NAME: value } }. */
async function content() {
  const files = Object.keys(SITE_FILES).filter((f) => SITE_FILES[f].preview !== false);
  const texts = await readMany(files);
  const out = {};
  for (const file of files) {
    if (texts[file] == null) continue;
    const values = {};
    for (const name of SITE_FILES[file].names) {
      try {
        const v = getField(texts[file], name);
        if (v !== undefined) values[name] = v;
      } catch {
        /* mid-edit and not valid JavaScript for a moment: the frame keeps what it had */
      }
    }
    const { page } = SITE_FILES[file];
    out[file] = page.pictures ? mapPictures(page, values, (address) => pictureAsSheHasIt(page.pictures, address)) : values;
  }
  return out;
}

async function send(full) {
  if (!channel || ws.get().phase !== 'ready') return;
  if (running) {
    again = true;
    againFull = againFull || full;
    return;
  }
  running = true;
  try {
    channel.postMessage({ type: 'content', files: await content() });
    const { manifest, pages } = await assemble();
    const whole = full || !sent;
    const changed = {};
    for (const [file, page] of Object.entries(pages)) if (whole || sent[file] !== page) changed[file] = page;
    const removed = whole ? [] : Object.keys(sent).filter((file) => !(file in pages));
    channel.postMessage({ type: 'draft', full: whole, label: labelFor(ws.get()), manifest, pages: changed, removed });
    sent = pages;
  } catch {
    /* offline, or signed out mid-read: the tab keeps what it has, the next edit tries again */
  } finally {
    running = false;
    if (again) {
      const f = againFull;
      again = false;
      againFull = false;
      send(f);
    }
  }
}

/** A link clicked in the frame beside the editor: open that page here instead. */
function openInStudio(raw) {
  const path = raw.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  const page = pageAt(path);
  if (page) return go('site', page.id);
  if (path === '/toolbox' || path.startsWith('/toolbox/')) {
    const slug = decodeURIComponent(path.slice('/toolbox/'.length));
    const page = Object.values(pagesIndex.get().pages).find((p) => p.slug === slug);
    if (page) go('docs', page.rel);
  }
}

const schedule = () => {
  clearTimeout(timer);
  timer = setTimeout(() => send(false), 180);
};

/** Wire the Studio to its preview tab. Called once, when the Studio opens. */
export function startTabPreview() {
  if (channel || typeof BroadcastChannel === 'undefined') return;
  channel = new BroadcastChannel(PREVIEW_CHANNEL);
  channel.onmessage = ({ data }) => {
    if (data?.type === 'hello') {
      listeners.add(data.id ?? 'tab');
      send(true);
    } else if (data?.type === 'bye') {
      listeners.delete(data.id ?? 'tab');
    } else if (data?.type === 'open' && typeof data.path === 'string') {
      openInStudio(data.path);
    }
  };

  // Every edit lands in the workspace as a draft; a save, a switch of
  // version or someone else's change moves the branch. Either is news.
  let last = ws.get();
  ws.subscribe(() => {
    const now = ws.get();
    const news = now.drafts !== last.drafts || now.branch !== last.branch || now.head !== last.head || now.files !== last.files || now.crs !== last.crs;
    last = now;
    if (watched() && news) schedule();
  });

  // The tab follows her: open another page here and it turns to it.
  window.addEventListener('hashchange', () => {
    const route = parseHash();
    if (watched() && route.view === 'docs' && route.rest) channel.postMessage({ type: 'show', path: pathFor(route.rest) });
  });

  window.addEventListener('pagehide', () => channel.postMessage({ type: 'closed' }));
  // A preview tab left open from before (the Studio was reloaded): pick it up again.
  channel.postMessage({ type: 'studio' });
}

/**
 * Open `rel` (a page's path inside docs-content/, or nothing for the
 * toolbox's front page) in the preview tab — the same tab every time.
 */
export const openTabPreview = (rel = '') => openPathInTab(rel ? pathFor(rel) : '/toolbox');

/** Open one of the site's own addresses ('/', '/neoflix' …) in the preview tab. */
export function openPathInTab(path) {
  startTabPreview();
  // What is still in the editor's hands goes into the workspace first.
  flushEdits();
  const tab = window.open('', PREVIEW_WINDOW);
  if (!tab) {
    toast('Your browser stopped the preview tab from opening. Allow pop-ups for this site and try again.', { tone: 'error' });
    return;
  }
  let reuse = false;
  try {
    // An earlier preview tab, still on the site: turn it to the page
    // without a reload. (A blank tab is new; one that wandered off to
    // another site can't be read at all.)
    reuse = watched() && tab.location.origin === window.location.origin && !tab.location.pathname.startsWith('/studio');
  } catch {
    reuse = false;
  }
  // The tab moves itself only within the toolbox; to anywhere else it goes by address.
  if (reuse && path.startsWith('/toolbox')) channel?.postMessage({ type: 'show', path });
  else tab.location.replace(path);
  tab.focus();
}
