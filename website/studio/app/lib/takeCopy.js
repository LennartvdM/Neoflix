/**
 * takeCopy.js — a copy of the whole site in one zip, for whoever writes it:
 * one page to read (core/siteCopy.js) and, in `files/`, the pages as they
 * are kept with every file they use, under the paths of the repository.
 * As the Studio has it now, unsaved changes included.
 */
import { assembleToolbox } from '../../../scripts/lib/assemble-toolbox.mjs';
import { publishedNames } from '../../../scripts/lib/compile-docs.mjs';
import { SITE_FILES } from '../../core/sitePages.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { getField } from '../../core/jsfields.js';
import { renderMarkdown } from '../../../lib/utils/renderMarkdown.js';
import { bookHtml } from '../../core/siteCopy.js';
import { STUDIO, docRel } from '../config.js';
import { flushEdits, getBackend, listFiles, readMany, ws } from '../state/workspace.js';

const PUBLIC = 'website/public';
const bytesOf = (base64) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

/** A file's bytes: hers when she changed it, else from the site itself, which is quicker, or from where the site is kept. */
export async function fileBytes(path, address) {
  const { drafts, branch, live } = ws.get();
  if (drafts[path]?.base64) return bytesOf(drafts[path].base64);
  const fromSite = async () => {
    const res = await fetch(address);
    return res.ok && !/text\/html/.test(res.headers.get('content-type') || '') ? new Uint8Array(await res.arrayBuffer()) : null;
  };
  const fromStore = async () => {
    const r = await getBackend().readBinary(branch, path);
    return r ? bytesOf(r.base64) : null;
  };
  for (const from of branch === live ? [fromSite, fromStore] : [fromStore, fromSite]) {
    try {
      const got = await from();
      if (got) return got;
    } catch {
      // the other way, then
    }
  }
  return null;
}

/** → { blob, name, missing }. `onProgress(done, all)` as the files come in. */
export async function takeCopy(onProgress = () => {}) {
  await flushEdits();
  const { default: JSZip } = await import('jszip');
  const assets = `${STUDIO.assetsDir}/`;
  const files = listFiles();
  const mdPaths = files.map((f) => f.path).filter((p) => p.endsWith('.md') && !p.startsWith(assets));
  const texts = await readMany([...mdPaths, ...Object.keys(SITE_FILES)]);
  const lost = mdPaths.filter((p) => texts[p] == null);
  if (lost.length) throw new Error(`${lost.length} of the pages couldn’t be read. Try again in a moment.`);

  const names = files.filter((f) => f.path.startsWith(assets)).map((f) => f.path.slice(assets.length));
  const asset = (name) => `/${assets}${encodeURIComponent(name)}`; // stands for the file until bookHtml asks where it is
  const { manifest, pages, usedAssets } = assembleToolbox({
    files: new Map(mdPaths.map((p) => [docRel(p), texts[p]])),
    assetMap: new Map(names.map((n) => [n, n])),
    assetUrl: asset,
    onError: () => {},
  });

  // Which files: what the toolbox's pages use, and what the site's words name.
  const want = new Map(); // path in the repository → its address on the site
  const onSite = publishedNames(names);
  for (const name of usedAssets) want.set(assets + name, `/docs-assets/${onSite.get(name)}`);
  for (const p of Object.keys(SITE_FILES)) for (const [, a] of (texts[p] || '').matchAll(/['"`(](\/[\w./-]+\.(?:pdf|png|jpe?g|webp|svg|gif|mp4|webm))['"`)]/gi)) want.set(PUBLIC + a, a);

  const zip = new JSZip();
  const have = new Set();
  const missing = [];
  const queue = [...want];
  let done = 0;
  onProgress(0, want.size);
  const worker = async () => {
    while (queue.length) {
      const [path, address] = queue.shift();
      const bytes = await fileBytes(path, address);
      if (bytes) {
        have.add(path);
        zip.file(`files/${path}`, bytes, { compression: 'STORE' }); // pictures, films and PDFs are packed already
      } else missing.push(path);
      onProgress(++done, want.size);
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  for (const [path, text] of Object.entries(texts)) if (text != null) zip.file(`files/${path}`, text);

  const value = (file, name) => {
    try {
      return getField(texts[file] ?? '', name);
    } catch {
      return undefined; // its file is in the copy all the same
    }
  };
  const words = SITE_PAGES.filter((p) => p.live && !p.off).map((p) => ({ title: p.name, address: p.live, values: Object.entries(p.files).flatMap(([file, f]) => f.names.map((n) => [n, value(file, n)])) }));
  const today = new Date();
  const html = bookHtml({
    site: { name: STUDIO.siteName, host: STUDIO.siteHost, url: STUDIO.siteUrl },
    when: today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    toolbox: { name: STUDIO.spaceName, manifest, pages },
    words,
    markdown: renderMarkdown,
    missing: missing.sort(),
    fileAt: (address) => {
      const path = address.startsWith(`/${assets}`) ? decodeURIComponent(address.slice(1)) : PUBLIC + address;
      return have.has(path) ? `files/${path.split('/').map(encodeURIComponent).join('/')}` : null;
    },
  });
  zip.file('Open this.html', html);
  return { blob: await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }), name: `${STUDIO.siteHost}-${today.toLocaleDateString('sv-SE')}.zip`, missing };
}
