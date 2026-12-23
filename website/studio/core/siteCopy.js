/**
 * siteCopy.js — the whole site as one page that opens without the site:
 * the readable half of the copy someone can take home (app/lib/takeCopy.js
 * puts it in a zip with the files themselves).
 *
 * Every page of the toolbox in order, the site's own pages, the papers and the
 * words of the other pages. Nothing in it needs a click, a script or a
 * connection: tabs stand under each other, expandables are open, and a link
 * to a page that is in here jumps to it. It prints as a book.
 *
 * Pure: no DOM, no Node APIs (test/site-copy.test.mjs).
 */
import { buildTopology, numberOf } from '../../pages/toolbox/topology.js';
import { pathOf } from '../../pages/toolbox/address.js';
import { vancouver } from '../../pages/publications/citations.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const anchor = (slug) => `p-${slug.replace(/[^\w-]+/g, '-') || 'start'}`;

// --- a page's text ----------------------------------------------------------

/** The toolbox's blocks (pages/toolbox/DocsNode.jsx) as plain HTML. `titleOf(slug)` names a page. */
export function blocksHtml(node, ctx) {
  if (!node) return '';
  if (Array.isArray(node)) return node.map((n) => blocksHtml(n, ctx)).join('');
  const kids = () => blocksHtml(node.children || [], ctx);
  const link = (href, inner) => `<a href="${esc(href)}">${inner}</a>`;
  const boxes = (list) => (list || []).map((c) => blocksHtml(c.children || [], ctx));
  switch (node.type) {
    case 'text': return esc(node.value);
    case 'paragraph': return `<p>${kids()}</p>`;
    case 'heading': {
      const h = `h${Math.min((node.depth || 2) + 1, 6)}`;
      return `<${h} id="${ctx.at}--${esc(node.id)}">${kids()}</${h}>`;
    }
    case 'strong': return `<strong>${kids()}</strong>`;
    case 'emphasis': return `<em>${kids()}</em>`;
    case 'delete': return `<del>${kids()}</del>`;
    case 'inlineCode': return `<code>${esc(node.value)}</code>`;
    case 'break': return '<br>';
    case 'thematicBreak': return '<hr>';
    case 'link': return link(node.href, kids());
    case 'image': return `<img src="${esc(node.src)}" alt="${esc(node.alt)}">`;
    case 'figure': return !node.src ? '' : `<figure><img src="${esc(node.src)}" alt="${esc(node.alt)}">${node.caption ? `<figcaption>${esc(node.caption)}</figcaption>` : ''}</figure>`;
    case 'list': return node.ordered ? `<ol${node.start > 1 ? ` start="${Number(node.start)}"` : ''}>${kids()}</ol>` : `<ul>${kids()}</ul>`;
    case 'listItem': return node.checked == null ? `<li>${kids()}</li>` : `<li class="task">${kids()}</li>`;
    case 'blockquote': return `<blockquote>${kids()}</blockquote>`;
    case 'code': return `${node.title ? `<p><strong>${esc(node.title)}</strong></p>` : ''}<pre>${esc(node.value)}</pre>`;
    case 'table': {
      const headed = (node.children || []).some((r) => (r.children || []).length > 1);
      return `<table>${(node.children || []).map((r, i) => `<tr>${(r.children || []).map((c) => (headed && !i ? `<th>${blocksHtml(c.children || [], ctx)}</th>` : `<td>${blocksHtml(c.children || [], ctx)}</td>`)).join('')}</tr>`).join('')}</table>`;
    }
    case 'hint': return `<div class="box">${kids()}</div>`;
    case 'tabs': return (node.children || []).filter((c) => c.type === 'tab').map((t) => `<div class="part"><p><strong>${esc(t.title)}</strong></p>${blocksHtml(t.children || [], ctx)}</div>`).join('');
    case 'details': return `<div class="part"><p><strong>${esc(node.summary)}</strong></p>${kids()}</div>`;
    case 'stepper': return `<ol>${boxes(node.children).map((s) => `<li>${s}</li>`).join('')}</ol>`;
    case 'columns': return boxes(node.children).join('');
    case 'cards':
      return `<div class="cards">${(node.cards || [])
        .map((c) => {
          const mark = { check: '✓ ', cross: '✗ ' }[c.mark] || '';
          const go = c.href && !/<a\b/i.test(c.body || '');
          return `<div class="box">${c.src ? `<img src="${esc(c.src)}" alt="${esc(c.alt)}">` : ''}${mark}${go ? link(c.href, c.body || esc(c.href)) : c.body || ''}</div>`;
        })
        .join('')}</div>`;
    case 'embed': return `<p>${link(node.url, (node.children || []).length ? blocksHtml(node.children, ctx) : esc(node.url))}</p>`;
    case 'file': return `<p>${link(node.src, esc(node.name || node.src))}${node.caption ? ` ${esc(node.caption)}` : ''}</p>`;
    case 'button': return `<p>${link(node.href, esc(node.label))}</p>`;
    case 'contentRef': return `<p>${node.slug != null ? link(pathOf(node.slug), esc(ctx.titleOf(node.slug))) : link(node.href || node.url, esc(node.url || node.href))}</p>`;
    case 'pageList': return `<ul>${ctx.childrenOf(node.of).map((s) => `<li>${link(pathOf(s), esc(ctx.titleOf(s)))}</li>`).join('')}</ul>`;
    case 'worldmap': return ''; // drawn by the site; the wards on it have pages of their own
    case 'html': return /^\s*<\/?(ul|ol|li)\s*>\s*$/i.test(node.value || '') ? '' : node.value || '';
    default: return kids();
  }
}

// --- the words of the site's other pages ------------------------------------

export const MACHINE = /^(id|key|alt|variant|orientation|type|kind|slug|icon|href|to|link|url|src|video|poster|image|logo|preview|pdf|target|page|about|by|day|color|canonicalPath|\w+(Link|Targets?|Url|Id))$/;
export const isWords = (s) => typeof s === 'string' && /\p{L}/u.test(s) && !/^(\/|#|https?:|mailto:)\S*$/.test(s) && !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(s);
const LINE = /^(first|second)?line/i;
const flat = (html) => html.replace(/<[^>]*>/g, ' ').replace(/[\s‑-]+/g, ' ').trim().toLowerCase();

/**
 * The words in an exported value of a page, in order, as HTML: a title or
 * heading as a heading, the rest as text. Names, addresses and pictures are left out.
 */
export function wordsHtml(value, markdown) {
  const out = [];
  const text = (s) => out.push(/\n|\*\*|\]\(/.test(s) ? markdown(s) : `<p>${esc(s)}</p>`);
  const walk = (v) => {
    if (isWords(v)) return text(v);
    if (Array.isArray(v)) {
      // Words that are drawn one by one: [{ text }, { text }].
      if (v.length > 1 && v.every((x) => typeof x?.text === 'string' && x.text.length < 30 && !/\s/.test(x.text.trim()))) return text(v.map((x) => x.text.trim()).join(' '));
      return v.forEach(walk);
    }
    if (!v || typeof v !== 'object' || v.$ref || v.$call) return undefined;
    const entries = Object.entries(v).filter(([k]) => !MACHINE.test(k) && !k.startsWith('$'));
    // A line that is drawn in pieces has the whole of it as `label` (the phone's panels).
    if (isWords(v.label) && v.lines) return text(v.label);
    const own = entries.filter(([, x]) => isWords(x));
    const head = own.find(([k]) => k === 'title' || k === 'heading');
    if (head) out.push(`<h3>${esc(head[1])}</h3>`);
    // Pieces of one sentence: firstLine, secondLine; line1, line2…
    const pieces = own.filter(([k]) => LINE.test(k));
    if (pieces.length > 1) text(pieces.map(([, x]) => x.trim()).join(' '));
    for (const e of entries) if (e !== head && !(pieces.length > 1 && pieces.includes(e))) walk(e[1]);
    return undefined;
  };
  walk(value);
  return out;
}

const paperAnchor = (slug) => `paper-${slug}`;
function papersHtml(records, order, slugs, markdown) {
  const ids = [...new Set([...(order || []), ...Object.keys(records)])].filter((id) => records[id]);
  return ids.map((id) => {
    const r = records[id];
    return `<h3${slugs?.[id] ? ` id="${paperAnchor(esc(slugs[id]))}"` : ''}>${esc(r.shortTitle || r.title)}</h3><p>${esc(vancouver(r))}</p>${r.pdf ? `<p><a href="${esc(r.pdf)}">PDF</a></p>` : ''}${r.abstract ? markdown(r.abstract) : ''}`;
  });
}

const siteAnchor = (address) => `s-${address.replace(/\W+/g, '-')}`;
/** One of the site's pages, from its values: { title, address, values: [[NAME, value], …] } → HTML, each sentence once. */
function sitePageHtml({ title, address, values }, host, markdown) {
  const seen = new Set();
  const byName = Object.fromEntries(values);
  const parts = values.flatMap(([name, v]) => (name === 'publicationRecords' ? papersHtml(v || {}, byName.publicationOrder, byName.publicationSlugs, markdown) : /^publication(Slugs|Order)$/.test(name) ? [] : wordsHtml(v, markdown)));
  const once = parts.filter((h) => {
    const t = flat(h);
    return t && !seen.has(t) && seen.add(t);
  });
  return once.length ? `<section id="${siteAnchor(address)}"><h2>${esc(title)}</h2><p class="at">${esc(host + (address === '/' ? '' : address))}</p>${once.join('\n')}</section>` : '';
}

// --- the book ---------------------------------------------------------------

/**
 * → the page, as a string.
 *   site     { name, host, url }
 *   when     '22 December 2026'
 *   toolbox  { name, manifest, pages }, from assembleToolbox
 *   words    [{ title, address, values }]: the site's other pages
 *   fileAt   (address on the site) → where that file is in the copy, or null
 *   markdown the site's own way to draw a page's text (lib/utils/renderMarkdown.js needs the built toolbox, so it is handed in)
 *   missing  files that couldn't be fetched, by name
 */
export function bookHtml({ site, when, toolbox, words = [], fileAt = () => null, missing = [], markdown = esc }) {
  const { manifest, pages } = toolbox;
  const topology = buildTopology(manifest.sections);
  const titleOf = (slug) => manifest.pages[slug]?.title || slug;
  const children = new Map();
  const order = [];
  const list = (items, depth) =>
    items?.length
      ? `<ul>${items
          .map((n) => {
            const here = n.slug != null && manifest.pages[n.slug];
            if (here) order.push({ slug: n.slug, depth });
            children.set(n.slug, (n.children || []).map((c) => c.slug).filter((s) => manifest.pages[s]));
            const num = here ? numberOf(topology, n.slug) : '';
            return `<li>${num ? `${esc(num)} ` : ''}${here ? `<a href="#${anchor(n.slug)}">${esc(n.title)}</a>` : esc(n.title)}${list(n.children, depth + 1)}</li>`;
          })
          .join('')}</ul>`
      : '';
  const contents = manifest.sections.map((s) => `${s.title ? `<p>${esc(s.title)}</p>` : ''}${list(s.items, 0)}`).join('');
  const ownContents = list(manifest.own, 0);
  const has = new Set(order.map((o) => o.slug));
  const jump = new Map([...has].map((s) => [pathOf(s), anchor(s)]));
  for (const w of words) {
    jump.set(w.address, siteAnchor(w.address));
    const slugs = w.values.find(([name]) => name === 'publicationSlugs')?.[1];
    for (const slug of Object.values(slugs || {})) jump.set(`${w.address}/${slug}`, paperAnchor(slug));
  }

  // Addresses of the site: a page in here, a file in the copy, or the site itself.
  const reach = (html, at) =>
    html.replace(/\b(href|src)=(["'])([^"']*)\2/g, (all, attr, q, to) => {
      if (/^#/.test(to) && at) return `${attr}="#${at}--${to.slice(1)}"`;
      if (/^broken-reference/.test(to)) return ''; // a link GitBook had lost already
      if (!to.startsWith('/') || to.startsWith('//')) return all;
      const [path, hash] = to.split('#');
      const file = fileAt(path);
      if (file) return `${attr}="${esc(file)}"`;
      const here = jump.get(path.replace(/(.)\/$/, '$1'));
      if (attr === 'href' && here) return `href="#${here}${hash ? `--${hash}` : ''}"`;
      return `${attr}="${esc(site.url + to)}"`;
    });

  const body = order
    .map(({ slug, depth }) => {
      const at = anchor(slug);
      const meta = manifest.pages[slug];
      const page = pages[meta.file];
      const num = numberOf(topology, slug);
      const inner = blocksHtml(page?.ast?.children || [], { at, titleOf, childrenOf: (s) => children.get(s) || [] });
      return `<section id="${at}"${depth ? '' : ' class="new"'}><h2>${num ? `<span>${esc(num)}</span> ` : ''}${esc(meta.title)}</h2>${meta.description ? `<p class="lede">${esc(meta.description)}</p>` : ''}${reach(inner, at)}</section>`;
    })
    .join('\n');
  const others = words.map((w) => reach(sitePageHtml(w, site.host, markdown))).filter(Boolean).join('\n');
  // A link to a heading that isn't there goes to its page; one to a page without words here, to the site.
  const ids = new Set([...`${body}${others}`.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const land = (html) => html.replace(/href="#([^"]+)"/g, (all, to) => (ids.has(to) ? all : ids.has(to.split('--')[0]) ? `href="#${to.split('--')[0]}"` : `href="${esc(site.url)}"`));

  // Pictures a page shows from someone else's website: not ours to have, and gone without a connection.
  const elsewhere = [...new Set([...body.matchAll(/<img\b[^>]*\bsrc="(https?:[^"]+)"/g)].map((m) => m[1]))].filter((src) => !src.startsWith(site.url));

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="script-src 'none'; object-src 'none'; frame-src 'none'">
<title>${esc(site.name)}, ${esc(when)}</title>
<style>${CSS}</style>
</head>
<body>
<header>
<h1>${esc(site.name)}</h1>
<p class="lede">Everything written on ${esc(site.host)}, as it was in the Studio on ${esc(when)}.</p>
<p>This page needs nothing but a browser, and prints as a book. The folder <strong>files</strong> beside it holds the pages as they are kept, with their pictures, videos and PDFs. Someone who builds websites can start from those.</p>
<p>Not in it: the history of changes, comments, visitor numbers, who may edit, pictures no page uses, and the words of pages built in code, such as a privacy page.</p>
${missing.length ? `<div class="box"><p><strong>These files couldn’t be fetched:</strong></p><ul>${missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>` : ''}
${elsewhere.length ? `<div class="box"><p><strong>These pictures stand on another website</strong> and are not in the copy. They show only with a connection, for as long as that website keeps them:</p><ul>${elsewhere.map((src) => `<li><a href="${src}">${src}</a></li>`).join('')}</ul></div>` : ''}
</header>
<nav><h2>Contents</h2>${contents ? `<h3>${esc(toolbox.name)}</h3>${contents}` : ''}${ownContents ? `<h3>Pages</h3>${ownContents}` : ''}${others ? '<h3><a href="#other">The words on the other pages</a></h3>' : ''}</nav>
<main>
${land(body)}
${others ? `<div id="other">\n${land(others)}\n</div>` : ''}
</main>
</body>
</html>
`;
}

const CSS = `
body{margin:0 auto;padding:40px 20px 80px;max-width:44rem;font:17px/1.6 Georgia,'Times New Roman',serif;color:#1d2430;background:#fff}
h1,h2,h3,h4,h5,h6{font-family:system-ui,sans-serif;line-height:1.25;color:#1c3664;margin:1.8em 0 .5em}
h1{font-size:2.2em;margin-top:0}h2{font-size:1.6em}h3{font-size:1.2em}h4,h5,h6{font-size:1em}
h2 span{color:#5b6675;font-weight:500}
a{color:#1f6a63}mark{background:none;color:inherit}.lede{font-size:1.1em;color:#444f5e}.at{color:#5b6675;margin-top:-.4em}
section{border-top:1px solid #d9dfe7;margin-top:3em}
img{max-width:100%;height:auto}figure{margin:1.5em 0}figcaption{font-size:.85em;color:#5b6675}
.box{border:1px solid #cdd6e0;border-radius:8px;padding:2px 16px;margin:1em 0}.box>img{margin:12px 0}
.part{margin:1em 0;padding-left:16px;border-left:3px solid #d9dfe7}
li{overflow-wrap:anywhere}nav ul{list-style:none;padding-left:1.1em;margin:.2em 0}nav>ul{padding-left:0}
.task{list-style:'☐ '}pre{white-space:pre-wrap;background:#f4f6f9;padding:12px;border-radius:8px}
table{border-collapse:collapse;width:100%;font-size:.92em}td,th{border:1px solid #cdd6e0;padding:6px 10px;text-align:left;vertical-align:top}
blockquote{margin:1em 0;padding-left:16px;border-left:3px solid #9fb0c3}
@media print{body{max-width:none;padding:0;font-size:11pt}a{color:inherit}.new,nav,#other{break-before:page}h2,h3,h4{break-after:avoid}img,.box,tr{break-inside:avoid}img{max-height:16cm}}
`;
