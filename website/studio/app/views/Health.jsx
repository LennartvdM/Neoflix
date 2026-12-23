/**
 * Health.jsx — "Site health": quality checks over every toolbox page.
 *
 * Two halves:
 *
 *   1. The checks (top of this file) are pure functions — no React, no
 *      workspace — so they can be tested in Node
 *      (studio/test/health.test.mjs). They read each page through the
 *      SAME compiler the site build uses (scripts/lib/compile-docs.mjs),
 *      so "this link is broken" here means it is broken on the live site,
 *      not just that a regex disagreed with it.
 *
 *   2. The view (bottom) reads every page (drafts included), runs the
 *      checks, and shows a score plus one collapsible group per check.
 *      It re-runs by itself as pages change; "Re-run checks" also picks up
 *      saves made elsewhere.
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw, Link2Off, ImageOff, ScanText, FileSearch, Heading, ListTree, Highlighter, ShieldAlert, StickyNote, Unlink, Copy as CopyIcon, FileText,
  FileQuestion, Globe, Archive, ChevronRight, CheckCircle2, AlertOctagon, AlertTriangle, Lightbulb, ArrowRight, PartyPopper, Plus, CalendarClock, SpellCheck, Check,
  Image as ImageIcon, Film, File as FileIcon, Hash,
  UserCheck,
} from 'lucide-react';
import { listFiles, useFiles, useWs, readMany, readVersion, refresh, writeText } from '../state/workspace.js';
import { findTypos, putRight } from '../../core/spelling.js';
import { loadSpeller, wordIsFine, wordsFine } from '../lib/speller.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { useSummary, addExistingToTree, flatten } from '../state/tree.js';
import { href } from '../lib/router.js';
import { STUDIO, docAbs, docRel } from '../config.js';
import { isImagePath, isVideoPath } from '../lib/gitsha.js';
import { assetPath } from '../lib/assets.js';
import { assetUrl } from '../state/workspace.js';
import { neededSlugs, pathOf, slugAt } from '../../../pages/toolbox/address.js';
import { checkedOn, inWords, isDue } from '../../../pages/toolbox/checked.js';
import { ROUTE_META } from '../../../shared/routeMeta.js';
import { CONTRIBUTIONS } from '../../../site.contributions.js';
import { PARTS } from '../../../site.parts.js';
import { getField } from '../../core/jsfields.js';
import { whoseSays, whoseState } from '../../core/whose.js';
import { loadWhose } from '../lib/whoseFiles.js';
import { useGranted } from '../state/mine.js';
import { closedAt, siteRefs } from '../../core/siteRefs.js';
import { SITE_FILES } from '../../core/sitePages.js';
import { compilePage, pageSlugFromRelPath, publishedNames, decodeEntities } from '../../../scripts/lib/compile-docs.mjs';
import TopBar, { ChangeRequestStrip } from '../components/TopBar.jsx';
import { Button, Badge, Spinner, timeAgo, useTick, toast } from '../components/ui.jsx';
import { assetUsage } from './Media.jsx';
import WatchPanel from '../components/WatchPanel.jsx';
import DiaryPanel from '../components/DiaryPanel.jsx';
import { refreshWatch } from '../state/watch.js';
import '../styles/library.css';

// ===========================================================================
// 1. The checks (pure)
// ===========================================================================

/** Under this many words (and no images, cards or embeds) a page counts as very short. */
export const SHORT_PAGE_WORDS = 40;

/** Weight of each severity in the score. */
const WEIGHT = { error: 3, warning: 2, suggestion: 1 };

/**
 * Every check, in display order. `scope` says what the score divides by:
 * pages for page checks, files for the library check.
 */
export const CHECKS = [
  {
    id: 'broken-links',
    severity: 'error',
    title: 'Broken links',
    blurb: 'Links that lead nowhere on the live site.',
    clear: 'Every link leads somewhere real.',
  },
  {
    id: 'missing-files',
    severity: 'error',
    title: 'Missing files',
    blurb: 'Images, videos or downloads a page uses that aren’t in Files & media.',
    clear: 'Every file a page uses is in the library.',
  },
  {
    id: 'external-images',
    severity: 'error',
    title: 'Pictures visitors don’t see',
    blurb: 'The site shows only its own pictures. One that stands on another website stays invisible, and so does a place where a picture still has to go. Choose a file for it, or delete the block.',
    clear: 'Every picture is the site’s own.',
  },
  {
    id: 'alt-text',
    severity: 'warning',
    title: 'Images without alt text',
    blurb: 'Screen readers have nothing to read out for these images, and search engines can’t tell what they show. Select the image in the editor to add a description.',
    clear: 'Every image has alt text.',
  },
  {
    id: 'descriptions',
    severity: 'warning',
    title: 'Pages without a description',
    blurb: 'The description is the summary search engines and link previews show. Add one under the page title.',
    clear: 'Every page has a description.',
  },
  {
    id: 'headings',
    severity: 'warning',
    title: 'Skipped heading levels',
    blurb: 'A heading jumps more than one level, for example from Heading 2 straight to Heading 4. That breaks the page outline for screen readers.',
    clear: 'Headings step down one level at a time.',
  },
  {
    id: 'toc',
    severity: 'warning',
    title: 'Not in the table of contents',
    blurb: 'These pages exist but aren’t in the sidebar, so readers can only reach them through a direct link.',
    clear: 'Every page is in the table of contents.',
  },
  {
    id: 'formatting',
    severity: 'warning',
    title: 'Stray formatting',
    blurb: 'Formatting symbols that show up literally on the page, or bold that starts mid-word — often left behind by the GitBook export.',
    clear: 'No stray formatting symbols.',
  },
  {
    id: 'leftovers',
    severity: 'warning',
    title: 'Notes left on the page',
    blurb: 'What looks like a note to yourself or a gap still to fill, such as “???”, TODO or [map here]. Visitors read it as it stands.',
    clear: 'No notes to yourself on the pages.',
  },
  {
    id: 'typos',
    severity: 'warning',
    title: 'Probably a typo',
    blurb: 'Words that aren’t in the dictionary but are close to one that is, a word that stands there twice, a comma without a space. Correct it here, or say that the word is right and it won’t come back.',
    clear: 'No typos found.',
  },
  {
    id: 'lost-headings',
    severity: 'warning',
    title: 'Links to a heading that is gone',
    blurb: 'These links open the right page, but at its top: the heading they should go to was renamed or removed.',
    clear: 'Every link to a heading finds it.',
  },
  {
    id: 'insecure-links',
    severity: 'warning',
    title: 'Links using http://',
    blurb: 'Browsers warn about unencrypted links. Almost every site also works with https:// — try it and update the link.',
    clear: 'Every external link uses https://.',
  },
  {
    id: 'recheck',
    severity: 'warning',
    title: 'Checked more than a year ago',
    blurb: 'Visitors see at the foot of these pages when someone last checked them. Read the page again, and say at the bottom that it is still right.',
    clear: 'Every page with a date was checked in the past year.',
  },
  {
    id: 'duplicate-titles',
    severity: 'warning',
    title: 'Duplicate page titles',
    blurb: 'Pages with the same title are hard to tell apart in search results and browser tabs.',
    clear: 'Every page title is unique.',
  },
  {
    id: 'typed-numbers',
    severity: 'warning',
    title: 'Numbers typed into titles',
    blurb: 'Levels, chapters and pages are numbered for you, from the order they stand in. A number typed into a title shows up twice, and goes stale the moment a page moves.',
    clear: 'No title carries a typed number.',
  },
  {
    id: 'thin',
    severity: 'suggestion',
    title: 'Empty or very short pages',
    blurb: `Pages with no content, or fewer than ${SHORT_PAGE_WORDS} words and nothing else. Readers who land here may not find what they came for.`,
    clear: 'Every page has real content.',
  },
  {
    id: 'whose',
    severity: 'suggestion',
    scope: 'files',
    title: 'Whose is it, and did they agree?',
    blurb: 'Pictures, films and documents on a page for which nobody wrote down whose they are and whether the people in them agreed, or where that isn’t settled.',
    clear: 'For every file on a page it is written down whose it is, and that the people in it agreed.',
  },
  {
    id: 'unused-files',
    severity: 'suggestion',
    scope: 'files',
    title: 'Unused files',
    blurb: 'Files in the library that no page uses. They aren’t published, but they make the library harder to browse.',
    clear: 'Every file in the library is used.',
  },
];

// The compiler rewrites a reference to an existing asset into whatever
// ctx.assetUrl returns; this marker keeps the original file name.
const ASSET_MARK = 'studio-asset:';

const KIND_LABEL = {
  link: 'Link',
  button: 'Button',
  card: 'Card',
  'page-card': 'Page link',
  image: 'Image',
  figure: 'Image',
  file: 'File download',
  embed: 'Embed',
  cover: 'Cover image',
  html: 'Link',
};

const WHERE_LABEL = {
  title: 'Page title',
  heading: 'Heading',
  paragraph: 'Text',
  list: 'List',
  table: 'Table',
  quote: 'Quote',
  card: 'Card',
  caption: 'Caption',
  tab: 'Tab title',
  summary: 'Expandable title',
};

/** Asset file name from a reference as the build reads it (decodeURI, tail after .gitbook/assets/). */
export function refAssetName(ref) {
  let s = String(ref || '').trim();
  if (s.startsWith('<') && s.endsWith('>')) s = s.slice(1, -1);
  try {
    s = decodeURI(s);
  } catch {
    /* as written */
  }
  const m = s.match(/\.gitbook\/assets\/(.+)$/);
  return m ? m[1] : null;
}

const SITE_NEEDS = new Set(neededSlugs(Object.keys(ROUTE_META)));

/**
 * What a reference points at, the way the published site resolves it.
 * Expects hrefs as compilePage leaves them: internal page links already
 * rewritten to /toolbox/<slug>, existing assets to ASSET_MARK + name,
 * everything the build could not resolve left as written. `closed`: the
 * addresses of parts that are switched off.
 */
export function classifyRef(url, { pageSlugs, assets, closed = closedAt(PARTS, CONTRIBUTIONS) }) {
  const u = String(url || '').trim();
  if (!u || u.startsWith('#')) return { type: 'anchor' };
  if (u.startsWith(ASSET_MARK)) return { type: 'asset', name: u.slice(ASSET_MARK.length) };
  if (/\.gitbook\/assets\//.test(u)) {
    const name = refAssetName(u);
    return assets.has(name) ? { type: 'asset', name } : { type: 'missing-asset', name };
  }
  if (/^\/toolbox(?=[/#?]|$)/.test(u)) {
    const slug = u.replace(/^\/toolbox\/?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '');
    return pageSlugs.has(slug) ? { type: 'page', slug } : { type: 'missing-page', slug };
  }
  if (/^http:\/\//i.test(u)) return { type: 'insecure', host: hostOf(u) };
  if (/^https:\/\/app\.gitbook\.com(?:\/|$)/i.test(u)) return { type: 'gitbook-door' };
  if (/^https:\/\//i.test(u) || u.startsWith('//')) return { type: 'external', host: hostOf(u) };
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return { type: 'other' }; // mailto:, tel:
  if (u.startsWith('/')) {
    const at = u.replace(/[#?].*$/, '').replace(/\/+$/, '');
    if ([...closed].some((p) => at === p || at.startsWith(`${p}/`))) return { type: 'closed-page', at };
    // One of the site's own pages, a page of its code, or a file.
    const slug = slugAt(u);
    if (slug === null || pageSlugs.has(slug)) return slug ? { type: 'page', slug } : { type: 'site' };
    return SITE_NEEDS.has(slug.split('/').slice(0, 2).join('/').toLowerCase()) || slug.includes('.') ? { type: 'site' } : { type: 'missing-page', slug };
  }
  if (/^<?broken-reference/i.test(u)) return { type: 'gitbook-broken' };
  return { type: 'unresolved' };
}

/** The heading an address names: what stands after its #. */
function headingOf(url) {
  const h = String(url || '').split('#')[1] || '';
  try {
    return decodeURIComponent(h);
  } catch {
    return h; // a stray %
  }
}

function hostOf(u) {
  const m = String(u).match(/^(?:https?:)?\/\/([^/?#]+)/i);
  return m ? m[1].replace(/^www\./, '') : '';
}

/** Text a reader actually sees in an inline subtree (code and raw HTML left out). */
function visibleText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (node.type === 'break') return ' ';
  if (node.type === 'inlineCode' || node.type === 'code' || node.type === 'html') return '';
  return (node.children || []).map(visibleText).join('');
}

function htmlText(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))),
  );
}

/** The first paragraph with text, read as scripts/build-route-html.mjs reads it for a page's description. */
function firstParagraphText(node) {
  if (!node || typeof node !== 'object') return '';
  if (node.type === 'paragraph') {
    const text = collectText(node);
    if (text.trim()) return text;
  }
  for (const child of node.children || []) {
    const found = firstParagraphText(child);
    if (found) return found;
  }
  return '';
}
const collectText = (node) => (!node || typeof node !== 'object' ? '' : typeof node.value === 'string' ? node.value : (node.children || []).map(collectText).join(''));

const countWords = (text) => (String(text).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

/** A short window of `text` around [start, end), for quoting in a report. */
export function snippet(text, start, end, pad = 42) {
  let s = Math.max(0, start - pad);
  let e = Math.min(text.length, end + pad);
  // Cut at spaces, not mid-word.
  const sp = s > 0 ? text.indexOf(' ', s) : -1;
  if (sp !== -1 && sp < start) s = sp + 1;
  const ep = e < text.length ? text.lastIndexOf(' ', e) : -1;
  if (ep > end) e = ep;
  const pre = (s > 0 ? '…' : '') + text.slice(s, start);
  return { text: `${pre}${text.slice(start, end)}${text.slice(end, e)}${e < text.length ? '…' : ''}`, start: pre.length, end: pre.length + (end - start) };
}

/** Markdown that survived into what readers see. Matched on visible text, so real bold/italic never trips it. */
const STRAY = [
  { re: /\{%[^%]*%\}/g, label: 'Leftover GitBook tag', why: 'A GitBook block the site doesn’t understand shows up as text.' },
  // A literal pair ("**bold **") is one slip, not two.
  { re: /\*\*[^*]{1,80}?\*\*/g, label: 'Literal asterisks', why: 'These were meant to make text bold, but show up as-is.' },
  { re: /\*{2,}/g, label: 'Literal asterisks', why: 'These were meant to make text bold, but show up as-is.' },
  { re: /(?<![\p{L}\p{N}_*])\*(?=[^\s*])(?:[^*]*?[^\s*])?\*(?![\p{L}\p{N}_*])/gu, label: 'Literal asterisks', why: 'These were meant to make text italic, but show up as-is.' },
  { re: /(?<![\p{L}\p{N}_])(__?)(?=[^\s_])(?:[^_]*?[^\s_])?\1(?![\p{L}\p{N}_])/gu, label: 'Literal underscores', why: 'These were meant to make text italic or bold, but show up as-is.' },
];

// Bare URLs in text legitimately contain _ and *; blank them out (same length, so offsets hold).
const maskUrls = (t) => t.replace(/\b(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w-]+\.[\w.-]+/g, (m) => ' '.repeat(m.length));

export function findStrayFormatting(text) {
  const clean = String(text || '').replace(/\s+/g, ' ');
  const masked = maskUrls(clean);
  const out = [];
  const taken = [];
  for (const p of STRAY) {
    for (const m of masked.matchAll(p.re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (taken.some(([a, b]) => start < b && end > a)) continue;
      taken.push([start, end]);
      out.push({ label: p.label, why: p.why, match: m[0], quote: snippet(clean, start, end) });
    }
  }
  return out.sort((a, b) => a.quote.start - b.quote.start);
}

/**
 * What someone wrote for themselves, or left open, and forgot. `whole`: the
 * text is a paragraph or a heading by itself, where "[map]" can only be a gap;
 * inside a sentence or a sample letter, square brackets are often meant.
 */
export function findLeftovers(text, whole = false) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  const masked = maskUrls(clean);
  const found = [
    [/\?{2,}/g, 'Question marks'],
    [/\b(?:TODO|TBD|TBC|FIXME|XXX+)\b/g, 'Still to do'],
    [/\blorem ipsum\b/gi, 'Filler text'],
    [/\[(?:insert|add|fill in|placeholder|to do|todo|vul|hier komt|nog)\b[^\[\]]{0,80}\]/gi, 'Still to fill in'],
    ...(whole ? [[/^\[[^\[\]]*\p{L}[^\[\]]*\]$/gu, 'Still to fill in']] : []),
  ].flatMap(([re, label]) => [...masked.matchAll(re)].map((m) => ({ label, start: m.index, end: m.index + m[0].length })));
  return found
    .sort((a, b) => a.start - b.start)
    .filter((f, i) => !found.slice(0, i).some((g) => f.start < g.end))
    .map((f) => ({ label: f.label, quote: snippet(clean, f.start, f.end) }));
}

/** Words that give a language away: one is in the text of nearly every sentence. */
const TELLTALE = {
  English: new Set('the and to for with that are from this which your by be or it'.split(' ')),
  Dutch: new Set('de het een van die en niet voor zijn op met dat ook worden wordt bij naar maar aan om te er dit deze'.split(' ')),
};
/** { English, Dutch }: how many different telltale words a text has. */
function languageOf(text) {
  const words = new Set(String(text).toLowerCase().match(/\p{L}+/gu) || []);
  return Object.fromEntries(Object.entries(TELLTALE).map(([name, set]) => [name, [...words].filter((w) => set.has(w)).length]));
}
/** A page with more than this many texts in the other language is in two languages on purpose. */
const MEANT = 3;

/** The language most of the texts are in, or null on a site in two. */
function siteLanguage(reports) {
  const texts = { English: 0, Dutch: 0 };
  for (const r of reports) for (const { tells } of r.texts) if (tells.English !== tells.Dutch) texts[tells.English > tells.Dutch ? 'English' : 'Dutch']++;
  const [site, other] = texts.Dutch > texts.English ? ['Dutch', 'English'] : ['English', 'Dutch'];
  return texts[site] < 3 * texts[other] ? null : site;
}

/** Texts in another language than the rest of the site: often a note between colleagues. */
function otherLanguage(reports) {
  const site = siteLanguage(reports);
  if (!site) return [];
  const other = site === 'Dutch' ? 'English' : 'Dutch';
  return reports.flatMap((r) => {
    const hits = r.texts.filter((t) => t.tells[other] >= 3 && t.tells[other] >= 3 * t.tells[site]);
    return hits.length > MEANT ? [] : hits.map((t) => ({ r, label: `In ${other}`, where: t.where, text: t.text }));
  });
}

const LETTER_END = /[\p{L}\p{N}]$/u;
const LETTER_START = /^[\p{L}\p{N}]/u;

/** Bold/italic that starts or ends inside a word ("Creatin**g your d**ream team"). */
function findMidWordFormatting(parent, where, out) {
  const kids = parent.children || [];
  kids.forEach((k, i) => {
    if (k.type === 'strong' || k.type === 'emphasis') {
      const inner = visibleText(k);
      const before = kids[i - 1]?.type === 'text' ? kids[i - 1].value : '';
      const after = kids[i + 1]?.type === 'text' ? kids[i + 1].value : '';
      const startsMid = LETTER_END.test(before) && LETTER_START.test(inner);
      // "**API**s" is a plural, not an accident.
      const endsMid = LETTER_END.test(inner) && LETTER_START.test(after) && !/^s(?![\p{L}\p{N}])/u.test(after);
      if (startsMid || endsMid) {
        const mark = k.type === 'strong' ? '**' : '*';
        const pre = before.replace(/\s+/g, ' ');
        const text = `${pre}${mark}${inner}${mark}${after.replace(/\s+/g, ' ')}`;
        out.push({
          label: `${k.type === 'strong' ? 'Bold' : 'Italic'} ${startsMid ? 'starts' : 'ends'} mid-word`,
          why: 'Only part of a word is formatted — usually a slip when the text was edited.',
          where,
          quote: snippet(text, pre.length, pre.length + inner.length + mark.length * 2),
        });
      }
    }
    if (k.children) findMidWordFormatting(k, where, out);
  });
}

/**
 * Read one page the way the site build reads it and collect what the
 * checks need. `raw` is the file's text (front matter included), `rel` its
 * path under docs-content/. ctx: { assetMap: Map<name, safeName>, pageSlugs: Set }.
 */
export function inspectPage(raw, rel, { assetMap = new Map(), pageSlugs = new Set() } = {}) {
  const usedAssets = new Set();
  const { title, frontmatter, ast } = compilePage(String(raw ?? ''), rel, {
    assetMap,
    pageSlugs,
    usedAssets,
    assetUrl: (name) => ASSET_MARK + name,
  });
  const r = {
    rel,
    slug: pageSlugFromRelPath(rel),
    title: String(title || '').trim(),
    description: typeof frontmatter.description === 'string' ? frontmatter.description.trim() : '',
    checked: checkedOn(frontmatter),
    lead: firstParagraphText(ast).replace(/\s+/g, ' ').trim(), // what search results fall back on
    words: 0,
    media: 0, // images, embeds, cards… — content that isn't words
    refs: [], // { url, text, kind, where }
    images: [], // { src, alt, kind }
    skips: [], // { from, to, text }
    stray: [], // { label, why, quote, where }
    left: [], // { label, quote, where, text }: findLeftovers
    texts: [], // { text, tells, where }: which language each is in
    prose: [], // { text, tells, where }: all of it, for the typos
    ids: new Set(), // what a link can go to with #…
    usedAssets,
  };

  const strayIn = (text, where) => {
    for (const s of findStrayFormatting(text)) r.stray.push({ ...s, where });
    for (const s of findLeftovers(text, where === 'paragraph' || where === 'heading')) r.left.push({ ...s, where, text });
    const tells = languageOf(text);
    if (text) r.prose.push({ text, tells, where });
    if (tells.English || tells.Dutch) r.texts.push({ text, tells, where });
  };
  strayIn(r.title, 'title');
  if (typeof frontmatter.cover === 'string' && frontmatter.cover) r.refs.push({ url: frontmatter.cover, text: '', kind: 'cover', where: 'cover' });

  let prevDepth = 1; // the title is the page's Heading 1
  const walk = (node, where) => {
    const t = node.type;
    if (t === 'listItem') where = 'list';
    else if (t === 'tableCell' || t === 'table') where = 'table';
    else if (t === 'blockquote') where = 'quote';
    else if (t === 'heading') where = 'heading';

    if (t === 'paragraph' || t === 'heading' || t === 'tableCell') {
      const text = visibleText(node);
      r.words += countWords(text);
      strayIn(text, where);
      findMidWordFormatting(node, where, r.stray);
    }
    if (t === 'heading') {
      if (node.depth > prevDepth + 1) r.skips.push({ from: prevDepth, to: node.depth, text: visibleText(node).trim() });
      prevDepth = node.depth;
      if (node.id) r.ids.add(node.id);
    }

    switch (t) {
      case 'link':
        r.refs.push({ url: node.href, text: visibleText(node).trim(), kind: 'link', where });
        break;
      case 'button':
        r.refs.push({ url: node.href, text: node.label || '', kind: 'button', where: 'button' });
        break;
      case 'contentRef':
        r.media++;
        r.refs.push({ url: node.slug != null ? pathOf(node.slug) : node.href || node.url, text: node.url || '', kind: 'page-card', where: 'card' });
        break;
      case 'cards':
        for (const c of node.cards || []) {
          r.media++;
          const text = htmlText(c.body).replace(/\s+/g, ' ').trim();
          r.words += countWords(text);
          strayIn(text, 'card');
          if (c.href) r.refs.push({ url: c.href, text: text.slice(0, 80), kind: 'card', where: 'card' });
          if (c.src) {
            r.refs.push({ url: c.src, text: '', kind: 'image', where: 'card' });
            r.images.push({ src: c.src, alt: c.alt || '', kind: 'card' });
          }
        }
        break;
      case 'image':
      case 'figure':
        r.media++;
        r.refs.push({ url: node.src, text: node.alt || '', kind: t, where });
        r.images.push({ src: node.src, alt: node.alt || '', kind: t });
        if (node.caption) strayIn(htmlText(node.caption), 'caption');
        break;
      case 'file':
        r.media++;
        r.refs.push({ url: node.src, text: node.caption || node.name || '', kind: 'file', where });
        break;
      case 'embed':
        r.media++;
        r.refs.push({ url: node.url, text: '', kind: 'embed', where });
        break;
      case 'worldmap':
      case 'pageList':
      case 'code':
        r.media++;
        break;
      case 'tab':
        strayIn(node.title || '', 'tab');
        break;
      case 'details':
        strayIn(node.summary || '', 'summary');
        r.words += countWords(node.summary || '');
        break;
      case 'html':
        // Raw HTML reaches the site untouched: whatever it points at is used verbatim.
        for (const m of String(node.value || '').matchAll(/\bid="([^"]+)"/g)) r.ids.add(m[1]);
        for (const m of String(node.value || '').matchAll(/<(a|img)\b[^>]*?\b(href|src)="([^"]*)"/gi)) {
          const isImg = m[1].toLowerCase() === 'img';
          r.refs.push({ url: decodeEntities(m[3]), text: '', kind: isImg ? 'image' : 'html', where });
          if (isImg) r.images.push({ src: decodeEntities(m[3]), alt: (m[0].match(/\balt="([^"]*)"/i) || [])[1] || '', kind: 'image' });
        }
        break;
      default:
    }
    for (const c of node.children || []) walk(c, where);
  };
  for (const c of ast.children || []) walk(c, 'paragraph');
  return r;
}

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Run every check over inspected pages.
 *
 *   reports     inspectPage() results
 *   assetNames  file names in .gitbook/assets (drafts included)
 *   toc         { listed: Set<rel>, entries: [{ title, path }] } from the
 *               table of contents, or null when it isn't loaded
 *   usage       optional Map<assetName, Set<rel>> — which pages use each
 *               file. Defaults to what the compiled pages reference.
 *   order       optional Map<rel, index> to sort items like the sidebar
 *   site        [{ id, title, refs, pictures }]: the site's own pages (core/siteRefs.js)
 *   closed      the addresses that are switched off
 *
 * Returns { groups: [{ ...check, items, failing, checked }], totals, score }.
 */
export function runChecks(reports, { assetNames = [], toc = null, usage = null, order = null, today = new Date().toLocaleDateString('sv-SE'), speller = null, fine, site = [], closed, whose } = {}) {
  const pageSlugs = new Set(reports.map((r) => r.slug));
  const assets = new Set(assetNames);
  const rels = new Set(reports.map((r) => r.rel));
  const items = Object.fromEntries(CHECKS.map((c) => [c.id, []]));
  const used = new Map();
  const bySlug = new Map(reports.map((r) => [r.slug, r]));
  const use = (name, rel) => (used.get(name) || used.set(name, new Set()).get(name)).add(rel);

  for (const r of reports) {
    const page = { rel: r.rel, title: r.title || r.rel };
    for (const name of r.usedAssets || []) use(name, r.rel);
    r.refs.forEach((ref, i) => {
      const c = classifyRef(ref.url, { pageSlugs, assets, closed });
      const kind = KIND_LABEL[ref.kind] || 'Link';
      const key = `${r.rel}#ref${i}`;
      const quote = ref.text ? { text: ref.text, start: 0, end: ref.text.length } : null;
      if (c.type === 'asset') use(c.name, r.rel);
      const heading = c.type === 'page' || c.type === 'anchor' ? headingOf(ref.url) : '';
      if (heading) {
        const to = c.type === 'page' ? bySlug.get(c.slug) : r;
        if (to && !to.ids.has(heading)) {
          items['lost-headings'].push({ ...page, key: `${key}h`, kind, quote, detail: `Should go to the heading “${heading.replace(/-/g, ' ')}” ${to === r ? 'on this page' : `on “${to.title || to.rel}”`}. Click the link in the editor, then the pencil, to choose one that is there.`, target: heading });
        }
      }
      if (c.type === 'missing-page') {
        items['broken-links'].push({ ...page, key, kind, quote, detail: `Goes to “${c.slug ? pathOf(c.slug) : 'the toolbox home'}”, which isn’t a page.`, target: c.slug });
      } else if (c.type === 'closed-page') {
        items['broken-links'].push({ ...page, key, kind, quote, detail: `Goes to “${c.at}”, which is switched off. Take the link away, or switch that part on.`, target: c.at });
      } else if (c.type === 'gitbook-broken') {
        items['broken-links'].push({ ...page, key, kind, quote, detail: 'GitBook marked this link as broken: the page it pointed to was moved or deleted. Link it to a page again.' });
      } else if (c.type === 'gitbook-door') {
        items['broken-links'].push({ ...page, key, kind, quote, detail: 'Goes to GitBook’s own editor, where visitors are asked to sign in. Link it to a page of this site.', target: ref.url });
      } else if (c.type === 'unresolved') {
        items['broken-links'].push({ ...page, key, kind, quote, detail: `Doesn’t lead to a toolbox page: “${ref.url}”.`, target: ref.url });
      } else if (c.type === 'missing-asset') {
        items['missing-files'].push({ ...page, key, kind, quote: null, detail: `Uses “${c.name}”, which isn’t in Files & media.`, asset: c.name });
      } else if (c.type === 'insecure' && ref.kind !== 'cover') {
        items['insecure-links'].push({ ...page, key, kind, quote, detail: ref.url, target: ref.url });
      }
      if ((ref.kind === 'image' || ref.kind === 'figure') && (c.type === 'external' || c.type === 'insecure')) {
        items['external-images'].push({ ...page, key: `${key}x`, kind, quote: null, detail: `Stands on ${c.host || 'another website'}.`, target: ref.url });
      } else if (ref.kind === 'figure' && !ref.url) {
        items['external-images'].push({ ...page, key: `${key}x`, kind, quote: null, detail: ref.text ? `Still to be chosen: “${ref.text}”.` : 'Still to be chosen.' });
      }
    });

    r.images.forEach((img, i) => {
      if (img.alt.trim() || !img.src) return;
      const c = classifyRef(img.src, { pageSlugs, assets });
      const name = c.name || String(img.src).split(/[?#]/)[0].split('/').pop();
      items['alt-text'].push({ ...page, key: `${r.rel}#img${i}`, kind: KIND_LABEL[img.kind] || 'Image', quote: null, detail: name, asset: c.type === 'asset' ? c.name : null });
    });

    if (!r.description) items.descriptions.push({ ...page, key: r.rel });

    if (isDue(r.checked, today)) items.recheck.push({ ...page, key: r.rel, detail: `Last checked on ${inWords(r.checked)}.` });

    r.skips.forEach((s, i) => {
      const text = s.text || '(empty heading)';
      items.headings.push({
        ...page,
        key: `${r.rel}#h${i}`,
        kind: `${s.from === 1 ? 'Title' : `Heading ${s.from}`} → Heading ${s.to}`,
        quote: { text, start: 0, end: text.length, plain: true },
        detail: s.from === 1 ? `Jumps from the page title straight to Heading ${s.to}.` : `Jumps from Heading ${s.from} straight to Heading ${s.to}.`,
      });
    });

    r.stray.forEach((s, i) => {
      items.formatting.push({ ...page, key: `${r.rel}#f${i}`, kind: `${s.label} · ${WHERE_LABEL[s.where] || 'Text'}`, quote: s.quote, detail: s.why, bold: /mid-word/.test(s.label) });
    });

    r.left.forEach((s, i) => {
      items.leftovers.push({ ...page, key: `${r.rel}#l${i}`, kind: `${s.label} · ${WHERE_LABEL[s.where] || 'Text'}`, quote: s.quote });
    });

    const typed = /^\s*(?:level\s+\d+\s*[:.–-]|\d+(?:\.\d+)*\.?(?=\s+\S))/i.exec(r.title || '');
    if (typed) {
      items['typed-numbers'].push({
        ...page,
        key: r.rel,
        kind: 'Title',
        quote: { text: r.title, start: 0, end: typed[0].length, plain: true },
        detail: 'Remove the number from the title: the toolbox adds the right one.',
      });
    }

    if (!r.words && !r.media) items.thin.push({ ...page, key: r.rel, kind: 'Empty', detail: 'This page has no content yet.' });
    else if (r.words < SHORT_PAGE_WORDS && !r.media) items.thin.push({ ...page, key: r.rel, kind: 'Very short', detail: `Only ${r.words} word${r.words === 1 ? '' : 's'}.` });
  }

  otherLanguage(reports).forEach(({ r, label, where, text }, i) => {
    if (r.left.some((s) => s.text === text)) return; // one text, one line: a note with question marks is listed already
    const quote = { ...snippet(text.replace(/\s+/g, ' ').trim(), 0, 90), plain: true };
    items.leftovers.push({ rel: r.rel, title: r.title || r.rel, key: `${r.rel}#t${i}`, kind: `${label} · ${WHERE_LABEL[where] || 'Text'}`, quote });
  });

  // Typos, in English: the only dictionary there is.
  const english = siteLanguage(reports) === 'English';
  if (speller && english) {
    const prose = reports.flatMap((r) => r.prose.filter((t) => t.tells.Dutch <= t.tells.English).map((t) => ({ r, where: t.where, text: t.text.replace(/\s+/g, ' ').trim() })));
    findTypos(prose, speller, { fine }).forEach(({ r, where, text, start, end, word, better }, i) => {
      if (r.left.some((s) => s.text === text)) return; // a note, listed already
      items.typos.push({ rel: r.rel, title: r.title || r.rel, key: `${r.rel}#s${i}:${word}`, kind: WHERE_LABEL[where] || 'Text', quote: snippet(text, start, end), detail: better ? `Should it be “${better}”?` : 'Is this word right?', typo: { word, better, here: where !== 'title' && where !== 'heading' } });
    });
  }

  // Duplicate titles
  const byTitle = new Map();
  for (const r of reports) {
    const k = norm(r.title);
    if (k) byTitle.set(k, [...(byTitle.get(k) || []), r]);
  }
  for (const list of byTitle.values()) {
    if (list.length < 2) continue;
    for (const r of list) {
      items['duplicate-titles'].push({
        rel: r.rel,
        title: r.title,
        key: r.rel,
        detail: `Same title as ${list.filter((x) => x !== r).map((x) => x.rel).join(', ')}.`,
      });
    }
  }

  // Table of contents
  if (toc) {
    for (const r of reports) {
      if (!toc.listed.has(r.rel)) items.toc.push({ rel: r.rel, title: r.title || r.rel, key: r.rel, detail: r.rel, fix: 'add-to-toc' });
    }
    for (const e of toc.entries || []) {
      if (e.path && !rels.has(e.path)) {
        items['broken-links'].push({ rel: null, title: e.title, key: `toc:${e.path}`, kind: 'Table of contents', quote: null, detail: `Listed in the table of contents, but its page (${e.path}) doesn’t exist.` });
      }
    }
  }

  // Unused library files
  const usageMap = usage || used;
  for (const name of assetNames) {
    if (!usageMap.get(name)?.size) items['unused-files'].push({ rel: null, title: name, key: `asset:${name}`, asset: name, detail: null });
  }

  // Whose they are, and whether the people in them agreed (core/whose.js).
  if (whose) {
    for (const { name, size } of whose.files) {
      const says = usageMap.get(name)?.size && whoseSays(whose.all[name], size);
      if (says) items.whose.push({ rel: null, title: name, key: `whose:${name}`, asset: name, detail: says, kind: whoseState(whose.all[name], size) === 'sort' ? 'To settle' : null });
    }
  }

  // Sort like the sidebar, then by key for stability.
  // The site's own pages: where they lead, and pictures without words for who can't see them.
  for (const p of site) {
    const page = { site: p.id, title: p.title };
    p.refs.forEach((ref, i) => {
      const url = ref.url.replace(/^www\./i, 'https://www.');
      const c = classifyRef(url, { pageSlugs, assets, closed });
      const item = { ...page, key: `site:${p.id}#ref${i}`, kind: 'Link', quote: ref.text ? { text: ref.text, start: 0, end: ref.text.length } : null, target: url };
      if (c.type === 'closed-page') items['broken-links'].push({ ...item, detail: `Goes to “${c.at}”, which is switched off. Take the link away, or switch that part on.` });
      else if (c.type === 'missing-page') items['broken-links'].push({ ...item, detail: `Goes to “${c.slug ? pathOf(c.slug) : 'the toolbox home'}”, which isn’t a page.` });
      else if (c.type === 'unresolved') items['broken-links'].push({ ...item, detail: `Doesn’t lead anywhere: “${ref.url}”.` });
      else if (c.type === 'insecure') items['insecure-links'].push({ ...item, detail: ref.url });
    });
    p.pictures.forEach((src, i) => items['alt-text'].push({ ...page, key: `site:${p.id}#img${i}`, kind: 'Image', quote: null, detail: src.split('/').pop() }));
  }

  const rank = (it) => (it.rel != null && order?.has(it.rel) ? order.get(it.rel) : Number.MAX_SAFE_INTEGER);
  const groups = CHECKS.map((c) => {
    const list = items[c.id].sort((a, b) => rank(a) - rank(b) || String(a.rel ?? a.title).localeCompare(String(b.rel ?? b.title)));
    const checked = c.scope === 'files' ? assetNames.length : reports.length;
    const failing = c.scope === 'files' ? list.length : new Set(list.map((it) => it.rel ?? it.key)).size;
    const skipped = (c.id === 'toc' && !toc) || (c.id === 'whose' && !whose) || (c.id === 'typos' && !(speller && english));
    return { ...c, items: list, checked, failing: Math.min(failing, checked || failing), skipped };
  });

  let num = 0;
  let den = 0;
  for (const g of groups) {
    if (g.skipped || !g.checked) continue;
    const w = WEIGHT[g.severity];
    num += w * (1 - g.failing / g.checked);
    den += w;
  }
  const totals = { error: 0, warning: 0, suggestion: 0, issues: 0, passed: 0, checks: 0, pages: reports.length, files: assetNames.length };
  for (const g of groups) {
    if (g.skipped) continue;
    totals.checks++;
    totals[g.severity] += g.items.length;
    totals.issues += g.items.length;
    if (!g.items.length) totals.passed++;
  }
  return { groups, totals, score: den ? Math.round((100 * num) / den) : 100 };
}

/** Convenience: inspect raw pages and run every check. pages: [[rel, raw], …]. */
export function checkSite({ pages, assetNames = [], toc = null, usage = null, order = null, today, speller, fine, site, closed, whose }) {
  const pageSlugs = new Set(pages.map(([rel]) => pageSlugFromRelPath(rel)));
  const assetMap = publishedNames(assetNames);
  const reports = pages.map(([rel, raw]) => inspectPage(raw, rel, { assetMap, pageSlugs }));
  return { ...runChecks(reports, { assetNames, toc, usage, order, today, speller, fine, site, closed, whose }), reports };
}

// ===========================================================================
// 2. The view
// ===========================================================================

const GROUP_ICON = {
  'broken-links': Link2Off,
  'missing-files': FileQuestion,
  'alt-text': ImageOff,
  descriptions: FileSearch,
  headings: Heading,
  toc: ListTree,
  formatting: Highlighter,
  leftovers: StickyNote,
  typos: SpellCheck,
  'lost-headings': Unlink,
  'insecure-links': ShieldAlert,
  recheck: CalendarClock,
  'duplicate-titles': CopyIcon,
  'typed-numbers': Hash,
  thin: ScanText,
  'external-images': Globe,
  whose: UserCheck,
  'unused-files': Archive,
};

const SEVERITY = {
  error: { label: 'Errors', one: 'error', tone: 'danger', icon: AlertOctagon },
  warning: { label: 'Warnings', one: 'warning', tone: 'warning', icon: AlertTriangle },
  suggestion: { label: 'Suggestions', one: 'suggestion', tone: 'info', icon: Lightbulb },
};

const PREVIEW_ITEMS = 5;

const PARTS_FILE = 'website/site.parts.js';
/** What is switched off, as she has it; as it was built while the file can't be read. */
export function closedNow(text) {
  try {
    return closedAt(getField(text, 'PARTS') || PARTS, CONTRIBUTIONS);
  } catch {
    return closedAt(PARTS, CONTRIBUTIONS);
  }
}

export default function Health() {
  const drafts = useWs((s) => s.drafts); // the site's own pages aren't in the index of pages

  useTick(30000);
  const files = useFiles();
  const tree = useSummary();
  const pagesStatus = usePagesIndex((s) => s.status);
  const pages = usePagesIndex((s) => s.pages);
  const [runId, setRunId] = useState(0);
  const granted = useGranted();
  const [rerunning, setRerunning] = useState(false);
  const [state, setState] = useState({ status: 'idle', result: null, at: null, error: null });
  const [filter, setFilter] = useState('all');
  const [speller, setSpeller] = useState(null);
  const [fine, setFine] = useState(wordsFine);
  // Without the dictionaries the rest of the checks do their work.
  useEffect(() => void loadSpeller().then((s) => setSpeller(() => s), () => {}), [runId]);

  const prefix = `${STUDIO.assetsDir}/`;
  const assetNames = useMemo(() => files.filter((f) => f.path.startsWith(prefix)).map((f) => f.path.slice(prefix.length)), [files, prefix]);
  const assetKey = assetNames.join('\n');

  // Read every page once (and again after a version switch resets the index).
  useEffect(() => {
    if (pagesStatus === 'idle') ensurePagesIndex().catch(() => {});
  }, [pagesStatus]);

  useEffect(() => {
    if (pagesStatus !== 'ready' || !tree) return undefined;
    let live = true;
    setState((s) => ({ ...s, status: s.result ? 'refreshing' : 'running' }));
    // A beat later, so a burst of edits runs the checks once.
    const timer = setTimeout(async () => {
      try {
        const paths = Object.keys(pages).sort();
        const [texts, own] = await Promise.all([readMany(paths), readMany([...Object.keys(SITE_FILES), PARTS_FILE])]);
        const entries = flatten(tree);
        const result = checkSite({
          pages: paths.filter((p) => texts[p] != null).map((p) => [docRel(p), texts[p]]),
          assetNames: assetKey ? assetKey.split('\n') : [],
          toc: { listed: new Set(entries.map((e) => e.node.path)), entries: entries.map((e) => ({ title: e.node.title, path: e.node.path })) },
          usage: assetUsage(pages),
          order: new Map(entries.map((e, i) => [e.node.path, i])),
          speller,
          fine,
          site: Object.entries(SITE_FILES).filter(([path]) => own[path] != null).map(([path, f]) => ({ id: f.page.id, title: f.page.name, ...siteRefs(own[path], f.names) })),
          closed: closedNow(own[PARTS_FILE]),
          whose: granted ? null : { all: await loadWhose(), files: listFiles().filter((f) => f.path.startsWith(`${STUDIO.assetsDir}/`)).map((f) => ({ name: f.path.slice(STUDIO.assetsDir.length + 1), size: f.size })) },
        });
        if (live) setState({ status: 'ready', result, at: Date.now(), error: null });
      } catch (e) {
        if (live) setState((s) => ({ ...s, status: 'error', error: e?.message || String(e) }));
      }
    }, 120);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [pages, pagesStatus, tree, assetKey, runId, speller, fine, drafts, granted]);

  const rerun = async () => {
    setRerunning(true);
    try {
      await refresh().catch(() => {}); // pick up saves made elsewhere
      await ensurePagesIndex();
      setRunId((n) => n + 1);
      refreshWatch({ force: true });
    } catch (e) {
      toast(`Couldn’t re-run the checks: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setRerunning(false);
    }
  };

  const { result } = state;
  const failed = state.status === 'error' || (pagesStatus === 'error' && !result);
  const error = state.error || 'The toolbox pages couldn’t be read.';
  const busy = rerunning || state.status === 'running' || state.status === 'refreshing' || pagesStatus === 'loading';

  return (
    <>
      <TopBar title="Site health" />
      <ChangeRequestStrip />
      <div className="st-scroll">
        <div className="st-panel-page">
          <div className="st-panel-head">
            <div style={{ flex: 1, minWidth: 220 }}>
              <h1>Site health</h1>
              <p>The watch picks what matters; below it, every check over every page.</p>
            </div>
            <div className="st-row">
              {state.at && (
                <span className="st-small st-muted st-hide-narrow" aria-live="polite">
                  {state.status === 'refreshing' ? 'Checking…' : `Checked ${timeAgo(state.at)}`}
                </span>
              )}
              <Button icon={RefreshCw} onClick={rerun} loading={busy && !!result} disabled={busy}>
                Re-run checks
              </Button>
            </div>
          </div>

          <WatchPanel />
          <DiaryPanel />

          {failed && !result && (
            <div className="st-card-panel st-health-error" role="alert">
              <AlertTriangle size={18} color="var(--st-danger)" />
              <div>
                <strong>The checks couldn’t run.</strong>
                <div className="st-small st-muted">{error}</div>
              </div>
              <Button size="sm" onClick={rerun}>
                Try again
              </Button>
            </div>
          )}

          {!result && !failed && <HealthSkeleton count={Object.keys(pages).length} />}

          {result && <Report result={result} filter={filter} setFilter={setFilter} pages={pages} onFine={(word) => setFine(wordIsFine(word))} />}
        </div>
      </div>
    </>
  );
}

function HealthSkeleton({ count }) {
  return (
    <div aria-busy="true">
      <div className="st-card-panel st-health-summary">
        <div className="st-health-ring st-skeleton" style={{ borderRadius: '50%' }} />
        <div style={{ flex: 1, display: 'grid', gap: 10 }}>
          <div className="st-row st-muted">
            <Spinner /> {count ? `Checking ${count} pages…` : 'Reading the toolbox…'}
          </div>
          <div className="st-skeleton" style={{ height: 14, width: '60%' }} />
          <div className="st-skeleton" style={{ height: 14, width: '40%' }} />
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="st-card-panel st-health-group" style={{ padding: 16 }}>
          <div className="st-skeleton" style={{ height: 16, width: `${50 - i * 10}%` }} />
        </div>
      ))}
    </div>
  );
}

function Report({ result, filter, setFilter, pages, onFine }) {
  const { groups, totals, score } = result;
  const withIssues = groups.filter((g) => g.items.length && !g.skipped);
  const passed = groups.filter((g) => !g.items.length && !g.skipped);
  const visible = withIssues.filter((g) => filter === 'all' || g.severity === filter);
  const tone = score >= 90 ? 'success' : score >= 70 ? 'warning' : 'danger';
  const headline =
    totals.issues === 0
      ? 'Everything checks out'
      : totals.error
        ? `${totals.error} ${totals.error === 1 ? 'thing needs' : 'things need'} fixing`
        : score >= 90
          ? 'Looking good'
          : 'A few things to tidy up';

  return (
    <>
      <section className="st-card-panel st-health-summary" aria-label="Summary">
        <ScoreRing score={score} tone={tone} />
        <div className="st-health-summary-main">
          <h2 className="st-health-headline">{headline}</h2>
          <p className="st-small st-muted" style={{ margin: '2px 0 14px' }}>
            {totals.passed} of {totals.checks} checks passed · {totals.pages} page{totals.pages === 1 ? '' : 's'} and {totals.files} file{totals.files === 1 ? '' : 's'} checked
          </p>
          <div className="st-health-stats" role="group" aria-label="Show issues">
            <StatButton active={filter === 'all'} onClick={() => setFilter('all')} label="All issues" value={totals.issues} />
            {Object.entries(SEVERITY).map(([sev, s]) => (
              <StatButton key={sev} active={filter === sev} onClick={() => setFilter(filter === sev ? 'all' : sev)} label={s.label} value={totals[sev]} tone={s.tone} icon={s.icon} />
            ))}
          </div>
        </div>
      </section>

      {totals.issues === 0 && (
        <div className="st-card-panel st-health-celebrate">
          <span className="st-health-celebrate-icon">
            <PartyPopper size={26} />
          </span>
          <div>
            <h2>All {totals.checks} checks passed</h2>
            <p className="st-muted">No broken links, no missing files, every image described. Nice work.</p>
          </div>
        </div>
      )}

      {totals.issues > 0 && visible.length === 0 && (
        <div className="st-card-panel st-health-celebrate">
          <span className="st-health-celebrate-icon">
            <CheckCircle2 size={26} />
          </span>
          <div>
            <h2>No {SEVERITY[filter]?.label.toLowerCase()}</h2>
            <p className="st-muted">Nothing at this level needs attention.</p>
          </div>
        </div>
      )}

      {visible.map((g) => (
        <Group key={g.id} group={g} pages={pages} onFine={onFine} />
      ))}

      {passed.length > 0 && (
        <section className="st-card-panel st-health-passed" aria-label="Passed checks">
          <div className="st-card-panel-head">
            <CheckCircle2 size={15} color="var(--st-success)" />
            <h2>Passed</h2>
            <Badge tone="success">{passed.length}</Badge>
          </div>
          <ul className="st-health-passed-list">
            {passed.map((g) => {
              const Icon = GROUP_ICON[g.id] || CheckCircle2;
              return (
                <li key={g.id}>
                  <span className="st-health-passed-icon">
                    <Icon size={14} />
                  </span>
                  <span>
                    <strong>{g.title}</strong>
                    <span className="st-muted"> — {g.clear}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}

function ScoreRing({ score, tone }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="st-health-ring" data-tone={tone} role="img" aria-label={`Health score ${score} out of 100`}>
      <svg viewBox="0 0 80 80" width="96" height="96" aria-hidden="true">
        <circle cx="40" cy="40" r={r} className="st-health-ring-track" />
        <circle cx="40" cy="40" r={r} className="st-health-ring-value" strokeDasharray={`${(c * score) / 100} ${c}`} transform="rotate(-90 40 40)" />
      </svg>
      <span className="st-health-ring-label" aria-hidden="true">
        <strong>{score}</strong>
        <span>score</span>
      </span>
    </div>
  );
}

function StatButton({ active, onClick, label, value, tone, icon: Icon }) {
  return (
    <button type="button" className="st-health-stat" aria-pressed={active} data-tone={tone} onClick={onClick}>
      <span className="st-health-stat-label">
        {Icon && <Icon size={13} />}
        {label}
      </span>
      <span className="st-health-stat-value">{value}</span>
    </button>
  );
}

function Group({ group, pages, onFine }) {
  const [open, setOpen] = useState(group.severity !== 'suggestion' || group.items.length <= 3);
  const [all, setAll] = useState(false);
  const Icon = GROUP_ICON[group.id] || AlertTriangle;
  const sev = SEVERITY[group.severity];
  const id = `st-health-${group.id}`;
  const shown = all ? group.items : group.items.slice(0, PREVIEW_ITEMS);
  return (
    <section className="st-card-panel st-health-group" data-severity={group.severity} data-check={group.id} aria-labelledby={`${id}-title`}>
      <h2 className="st-health-group-h" id={`${id}-title`}>
        <button type="button" className="st-health-group-head" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <ChevronRight size={16} className="st-health-chev" data-open={open || undefined} aria-hidden="true" />
          <span className="st-health-group-icon" data-tone={sev.tone} aria-hidden="true">
            <Icon size={16} />
          </span>
          <span className="st-health-group-text">
            <span className="st-health-group-title">{group.title}</span>
            <span className="st-health-group-blurb">{group.blurb}</span>
          </span>
          <Badge tone={sev.tone}>
            {group.items.length}
            <span className="st-sr"> {group.items.length === 1 ? sev.one : `${sev.one}s`}</span>
          </Badge>
        </button>
      </h2>
      {open && (
        <div id={id}>
          {group.id === 'whose' && (
            <div className="st-health-group-note">
              <a href={`${href('media')}?filter=whose`} className="st-health-link">
                Go through them in Files &amp; media <ArrowRight size={13} />
              </a>
            </div>
          )}
          {group.id === 'unused-files' && (
            <div className="st-health-group-note">
              <a href={`${href('media')}?filter=unused`} className="st-health-link">
                Review unused files in Files &amp; media <ArrowRight size={13} />
              </a>
            </div>
          )}
          <ul className="st-list st-health-items">
            {shown.map((it) => (
              <Item key={it.key} item={it} group={group} onFine={onFine} page={it.rel ? pages[`${STUDIO.docsRoot}/${it.rel}`] : null} />
            ))}
          </ul>
          {group.items.length > PREVIEW_ITEMS && (
            <div className="st-health-more">
              <Button size="sm" variant="ghost" onClick={() => setAll((a) => !a)}>
                {all ? 'Show fewer' : `Show all ${group.items.length}`}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function Quote({ quote, bold }) {
  if (!quote?.text) return null;
  const { text, start, end, plain } = quote;
  if (plain) return <span className="st-health-quote">{text}</span>;
  return (
    <span className="st-health-quote">
      {text.slice(0, start)}
      <mark data-bold={bold || undefined}>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </span>
  );
}

function AssetThumb({ name }) {
  const path = assetPath(name);
  if (isImagePath(name)) {
    return (
      <span className="st-health-thumb">
        <img src={assetUrl(path)} alt="" loading="lazy" decoding="async" />
      </span>
    );
  }
  const Glyph = isVideoPath(name) ? Film : FileIcon;
  return (
    <span className="st-health-thumb">
      <Glyph size={16} />
    </span>
  );
}

function Item({ item, group, page, onFine }) {
  const [busy, setBusy] = useState(false);
  const isFile = group.id === 'unused-files' || group.id === 'whose';
  const target = isFile ? `${href('media')}?file=${encodeURIComponent(item.asset)}` : item.rel ? href('docs', item.rel) : item.site ? href('site', item.site) : null;
  const icon = isFile ? <AssetThumb name={item.asset} /> : item.asset && group.id === 'alt-text' ? <AssetThumb name={item.asset} /> : (
    <span className="st-health-page-icon" aria-hidden="true">
      {page?.icon || (group.id === 'alt-text' ? <ImageIcon size={15} /> : <FileText size={15} />)}
    </span>
  );
  const body = (
    <>
      {icon}
      <span className="st-health-item-main">
        <span className="st-health-item-title">
          <span className="st-truncate">{item.title}</span>
          {item.kind && <span className="st-health-item-kind">{item.kind}</span>}
        </span>
        <Quote quote={item.quote} bold={item.bold} />
        {item.detail && <span className="st-health-item-detail">{item.detail}</span>}
      </span>
      {target && <ArrowRight size={15} className="st-health-item-go" aria-hidden="true" />}
    </>
  );
  const addToToc = async () => {
    setBusy(true);
    try {
      await addExistingToTree(item.rel, item.title);
      toast(`Added “${item.title}” to the end of the table of contents — drag it into place in the sidebar`);
    } catch (e) {
      toast(`Couldn’t add it: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  const { word, better, here } = item.typo || {};
  const correct = async () => {
    setBusy(true);
    try {
      const path = docAbs(item.rel);
      const { text, baseSha } = await readVersion(path);
      const right = putRight(String(text ?? ''), word, better);
      if (right === null) {
        window.location.hash = target; // it stands there more than once, or with formatting in it: her hand
        toast(`Look for “${word}” on this page`);
        return;
      }
      await writeText(path, right, { baseSha });
      toast(`“${word}” is now “${better}”. It goes along with your next save.`);
    } catch (e) {
      toast(`Couldn’t change it: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <li className="st-health-li">
      {target ? (
        <a className="st-health-item" href={target}>
          {body}
        </a>
      ) : (
        <div className="st-health-item">{body}</div>
      )}
      {better && here && (
        <Button size="sm" icon={Check} onClick={correct} loading={busy}>
          Correct it
        </Button>
      )}
      {word && (
        <Button size="sm" variant="ghost" onClick={() => onFine(word)} aria-label={`“${word}” is right`}>
          It’s right
        </Button>
      )}
      {item.fix === 'add-to-toc' && (
        <Button size="sm" icon={Plus} onClick={addToToc} loading={busy}>
          Add to table of contents
        </Button>
      )}
    </li>
  );
}
