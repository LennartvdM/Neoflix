/**
 * CommandPalette.jsx — GitBook's ⌘K: one box to find any page, jump to a
 * heading inside one, open a site page, or run an action.
 *
 *   empty query   recent pages, then every action
 *   "consent"     full-text search (MiniSearch: titles count most, then
 *                 headings, descriptions, body text; typo-tolerant, and
 *                 the word being typed matches as a prefix)
 *   "> dark"      actions only (like VS Code); paletteMode 'actions' opens
 *                 the palette in this state
 *
 * The search index is built lazily — on the first keystroke, not on open —
 * and cached at module level against the pages-index object, so reopening
 * the palette is free and an edit to a page rebuilds it once.
 *
 * Accessibility: a modal dialog holding a combobox (the input) that owns a
 * listbox; the active option is announced via aria-activedescendant, so
 * focus never leaves the input (and so is trivially trapped).
 */
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MiniSearch from 'minisearch';
import {
  Search, FileText, Hash, Home, Clapperboard, BookOpen, Share2, FilePlus2, FileDown, FilePen, FileUp, GitPullRequestCreate, GitPullRequest, Save, Eye, EyeOff, Moon,
  Sun, PanelLeft, Image as ImageIcon, HeartPulse, BarChart3, Settings as SettingsIcon, Keyboard, Inbox, LayoutDashboard, Radio, ExternalLink,
  CornerDownLeft, Clock, Zap, AppWindow,
  PackageOpen, Replace, QrCode,
} from 'lucide-react';
import { useUi, ui, closePalette, toggleSidebar } from '../state/ui.js';
import { usePagesIndex, ensurePagesIndex, liveUrlFor, sitePathFor } from '../state/pages.js';
import { useWs, mayPublish, save, switchBranch, openChangeRequest } from '../state/workspace.js';
import { useSettings, setSetting } from '../state/settings.js';
import { useSummary, findByPath } from '../state/tree.js';
import { toolboxGroups } from '../../core/summary.js';
import { go, href, parseHash, useRoute } from '../lib/router.js';
import { openTabPreview } from '../lib/tabPreview.js';
import { STUDIO, docAbs } from '../config.js';
import { openKinds } from '../../../shared/contributions.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { mayEdit } from '../../core/sitePages.js';
import { covers } from '../../core/grants.js';
import { useGranted } from '../state/mine.js';
import { pageIcon } from '../site/pageIcons.js';
import { quote } from '../lib/quote.js';
import { readRecent, pushRecent, routeKey } from '../lib/recent.js';
import { Kbd, Spinner, Badge, modKey, isMac, useAsk, toast, timeAgo } from './ui.jsx';
import { usePresenceState } from './overlay.jsx';

// What someone who keeps certain pages (core/grants.js) has no use for.
const WHOLE_SITE = new Set(['a:new-own-page', 'a:word', 'a:new-page', 'a:media', 'a:health', 'a:words', 'a:visitors', 'a:sent-in', 'a:copy']);
import { giveWord, useNewPage } from './newPage.jsx';
import '../styles/commands.css';

const SHIFT = isMac ? '⇧' : 'Shift';

// ---------------------------------------------------------------------------
// Recent pages (per browser; a convenience, so every access is guarded)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Search index (module-level cache, keyed on the pages-index object)
// ---------------------------------------------------------------------------

const SEARCH_OPTIONS = {
  boost: { title: 4, headings: 2, description: 1.5, text: 1 },
  // Every word may be a prefix of a longer one (the last one is usually
  // still being typed); only longer words get typo tolerance, because one
  // edit on a three-letter word matches half the dictionary.
  prefix: (term, i, terms) => i === terms.length - 1 || term.length >= 3,
  fuzzy: (term) => (term.length >= 5 ? 0.2 : false),
  combineWith: 'AND',
};

// eslint-disable-next-line no-unused-vars
const { boost: _unused, ...HEADING_OPTIONS } = SEARCH_OPTIONS;

let indexCache = { pages: null, docs: null, heads: null };

function getIndexes(pages) {
  if (indexCache.pages === pages) return indexCache;
  const list = Object.values(pages);
  const docs = new MiniSearch({
    idField: 'path',
    fields: ['title', 'headings', 'description', 'text'],
    extractField: (doc, field) => (field === 'headings' ? (doc.headings || []).map((h) => h.text).join('\n') : doc[field]),
    searchOptions: SEARCH_OPTIONS,
  });
  docs.addAll(list);
  const heads = new MiniSearch({
    fields: ['text'],
    storeFields: ['path', 'text', 'level'],
    searchOptions: HEADING_OPTIONS,
  });
  heads.addAll(
    list.flatMap((p) =>
      (p.headings || [])
        .filter((h) => h.text && h.text.trim())
        .map((h, i) => ({ id: `${p.path}#${i}`, path: p.path, text: h.text, level: h.level ?? h.depth ?? 2 })),
    ),
  );
  indexCache = { pages, docs, heads };
  return indexCache;
}

function runSearch(index, q, limit) {
  let hits = index.search(q);
  if (!hits.length && /\s/.test(q)) hits = index.search(q, { combineWith: 'OR' });
  return hits.slice(0, limit);
}

// ---------------------------------------------------------------------------
// Highlighting & snippets
// ---------------------------------------------------------------------------

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches any of `terms` at the start of a word (group 2 is the hit). */
function termsRegex(terms, flags = 'giu') {
  const list = [...new Set(terms.map((t) => String(t).trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!list.length) return null;
  return new RegExp(`(^|[^\\p{L}\\p{N}])(${list.map(escapeRe).join('|')})`, flags);
}

function Highlight({ text, terms }) {
  const re = text && terms?.length ? termsRegex(terms) : null;
  if (!re) return text || null;
  const out = [];
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    const start = m.index + m[1].length;
    const end = start + m[2].length;
    if (start > last) out.push(text.slice(last, start));
    out.push(
      <mark key={start} className="st-cmd-hl">
        {text.slice(start, end)}
      </mark>,
    );
    last = end;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * ~150 characters of a page's text around the first hit, cut at word
 * boundaries. The page text opens with its own title (the H1), which the
 * row already shows, so that is skipped.
 */
function snippetOf(raw, terms, title = '', len = 150) {
  if (!raw) return '';
  // leftovers of HTML entities the index's markdown stripping split (`&#x20;` → `& x20;`)
  let text = raw.replace(/&\s?#?x?[0-9a-f]{2,6};/gi, ' ').replace(/\s{2,}/g, ' ');
  if (title && text.startsWith(title)) text = text.slice(title.length).trimStart();
  if (!text) return '';
  const re = termsRegex(terms, 'iu');
  const m = re ? re.exec(text) : null;
  if (!m) return text.length > len ? `${text.slice(0, len).replace(/\s+\S*$/, '')}…` : text;
  const pos = m.index + m[1].length;
  let start = Math.max(0, pos - 48);
  if (start > 0) {
    const sp = text.indexOf(' ', start);
    if (sp > -1 && sp < pos) start = sp + 1;
  }
  let end = Math.min(text.length, start + len);
  if (end < text.length) {
    const sp = text.lastIndexOf(' ', end);
    if (sp > pos) end = sp;
  }
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

/** Word-start substring scoring for actions and site pages. 0 = no match. */
function score(q, title, keys = '') {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const one = (hay) => {
    let s = 0;
    for (const w of words) {
      const i = hay.indexOf(w);
      if (i < 0) return 0;
      s += i === 0 ? 3 : /[^\p{L}\p{N}]/u.test(hay[i - 1]) ? 2 : 0.5;
    }
    return s;
  };
  // a hit in the title outranks one found only in the description/keywords
  const inTitle = one(title.toLowerCase());
  return inTitle ? inTitle * 3 : one(`${title} ${keys}`.toLowerCase());
}

// ---------------------------------------------------------------------------
// Things the palette can do
// ---------------------------------------------------------------------------

const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
const editorRoot = () => document.querySelector('.st-editor .ProseMirror');

/** Open a page (if needed), wait for its editor, then scroll to the heading. */
function jumpToHeading(rel, text) {
  const here = parseHash();
  const samePage = here.view === 'docs' && here.rest === rel;
  // When moving pages, the old page's editor stays up until the new one has
  // loaded: wait for a different editor, or we'd scroll the wrong page.
  const before = samePage ? null : editorRoot();
  if (!samePage) go('docs', rel);
  const want = norm(text);
  const deadline = Date.now() + 6000;
  const tick = () => {
    const root = editorRoot();
    if (root && root !== before) {
      const els = [...root.querySelectorAll('h1, h2, h3, h4, h5, h6')];
      const el = els.find((e) => norm(e.textContent) === want) || els.find((e) => norm(e.textContent).startsWith(want));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const tint = getComputedStyle(document.documentElement).getPropertyValue('--st-accent-soft').trim() || 'rgba(44,125,116,.15)';
        el.animate?.(
          [
            { backgroundColor: tint, boxShadow: `0 0 0 6px ${tint}` },
            { backgroundColor: 'transparent', boxShadow: '0 0 0 6px transparent' },
          ],
          { duration: 1800, delay: 250, easing: 'ease-out' },
        );
        return;
      }
    }
    if (Date.now() < deadline) setTimeout(tick, 60);
  };
  tick();
}

// ---------------------------------------------------------------------------
// The palette
// ---------------------------------------------------------------------------

export default function CommandPalette() {
  const presence = usePresenceState();
  const mode = useUi((s) => s.paletteMode);
  const [query, setQuery] = useState(() => (mode === 'actions' || mode === 'commands' ? '> ' : ''));
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const pointer = useRef({ x: -1, y: -1 });
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optId = (i) => `${baseId}-opt-${i}`;

  const route = useRoute();
  const tree = useSummary();
  const granted = useGranted();
  const all = usePagesIndex((s) => s.pages);
  const pages = useMemo(() => (granted ? Object.fromEntries(Object.entries(all).filter(([path]) => covers(granted, path))) : all), [all, granted]);
  const status = usePagesIndex((s) => s.status);
  const live = useWs((s) => s.live);
  const branch = useWs((s) => s.branch);
  const crs = useWs((s) => s.crs);
  const pending = useWs((s) => s.pending);
  const draftCount = useWs((s) => Object.keys(s.drafts).length);
  const preview = useSettings((s) => s.preview);
  const chosenMode = useSettings((s) => s.publishMode);
  const publishMode = useWs(mayPublish) ? chosenMode : 'change-requests';
  const sidebar = useUi((s) => s.sidebar);
  const ask = useAsk();
  const newPage = useNewPage();

  useEffect(() => {
    ensurePagesIndex().catch(() => {});
    pushRecent(routeKey(parseHash()));
  }, []);

  // Focus in, and back out to wherever it was when the palette closes.
  useLayoutEffect(() => {
    const prev = document.activeElement;
    inputRef.current?.focus({ preventScroll: true });
    if (query) inputRef.current?.setSelectionRange(query.length, query.length);
    return () => {
      if (prev && prev !== document.body && document.contains(prev)) prev.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // rel → "Group › Parent" (the sidebar's own titles)
  const crumbs = useMemo(() => {
    const map = new Map();
    if (!tree) return map;
    for (const g of tree.groups) {
      const walk = (items, chain) =>
        items.forEach((n) => {
          if (!map.has(n.path)) map.set(n.path, { chain, title: n.title });
          walk(n.children || [], [...chain, n.title]);
        });
      walk(g.items, g.title ? [g.title] : []);
    }
    return map;
  }, [tree]);

  const actionsOnly = query.trimStart().startsWith('>');
  const q = (actionsOnly ? query.trimStart().slice(1) : query).trim();
  const currentRel = route.view === 'docs' ? route.rest : null;
  // The page she is on, as visitors know it: { title, path }.
  const onSite = useMemo(() => {
    if (currentRel != null) return { title: pages[docAbs(currentRel)]?.title || currentRel, path: sitePathFor(currentRel) };
    const page = route.view === 'site' && SITE_PAGES.find((p) => p.id === (route.rest || 'home'));
    return page?.live && !page.off ? { title: page.live === '/' ? STUDIO.siteName : page.nav, path: page.live } : null;
  }, [currentRel, pages, route.view, route.rest]);

  // --- actions ---------------------------------------------------------------
  const actions = useMemo(() => {
    const dark = document.documentElement.dataset.theme === 'dark';
    const onLive = branch === live;
    const saveLabel = onLive ? (publishMode === 'direct' ? 'Publish your changes' : 'Save as a change request') : 'Save';
    const list = [
      {
        key: 'a:new-page',
        icon: FilePlus2,
        title: 'New page…',
        desc: currentRel ? 'Added right after the page you are on' : 'Added at the end of the toolbox',
        keys: 'add create page document write',
        run: async () => {
          const t = tree;
          if (!t) return;
          const at = currentRel && findByPath(t, currentRel);
          await newPage.page(at ? { after: at.node.id } : { group: toolboxGroups(t).at(-1).id });
        },
      },
      {
        key: 'a:word',
        icon: FileUp,
        title: 'New page from a Word file…',
        desc: 'Its text, tables and pictures; a page for each chapter if you like',
        keys: 'import docx word document upload google docs existing text',
        run: () => {
          const at = tree && currentRel && findByPath(tree, currentRel);
          if (tree) ui.set({ word: { where: at ? { after: at.node.id } : { group: toolboxGroups(tree).at(-1).id } } });
        },
      },
      {
        key: 'a:new-own-page',
        icon: FilePlus2,
        title: 'New site page…',
        desc: 'A page outside the toolbox, such as About us',
        keys: 'add create about team page site own',
        run: () => newPage.own(),
      },
      {
        key: 'a:new-cr',
        icon: GitPullRequestCreate,
        title: 'New change request…',
        desc: 'Group edits for review before they go live',
        keys: 'start draft review branch pull request proposal',
        run: async () => {
          const title = await ask.prompt({
            title: 'New change request',
            message: 'Group a set of edits for review. They go live together when merged.',
            placeholder: 'e.g. Rewrite the consent chapter',
            confirmLabel: 'Start',
          });
          if (title && title.trim()) await openChangeRequest(title.trim());
        },
      },
      {
        key: 'a:save',
        icon: Save,
        title: saveLabel,
        desc: draftCount ? `${draftCount} unsaved change${draftCount > 1 ? 's' : ''}` : 'Everything is saved',
        keys: 'save commit publish store',
        shortcut: [[modKey, 'S']],
        disabled: !draftCount,
        run: () => save().catch(() => {}),
      },
      {
        key: 'a:preview',
        icon: preview === 'split' ? EyeOff : Eye,
        title: preview === 'split' ? 'Hide the preview' : 'Show the preview',
        desc: 'The page as it looks on the site, beside the editor',
        keys: 'preview toggle split view site',
        shortcut: [[modKey, SHIFT, 'P']],
        run: () => setSetting('preview', preview === 'split' ? 'off' : 'split'),
      },
      {
        key: 'a:tab-preview',
        icon: AppWindow,
        title: 'Preview on the site, in a browser tab',
        desc: 'The real site with your working version of the toolbox; it follows as you type',
        keys: 'preview tab browser window site real live phone mobile toolbox',
        run: () => openTabPreview(currentRel || ''),
      },
      {
        key: 'a:theme',
        icon: dark ? Sun : Moon,
        title: dark ? 'Switch to light mode' : 'Switch to dark mode',
        desc: 'Change how the Studio looks',
        keys: 'toggle dark mode light mode theme appearance night colour color',
        run: () => setSetting('theme', dark ? 'light' : 'dark'),
      },
      {
        key: 'a:sidebar',
        icon: PanelLeft,
        title: sidebar === 'open' ? 'Hide the sidebar' : 'Show the sidebar',
        keys: 'toggle sidebar navigation tree panel',
        shortcut: [[modKey, '\\']],
        run: toggleSidebar,
      },
      ...(currentRel
        ? [
            {
              key: 'a:live',
              icon: ExternalLink,
              title: 'Open this page on the live site',
              desc: liveUrlFor(currentRel).replace(/^https?:\/\/(www\.)?/, ''),
              keys: 'view visit website published external',
              run: () => window.open(liveUrlFor(currentRel), '_blank', 'noopener'),
            },
          ]
        : []),
      ...(currentRel
        ? [{ key: 'a:as-word', icon: FileDown, title: 'Save this page as a Word file', desc: 'For someone who reads and corrects in Word', keys: 'docx word export download send colleague supervisor', run: () => giveWord(currentRel) },
            { key: 'a:corrections', icon: FilePen, title: 'Corrections from Word…', desc: 'What someone changed in the Word file of a page, back onto it', keys: 'docx word import tracked changes review colleague comments feedback', run: () => ui.set({ corrections: { rel: currentRel } }) }]
        : []),
      ...(onSite
        ? [{ key: 'a:qr', icon: QrCode, title: 'QR code of this page', desc: 'For a poster, a sticker or a slide', keys: 'qr code print poster sticker scan phone barcode', run: () => ui.set({ qr: onSite }) }]
        : []),
      { key: 'a:overview', icon: LayoutDashboard, title: 'Go to the overview', keys: 'home dashboard start', run: () => go('home') },
      { key: 'a:media', icon: ImageIcon, title: 'Open files & media', desc: 'Upload images and files, see where they are used', keys: 'media images pictures files uploads library assets', run: () => go('media') },
      { key: 'a:health', icon: HeartPulse, title: 'Open site health', desc: 'Broken links, missing images, search previews', keys: 'health check broken links seo problems', run: () => go('health') },
      { key: 'a:words', icon: Replace, title: 'Change a word on every page', desc: 'Find and replace, with every place shown first', keys: 'find and replace rename term name everywhere substitute search', run: () => go('words') },
      { key: 'a:visitors', icon: BarChart3, title: 'Open visitors', desc: 'How many people visit, what they read, where they come from', keys: 'visitors analytics statistics stats traffic views visits downloads', run: () => go('visitors') },
      ...(openKinds().length ? [{ key: 'a:sent-in', icon: Inbox, title: 'See what was sent in', desc: 'What visitors filled in and nobody has dealt with yet', keys: 'sent in contributions waiting inbox form lessons', run: () => go('sent-in') }] : []),
      { key: 'a:crs', icon: GitPullRequest, title: 'See all change requests', keys: 'change requests review merge pull', run: () => go('changes') },
      { key: 'a:settings', icon: SettingsIcon, title: 'Open settings', keys: 'settings preferences options account theme autosave', run: () => go('settings') },
      { key: 'a:copy', icon: PackageOpen, title: 'Take a copy of the site', desc: 'Every text, picture and PDF in one download, under Settings', keys: 'download export backup zip copy book print own leave', run: () => go('settings') },
      { key: 'a:keys', icon: Keyboard, title: 'Keyboard shortcuts', keys: 'shortcuts keys hotkeys help cheat sheet', shortcut: [[modKey, '/']], run: () => ui.set({ shortcuts: true }) },
    ];
    return list.filter((a) => !granted || !WHOLE_SITE.has(a.key)).map((a) => ({ ...a, group: 'actions' }));
  }, [granted, branch, live, publishMode, draftCount, preview, sidebar, currentRel, onSite, tree, ask, newPage]);

  const versions = useMemo(() => {
    const list = [];
    if (branch !== live) list.push({ key: 'v:live', icon: Radio, title: 'Switch to the live site', desc: 'What visitors see right now', keys: 'live main published version', run: () => switchBranch(live) });
    for (const p of Object.values(pending)) {
      if (p.branch === branch) continue;
      list.push({ key: `v:${p.branch}`, icon: GitPullRequest, title: `Switch to ${quote(p.title)}`, desc: 'Draft change request — not saved yet', keys: 'change request version draft', run: () => switchBranch(p.branch) });
    }
    for (const c of crs) {
      if (c.status !== 'open' || c.branch === branch) continue;
      const who = c.author?.name || c.author?.login;
      list.push({
        key: `v:${c.branch}`,
        icon: GitPullRequest,
        title: `Switch to ${quote(c.title)}`,
        desc: [`Change request #${c.number ?? c.id}`, who, c.updatedAt && `updated ${timeAgo(c.updatedAt)}`].filter(Boolean).join(' · '),
        keys: 'change request version',
        run: () => switchBranch(c.branch),
      });
    }
    return list.map((v) => ({ ...v, group: 'versions' }));
  }, [branch, live, pending, crs]);

  const role = useWs((s) => s.user?.role);
  const siteItems = useMemo(
    () => SITE_PAGES.filter((s) => !granted && mayEdit(s, role)).map((s) => ({ key: `site:${s.id}`, group: 'site', icon: pageIcon(s), title: s.nav, desc: s.off ? `Not on the site yet. ${s.desc}` : s.desc, keys: s.keys, run: () => go('site', s.id) })),
    [role, granted],
  );

  const pageItem = useCallback(
    (path, extra = {}) => {
      const p = pages[path];
      const rel = p?.rel || path.slice(STUDIO.docsRoot.length + 1);
      const c = crumbs.get(rel);
      return {
        key: `docs:${rel}`,
        group: 'pages',
        icon: p?.icon || FileText,
        title: p?.title || c?.title || rel,
        crumbs: c ? c.chain.join(' › ') : rel,
        hidden: p?.hidden,
        run: () => {
          pushRecent(`docs:${rel}`);
          go('docs', rel);
        },
        ...extra,
      };
    },
    [pages, crumbs],
  );

  // --- the result list ---------------------------------------------------------
  const { groups, flat } = useMemo(() => {
    const out = [];
    const add = (id, label, items, extra) => items.length && out.push({ id, label, items, ...extra });
    const qWords = q.split(/\s+/).filter(Boolean);
    const filter = (items) =>
      items
        .map((it, i) => ({ it, s: score(q, it.title, `${it.desc || ''} ${it.keys || ''}`), i }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.i - b.i)
        .map((x) => ({ ...x.it, terms: qWords, score: x.s }));
    // Actions, site pages and versions: the group with the best match leads.
    const addRanked = (list) =>
      list
        .map(([id, label, items], i) => ({ id, label, items, i, best: items[0]?.score || 0 }))
        .sort((a, b) => b.best - a.best || a.i - b.i)
        .forEach((g) => add(g.id, g.label, g.items));

    if (actionsOnly) {
      addRanked([
        ['actions', 'Actions', filter(actions)],
        ['versions', 'Versions', filter(versions)],
      ]);
    } else if (!q) {
      const recent = [];
      for (const k of readRecent()) {
        if (recent.length >= 5) break;
        if (k.startsWith('docs:')) {
          const rel = k.slice(5);
          if (rel === currentRel) continue;
          if (status === 'ready' && !pages[docAbs(rel)]) continue; // deleted since
          recent.push({ ...pageItem(docAbs(rel)), key: `recent:${k}`, group: 'recent' });
        } else if (k.startsWith('site:')) {
          const s = siteItems.find((x) => x.key === k);
          if (s && !(route.view === 'site' && `site:${route.rest || 'home'}` === k)) recent.push({ ...s, key: `recent:${k}`, group: 'recent' });
        }
      }
      add('recent', 'Recent', recent);
      add('actions', 'Actions', actions);
      add('site', 'Site pages', siteItems);
      add('versions', 'Versions', versions);
    } else {
      // An action typed out by its name comes before pages that hold those words.
      const named = filter(actions).find((a) => a.title.replace(/…$/, '').toLowerCase() === q.toLowerCase());
      if (named) add('named', 'Actions', [named]);
      const ready = Object.keys(pages).length > 0;
      if (ready) {
        const { docs, heads } = getIndexes(pages);
        const pageHits = runSearch(docs, q, 8).map((h) => {
          const p = pages[h.id];
          const inText = Object.values(h.match).some((fields) => fields.includes('text'));
          const useText = inText || !p?.description;
          return pageItem(h.id, { terms: h.terms, snippet: snippetOf(useText ? p?.text : p.description, h.terms, useText ? p?.title : '') });
        });
        add('pages', 'Pages', pageHits);
        const headHits = runSearch(heads, q, 6).map((h) => {
          const p = pages[h.path];
          const rel = p?.rel || h.path.slice(STUDIO.docsRoot.length + 1);
          return {
            key: `head:${h.id}`,
            group: 'headings',
            icon: Hash,
            title: h.text,
            terms: h.terms,
            crumbs: `in ${p?.title || rel}`,
            level: h.level,
            run: () => {
              pushRecent(`docs:${rel}`);
              jumpToHeading(rel, h.text);
            },
          };
        });
        add('headings', 'Headings', headHits);
      } else if (status !== 'error') {
        out.push({ id: 'loading', label: 'Pages', items: [], loading: true });
      }
      addRanked([
        ['site', 'Site pages', filter(siteItems)],
        ['actions', 'Actions', filter(actions).filter((a) => a.key !== named?.key)],
        ['versions', 'Versions', filter(versions)],
      ]);
      // Whoever looks a word up may want it to be another one.
      if (!granted && ready && q.length > 1 && out.some((g) => g.id === 'pages')) {
        add('word', 'This word', [{ key: 'word', icon: Replace, title: `Change ${quote(q)} on every page`, desc: 'You see each place first', run: () => (window.location.hash = `${href('words')}?find=${encodeURIComponent(q)}`) }]);
      }
    }
    const flatList = [];
    for (const g of out) for (const it of g.items) flatList.push(it);
    return { groups: out, flat: flatList };
  }, [granted, actionsOnly, q, actions, versions, siteItems, pages, status, pageItem, currentRel, route]);

  // Keep the selection on an enabled row and in view.
  useEffect(() => setActive(firstEnabled(flat, 0, 1)), [query]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (active >= flat.length) setActive(firstEnabled(flat, 0, 1));
  }, [flat, active]);
  useLayoutEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${active}"]`);
    if (!el) return;
    if (active === firstEnabled(flat, 0, 1)) listRef.current.scrollTop = 0;
    else el.scrollIntoView({ block: 'nearest' });
  }, [active, flat]);

  const run = (item) => {
    if (!item || item.disabled) return;
    closePalette();
    // after the palette has unmounted and handed focus back
    setTimeout(() => {
      Promise.resolve()
        .then(item.run)
        .catch((e) => toast(e?.message || String(e), { tone: 'error' }));
    }, 0);
  };

  const move = (delta) => {
    if (!flat.length) return;
    let i = active;
    for (let n = 0; n < flat.length; n++) {
      i = (i + delta + flat.length) % flat.length;
      if (!flat[i].disabled) break;
    }
    setActive(i);
  };

  const onKeyDown = (e) => {
    const mod = isMac ? e.metaKey : e.ctrlKey;
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' || (e.ctrlKey && e.key === 'n')) {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp' || (e.ctrlKey && e.key === 'p' && !mod)) {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      const step = e.key === 'PageDown' ? 5 : -5;
      setActive((a) => Math.max(0, Math.min(flat.length - 1, a + step)));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(flat[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePalette();
    } else if (e.key === 'Tab') {
      e.preventDefault(); // focus stays in the palette
      move(e.shiftKey ? -1 : 1);
    } else if (mod && !e.shiftKey && !e.altKey && (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'p')) {
      e.preventDefault(); // ⌘K again closes, like GitBook
      e.stopPropagation();
      closePalette();
    } else if (mod && e.key === '/') {
      e.preventDefault();
      e.stopPropagation();
      closePalette();
      ui.set({ shortcuts: true });
    }
  };

  const activeItem = flat[active];
  const count = flat.length;
  let index = -1;

  return createPortal(
    <div className="st-overlay st-cmd-overlay" data-state={presence} onPointerDown={(e) => e.target === e.currentTarget && closePalette()}>
      <div className="st-cmd" role="dialog" aria-modal="true" aria-label="Search the Studio">
        <div className="st-cmd-head">
          {actionsOnly ? <Zap size={18} className="st-cmd-head-icon" aria-hidden="true" /> : <Search size={18} className="st-cmd-head-icon" aria-hidden="true" />}
          <input
            ref={inputRef}
            className="st-cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={actionsOnly ? 'Run an action…' : 'Search pages, headings and actions…'}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeItem ? optId(active) : undefined}
            aria-label={actionsOnly ? 'Run an action' : 'Search pages, headings and actions'}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          {actionsOnly && <Badge tone="accent">Actions</Badge>}
          <button type="button" className="st-cmd-esc" onClick={closePalette} aria-label="Close" tabIndex={-1}>
            <Kbd>Esc</Kbd>
          </button>
        </div>

        <div
          ref={listRef}
          id={listId}
          className="st-cmd-list"
          role="listbox"
          aria-label="Results"
        >
          {groups.map((g) => (
            <div key={g.id} role="group" aria-labelledby={`${baseId}-g-${g.id}`} className="st-cmd-group">
              <div id={`${baseId}-g-${g.id}`} className="st-menu-heading st-cmd-group-label" role="presentation">
                {g.id === 'recent' && <Clock size={11} aria-hidden="true" />}
                {g.label}
              </div>
              {g.loading && (
                <div className="st-cmd-loading">
                  <Spinner /> Reading every page…
                </div>
              )}
              {g.items.map((it) => {
                index += 1;
                const i = index;
                return (
                  <Option
                    key={it.key}
                    id={optId(i)}
                    index={i}
                    item={it}
                    active={i === active}
                    onHover={(e) => {
                      // only real pointer movement selects (not the list scrolling under a still mouse)
                      if (e.clientX === pointer.current.x && e.clientY === pointer.current.y) return;
                      pointer.current = { x: e.clientX, y: e.clientY };
                      if (!it.disabled && i !== active) setActive(i);
                    }}
                    onRun={() => run(it)}
                  />
                );
              })}
            </div>
          ))}
          {!count && !groups.some((g) => g.loading) && (
            <div className="st-cmd-empty">
              <Search size={22} aria-hidden="true" />
              <div>
                No results for <strong>“{q}”</strong>
              </div>
              <div className="st-small st-muted">{actionsOnly ? 'Try another word, or delete the “>” to search pages.' : 'Try fewer or different words — or type > to see every action.'}</div>
            </div>
          )}
        </div>

        <div className="st-cmd-foot" aria-hidden="true">
          <span className="st-cmd-foot-key">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> to move
          </span>
          <span className="st-cmd-foot-key">
            <Kbd>↵</Kbd> to open
          </span>
          <span className="st-cmd-foot-key">
            <Kbd>Esc</Kbd> to close
          </span>
          <span className="st-spacer" />
          {actionsOnly ? (
            <span>Delete the “&gt;” to search pages</span>
          ) : (
            <span>
              Type <Kbd>&gt;</Kbd> for actions
            </span>
          )}
        </div>
        <div className="st-sr" role="status" aria-live="polite">
          {q || actionsOnly ? `${count} result${count === 1 ? '' : 's'}` : ''}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function HiddenBadge() {
  return (
    <Badge tone="warning" title="Hidden from the toolbox navigation">
      hidden
    </Badge>
  );
}

function firstEnabled(list, from, dir) {
  for (let i = from; i >= 0 && i < list.length; i += dir) if (!list[i].disabled) return i;
  return 0;
}

function Option({ id, index, item, active, onHover, onRun }) {
  const Icon = item.icon;
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={item.disabled || undefined}
      data-index={index}
      data-active={active || undefined}
      data-disabled={item.disabled || undefined}
      data-group={item.group}
      data-rich={item.snippet != null || undefined}
      className="st-menu-item st-cmd-item"
      onMouseMove={onHover}
      onMouseDown={(e) => e.preventDefault()} // keep focus in the input
      onClick={onRun}
    >
      <span className="st-cmd-icon">{typeof Icon === 'string' ? <span className="st-cmd-emoji">{Icon}</span> : <Icon size={16} />}</span>
      {item.snippet != null ? (
        // a search hit: where it lives, its title, the passage that matched
        <span className="st-cmd-main">
          {item.crumbs && <span className="st-cmd-crumbs">{item.crumbs}</span>}
          <span className="st-cmd-title">
            <span className="st-cmd-title-text">
              <Highlight text={item.title} terms={item.terms} />
            </span>
            {item.hidden && <HiddenBadge />}
          </span>
          {item.snippet && (
            <span className="st-cmd-snippet">
              <Highlight text={item.snippet} terms={item.terms} />
            </span>
          )}
        </span>
      ) : (
        // everything else: one line, the secondary text muted beside the title
        <span className="st-cmd-main st-cmd-line">
          <span className="st-cmd-title-text st-cmd-title">
            <Highlight text={item.title} terms={item.terms} />
          </span>
          {item.hidden && <HiddenBadge />}
          {(item.desc || item.crumbs) && <span className="st-cmd-aside">{item.desc || item.crumbs}</span>}
        </span>
      )}
      {item.shortcut && (
        <span className="st-cmd-keys">
          {item.shortcut.map((combo, ci) => (
            <span key={ci} className="st-keys-combo">
              {combo.map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </span>
          ))}
        </span>
      )}
      <CornerDownLeft size={14} className="st-cmd-enter" aria-hidden="true" />
    </div>
  );
}
