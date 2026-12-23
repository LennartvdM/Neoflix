/**
 * Sidebar.jsx — the left column: the space, search, and the page tree
 * (drag to reorder or nest, hover for + and ⋯), then the site's own pages
 * and the workspace tools.
 *
 * The tree is the toolbox's course: levels, their phases, chapters, pages.
 * Numbers are shown, never typed — they are counted from where a page
 * stands (core/summary.js `outline`, the same counting the site does).
 */
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lazyView } from '../lib/staleChunk.js';
import {
  ChevronRight, Plus, MoreHorizontal, Search, QrCode, FileText, Pencil, Smile, Copy, Link2, ExternalLink, History, Trash2,
  Home, Clapperboard, BookOpen, Share2, GitPullRequest, Image as ImageIcon, HeartPulse, Settings as SettingsIcon,
  ArrowUp, ArrowDown, FilePlus2, FileDown, FilePen, FileUp, Inbox, Globe, Laptop, Layers, Milestone, BarChart3, KeyRound,
} from 'lucide-react';
import { useWs, ws, currentCR } from '../state/workspace.js';
import { waitingForMe } from './Waiting.jsx';
import { useSentIn, startSentIn } from '../state/sentIn.js';
import { useWatch, startWatch, unseenUrgent } from '../state/watch.js';
import { usePagesIndex, ensurePagesIndex, liveUrlFor, sitePathFor } from '../state/pages.js';
import {
  useSummary, setPageKind, renameGroup, moveGroup, deleteGroup, renamePage, setPageIcon, movePage, deletePage,
} from '../state/tree.js';
import { openPalette, closeSidebarOnNarrow, ui } from '../state/ui.js';
import { useSettings } from '../state/settings.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { useSwitchedOn } from '../site/offPage.jsx';
import { openKinds } from '../../../shared/contributions.js';
import { hasPeek, mayEdit } from '../../core/sitePages.js';
import { OWNER_GITHUB, STATED } from '../../../holders.config.js';
import { pageIcon } from '../site/pageIcons.js';
import { href, go, useRoute } from '../lib/router.js';
import { STUDIO, docAbs } from '../config.js';
import { isOwnGroup, outline, toolboxGroups } from '../../core/summary.js';
import { isOwnPage } from '../../../pages/toolbox/address.js';
import { IconButton, Menu, Popover, Kbd, modKey, useAsk, toast, Badge } from './ui.jsx';
import { giveWord, useChangeAddress, useNewPage } from './newPage.jsx';
import EmojiPicker from './EmojiPicker.jsx';
import { AccountChip } from './account.jsx';
import { MyNav } from './KeepsPages.jsx';
import { useGranted } from '../state/mine.js';

// The small copy of a page that appears when the mouse rests on it in the
// tree. Its own chunk, fetched once the Studio has settled (below).
const TreePeek = lazyView(() => import('./TreePeek.jsx'), { quiet: true });

const EXPANDED_KEY = 'neoflix-studio-expanded';

function useExpanded() {
  const [set, setSet] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(EXPANDED_KEY) || '[]'));
    } catch {
      return new Set();
    }
  });
  const toggle = useCallback((key, force) => {
    setSet((prev) => {
      const next = new Set(prev);
      const open = force ?? !next.has(key);
      if (open) next.add(key);
      else next.delete(key);
      try {
        localStorage.setItem(EXPANDED_KEY, JSON.stringify([...next]));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);
  return [set, toggle];
}

// "Who holds what" is listed once someone has filled in holders.config.js;
// before that it could only say "not known". #/holders opens it either way.
const SENT_IN = openKinds().length > 0; // can visitors send something in? (site.contributions.js) Switched off, the entry stays while something waits.
const HOLDERS_KNOWN = !!OWNER_GITHUB || Object.values(STATED).some(Boolean);

export default function Sidebar() {
  const route = useRoute();
  const tree = useSummary();
  const pages = usePagesIndex((s) => s.pages);
  const drafts = useWs((s) => s.drafts);
  const branch = useWs((s) => s.branch);
  const waiting = useWs((s) => waitingForMe(s).length);
  const crCount = useWs((s) => s.crs.filter((c) => c.status === 'open').length + Object.keys(s.pending).length);
  // The watch keeps looking in the background; the badge counts what is urgent and new to her.
  const watchBadge = useWatch((s) => unseenUrgent(s));
  useEffect(() => startWatch(), []);
  const sentIn = useSentIn((s) => s.waiting.filter((x) => !x.taken).length + s.news.length);
  useEffect(() => startSentIn(), []);
  const [expanded, toggleExpanded] = useExpanded();
  const [drag, setDrag] = useState(null);
  const [drop, setDrop] = useState(null);
  const [renaming, setRenaming] = useState(null);
  const [iconFor, setIconFor] = useState(null); // { rel, anchor }
  // the picker keeps its page while it fades out
  const iconLast = useRef(null);
  if (iconFor) iconLast.current = iconFor;
  const iconShown = iconFor || iconLast.current;
  const ask = useAsk();
  const newPage = useNewPage();
  const changeAddressOf = useChangeAddress();
  const currentRel = route.view === 'docs' ? route.rest : null;

  useEffect(() => {
    ensurePagesIndex().catch(() => {});
  }, [branch]);

  // Reveal the open page: expand its ancestors.
  useEffect(() => {
    if (!tree || !currentRel) return;
    const walk = (items, chain) => {
      for (const n of items) {
        if (n.path === currentRel) {
          chain.forEach((c) => toggleExpanded(c, true));
          return true;
        }
        if (walk(n.children, [...chain, n.path])) return true;
      }
      return false;
    };
    for (const g of tree.groups) walk(g.items, []);
  }, [tree, currentRel, toggleExpanded]);

  // What each page is in the course, and its number (never typed: counted).
  const course = useMemo(() => (tree ? outline(tree) : new Map()), [tree]);

  // Peeks: on a laptop with a mouse, a moment after the Studio is up.
  const [treeEl, setTreeEl] = useState(null);
  const [peeks, setPeeks] = useState(false);
  const wantsPeeks = useSettings((x) => x.peeks);
  const role = useWs((x) => x.user?.role);
  const granted = useGranted();
  useEffect(() => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine) and (min-width: 861px)').matches) return undefined;
    const t = setTimeout(() => setPeeks(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const ctx = {
    course,
    currentRel, expanded, toggleExpanded, drag, setDrag, drop, setDrop, renaming, setRenaming, pages, drafts,
    dragging: drag && tree ? findPath(tree, drag) : null,
    openIcon: (rel, anchor) => setIconFor({ rel, anchor }),
    async onAdd(where) {
      const rel = await newPage.page(where);
      if (rel && where.inside) toggleExpanded(tree && findPath(tree, where.inside), true);
    },
    onCopy: newPage.copy,
    onAddress: (node) => changeAddressOf(node, currentRel),
    async onDelete(node) {
      const n = countNodes(node);
      const after = afterDelete(node.path);
      const ok = await ask.confirm({
        title: `Delete “${node.title}”?`,
        message: n > 1 ? `This also deletes its ${n - 1} sub-page${n > 2 ? 's' : ''}. ${after}` : after,
        confirmLabel: 'Delete',
        tone: 'danger',
      });
      if (!ok) return;
      const gone = await deletePage(node.id);
      if (gone.includes(currentRel)) go('home');
      toast(`Deleted “${node.title}”`);
    },
  };

  const search = (
      <button type="button" className="st-search-trigger" data-tour="search" onClick={() => openPalette('search')}>
        <Search size={15} />
        <span>Search</span>
        <Kbd>{modKey}</Kbd>
        <Kbd>K</Kbd>
      </button>
  );
  if (granted)
    return (
      <aside className="st-sidebar" aria-label="Studio navigation">
        <SpaceHeader />
        {search}
        <nav className="st-nav" onClick={(e) => e.target.closest('a[href]') && closeSidebarOnNarrow()}>
          <MyNav route={route} NavLink={NavLink} />
        </nav>
        <SidebarFoot />
      </aside>
    );

  return (
    <aside className="st-sidebar" aria-label="Studio navigation">
      <SpaceHeader />
      {search}
      <nav className="st-nav" data-peek-edge="" onClick={(e) => e.target.closest('a[href]') && closeSidebarOnNarrow()}>
        <NavLink icon={Home} to={href('home')} active={route.view === 'home'}>
          Overview
        </NavLink>
        <NavLink icon={GitPullRequest} to={href('changes')} active={route.view === 'changes'} badge={waiting ? `${waiting} to publish` : crCount || null}>
          Change requests
        </NavLink>

        {(SENT_IN || sentIn > 0) && (
          <NavLink icon={Inbox} to={href('sent-in')} active={route.view === 'sent-in'} badge={sentIn || null}>
            Sent in
          </NavLink>
        )}

        {/* The site's pages and the toolbox's: rows here show a thumbnail of their page on a resting mouse (TreePeek.jsx). */}
        <div ref={setTreeEl}>
        <div data-tour="site">
        <div className="st-nav-section">
          <span>Site pages</span>
          <IconButton icon={Plus} size="sm" label="New page of the site" onClick={() => tree && newPage.own()} />
        </div>
        {SITE_PAGES.filter((p) => mayEdit(p, role)).map((p) => {
          const Row = p.off ? OffPageLink : SitePageLink;
          return <Row key={p.id} page={p} active={route.view === 'site' && route.rest === p.id} />;
        })}
        {/* The ones made here (toolbox/address.js), each at an address of its own. */}
        {tree?.groups.filter(isOwnGroup).map((g) => g.items.map((n) => <TreeItem key={n.id} node={n} depth={0} ctx={ctx} />))}
        </div>

        <div data-tour="tree">
        <div className="st-nav-section">
          <span>{STUDIO.spaceName}</span>
          <span className="st-row" style={{ gap: 0 }}>
            <Menu
              placement="bottom-end"
              trigger={(p) => <IconButton {...p} icon={Plus} size="sm" label="Add" />}
              items={[
                { label: 'New page…', icon: FilePlus2, onSelect: () => tree && ctx.onAdd({ group: toolboxGroups(tree).at(-1)?.id }) },
                { label: 'From a Word file…', icon: FileUp, onSelect: () => tree && ui.set({ word: { where: { group: toolboxGroups(tree).at(-1)?.id } } }) },
                {
                  label: 'New level…',
                  icon: Layers,
                  onSelect: () => tree && newPage.level({ group: tree.groups.find((g) => g.title == null)?.id }),
                },
              ]}
            />
          </span>
        </div>
        {!tree ? (
          <TreeSkeleton />
        ) : (
          toolboxGroups(tree).map((g, gi, all) => (
            <Group key={g.id} group={g} first={gi === 0} last={gi === all.length - 1} ctx={ctx} />
          ))
        )}
        </div>
        </div>

        <div className="st-nav-section">
          <span>Workspace</span>
        </div>
        <NavLink icon={ImageIcon} to={href('media')} active={route.view === 'media'}>
          Files &amp; media
        </NavLink>
        <NavLink icon={HeartPulse} to={href('health')} active={route.view === 'health'} badge={watchBadge || null}>
          Site health
        </NavLink>
        <NavLink icon={BarChart3} to={href('visitors')} active={route.view === 'visitors'}>
          Visitors
        </NavLink>
        {HOLDERS_KNOWN && role !== 'moderator' && (
          <NavLink icon={KeyRound} to={href('holders')} active={route.view === 'holders'}>
            Who holds what
          </NavLink>
        )}
        <NavLink icon={SettingsIcon} to={href('settings')} active={route.view === 'settings'}>
          Settings
        </NavLink>
      </nav>
      <SidebarFoot />
      {peeks && wantsPeeks && treeEl && !drag && (
        <Suspense fallback={null}>
          <TreePeek zone={treeEl} course={course} />
        </Suspense>
      )}
      <Popover anchor={iconFor?.anchor} open={!!iconFor} onClose={() => setIconFor(null)} placement="right-start" label="Page icon">
        {iconShown && (
          <EmojiPicker
            onPick={(e) => {
              setPageIcon(iconShown.rel, e);
              setIconFor(null);
            }}
            onRemove={pages[docAbs(iconShown.rel)]?.icon ? () => (setPageIcon(iconShown.rel, null), setIconFor(null)) : null}
          />
        )}
      </Popover>
    </aside>
  );
}

function findPath(tree, id) {
  let out = null;
  const walk = (items) => items.forEach((n) => (n.id === id ? (out = n.path) : walk(n.children)));
  tree.groups.forEach((g) => walk(g.items));
  return out;
}

const afterDelete = (rel) =>
  `Links and printed codes that lead here will open ${/^pages\/[^/]+$/.test(rel) ? 'the homepage' : 'the page above it'}. You can undo by discarding the change before it is saved.`;
function countNodes(n) {
  return 1 + n.children.reduce((a, c) => a + countNodes(c), 0);
}

function SpaceHeader() {
  const kind = useWs((s) => s.kind);
  const repo = useWs((s) => s.repo);
  const user = useWs((s) => s.user);
  return (
    <div className="st-space">
      <div className="st-space-logo" aria-hidden="true">
        {STUDIO.initial}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="st-space-name">{STUDIO.name}</div>
        <div className="st-space-sub st-truncate">
          {kind === 'local' ? (
            <>
              <Laptop size={11} style={{ verticalAlign: -1 }} /> This computer · {repo?.name}
            </>
          ) : user?.via === 'google' ? (
            // Someone who never needed GitHub has no use for the repository's name.
            STUDIO.siteHost
          ) : (
            `${repo?.owner}/${repo?.name}`
          )}
        </div>
      </div>
    </div>
  );
}

function NavLink({ icon: Icon, to, active, children, badge, peek, depth, dirty }) {
  // `peek`: this row shows a thumbnail of its page when the mouse rests on
  // it (TreePeek.jsx) — not the row she is already on.
  const peekAttr = peek ? (active ? { 'data-peek-quiet': '' } : { 'data-peek': peek }) : null;
  return (
    <a className="st-nav-item" href={to} aria-current={active ? 'page' : undefined} style={depth ? { '--depth': depth } : undefined} {...peekAttr}>
      <span className="st-nav-emoji">
        <Icon size={15} />
      </span>
      <span className="st-nav-label">{children}</span>
      {dirty && <span className="st-dirty-dot" title="Unsaved changes" />}
      {badge != null && <Badge tone="purple">{badge}</Badge>}
    </a>
  );
}

function SitePageLink({ page, active }) {
  return (
    <NavLink icon={pageIcon(page)} to={href('site', page.id)} active={active} peek={hasPeek(page) ? `site:${page.id}` : undefined}>
      {page.nav}
    </NavLink>
  );
}

/** A page that isn't on the site: in the list while she is on it, or once this version switches it on. */
function OffPageLink(props) {
  const on = useSwitchedOn(props.page);
  return on || props.active ? <SitePageLink {...props} /> : null;
}

function Group({ group, first, last, ctx }) {
  const ask = useAsk();
  const key = `group:${group.title}`;
  const collapsed = ctx.expanded.has(key); // groups are open by default; the set records collapsed ones
  const [renaming, setRenaming] = useState(false);
  return (
    <div role="group" aria-label={group.title || 'Pages'}>
      {group.title != null && (
        <div
          className="st-nav-item"
          style={{ marginTop: 8, fontWeight: 600, color: 'var(--st-text)', fontSize: 13 }}
          onClick={() => !renaming && ctx.toggleExpanded(key)}
          onDragOver={(e) => {
            if (!ctx.drag || isOwnPage(ctx.dragging)) return;
            e.preventDefault();
            ctx.setDrop({ id: group.id, zone: 'group' });
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (ctx.drag) movePage(ctx.drag, { group: group.id, index: 0 });
            ctx.setDrag(null);
            ctx.setDrop(null);
          }}
          data-drop={ctx.drop?.id === group.id ? 'inside' : undefined}
        >
          <button type="button" className="st-chevron" data-open={!collapsed || undefined} aria-label={collapsed ? 'Expand group' : 'Collapse group'} tabIndex={-1}>
            <ChevronRight size={14} />
          </button>
          {renaming ? (
            <RenameInput
              initial={group.title}
              onDone={(t) => {
                setRenaming(false);
                if (t && t !== group.title) renameGroup(group.id, t);
              }}
            />
          ) : (
            <span className="st-nav-label">{group.title}</span>
          )}
          <span className="st-nav-actions" onClick={(e) => e.stopPropagation()}>
            <IconButton icon={Plus} size="sm" label="Add page to group" onClick={() => ctx.onAdd({ group: group.id })} />
            <Menu
              placement="bottom-end"
              trigger={(p) => <IconButton {...p} icon={MoreHorizontal} size="sm" label="Group options" />}
              items={[
                { label: 'Rename group', icon: Pencil, onSelect: () => setRenaming(true) },
                { label: 'Move up', icon: ArrowUp, disabled: first, onSelect: () => moveGroup(group.id, -1) },
                { label: 'Move down', icon: ArrowDown, disabled: last, onSelect: () => moveGroup(group.id, 1) },
                'sep',
                {
                  label: 'Delete group',
                  icon: Trash2,
                  tone: 'danger',
                  onSelect: async () => {
                    const n = group.items.reduce((a, c) => a + countNodes(c), 0);
                    const ok = await ask.confirm({
                      title: `Delete group “${group.title}”?`,
                      message: n ? `Its ${n} page${n > 1 ? 's are' : ' is'} deleted too.` : 'The group is empty.',
                      confirmLabel: 'Delete',
                      tone: 'danger',
                    });
                    if (ok) deleteGroup(group.id);
                  },
                },
              ]}
            />
          </span>
        </div>
      )}
      {!collapsed && group.items.map((n) => <TreeItem key={n.id} node={n} depth={0} ctx={ctx} />)}
    </div>
  );
}

function TreeItem({ node, depth, ctx }) {
  const ref = useRef(null);
  const hasKids = node.children.length > 0;
  const open = ctx.expanded.has(node.path);
  const active = ctx.currentRel === node.path;
  const meta = ctx.pages[docAbs(node.path)];
  const dirty = !!ctx.drafts[docAbs(node.path)];
  const info = ctx.course.get(node.path);
  const KindIcon = info?.role === 'level' ? Layers : info?.role === 'phase' ? Milestone : FileText;
  const [menuOpen, setMenuOpen] = useState(false);
  const drop = ctx.drop?.id === node.id ? ctx.drop.zone : undefined;

  const onDragOver = (e) => {
    // A page of the site's own and one of the toolbox don't change places: the address says which it is.
    if (!ctx.drag || ctx.drag === node.id || isOwnPage(ctx.dragging) !== isOwnPage(node.path)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const r = ref.current.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height;
    const zone = y < 0.28 ? 'before' : y > 0.72 ? 'after' : 'inside';
    if (ctx.drop?.id !== node.id || ctx.drop.zone !== zone) ctx.setDrop({ id: node.id, zone });
  };

  const onDrop = (e) => {
    e.preventDefault();
    const zone = ctx.drop?.zone;
    if (ctx.drag && zone) {
      movePage(ctx.drag, { [zone]: node.id });
      if (zone === 'inside') ctx.toggleExpanded(node.path, true);
    }
    ctx.setDrag(null);
    ctx.setDrop(null);
  };

  return (
    <>
      <a
        ref={ref}
        href={href('docs', node.path)}
        className="st-nav-item"
        style={{ '--depth': depth }}
        aria-current={active ? 'page' : undefined}
        draggable={ctx.renaming !== node.id}
        data-dragging={ctx.drag === node.id || undefined}
        data-drop={drop}
        data-menu-open={menuOpen || undefined}
        // Which page to show small when the mouse rests here (TreePeek.jsx) — not the one she has open.
        {...(active || menuOpen || ctx.renaming === node.id ? { 'data-peek-quiet': '' } : { 'data-peek': node.path })}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', node.title);
          ctx.setDrag(node.id);
        }}
        onDragEnd={() => {
          ctx.setDrag(null);
          ctx.setDrop(null);
        }}
        onDragOver={onDragOver}
        onDragLeave={(e) => {
          if (!ref.current.contains(e.relatedTarget) && ctx.drop?.id === node.id) ctx.setDrop(null);
        }}
        onDrop={onDrop}
        onKeyDown={(e) => {
          if (e.key === 'F2') {
            e.preventDefault();
            ctx.setRenaming(node.id);
          }
          if (e.key === 'ArrowRight' && hasKids && !open) ctx.toggleExpanded(node.path, true);
          if (e.key === 'ArrowLeft' && hasKids && open) ctx.toggleExpanded(node.path, false);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const all = [...document.querySelectorAll('.st-nav a.st-nav-item')];
            const i = all.indexOf(e.currentTarget);
            all[i + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
          }
        }}
      >
        {hasKids ? (
          <button
            type="button"
            className="st-chevron"
            data-open={open || undefined}
            aria-label={open ? 'Collapse' : 'Expand'}
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              ctx.toggleExpanded(node.path);
            }}
          >
            <ChevronRight size={14} />
          </button>
        ) : (
          // The site's own pages line up with the rest of the site's pages above them.
          (depth > 0 || !isOwnPage(node.path)) && <span className="st-chevron-spacer" />
        )}
        <span className="st-nav-emoji" aria-hidden="true">
          {meta?.icon || <KindIcon size={14} color={KindIcon === FileText ? 'var(--st-faint)' : 'var(--st-accent)'} />}
        </span>
        {ctx.renaming === node.id ? (
          <RenameInput
            initial={node.title}
            onDone={(t) => {
              ctx.setRenaming(null);
              if (t && t !== node.title) renamePage(node.path, t);
            }}
          />
        ) : (
          <span className="st-nav-label" title={info?.number ? `${info.number} · ${node.title}` : node.title}>
            {info?.number && (
              <span className="st-nav-num" data-role={info.role}>
                {info.number}
              </span>
            )}
            {info?.role === 'phase' && (
              <span className="st-nav-num" data-role="phase">
                Phase
              </span>
            )}
            {node.title}
          </span>
        )}
        {dirty && <span className="st-dirty-dot" title="Unsaved changes" />}
        <span
          className="st-nav-actions"
          data-peek-quiet=""
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <IconButton icon={Plus} size="sm" label="Add sub-page" onClick={() => ctx.onAdd({ inside: node.id })} />
          <Menu
            placement="bottom-end"
            onOpenChange={setMenuOpen}
            trigger={(p) => <IconButton {...p} icon={MoreHorizontal} size="sm" label="Page options" />}
            items={() => [
              { label: 'Add sub-page…', icon: FilePlus2, onSelect: () => ctx.onAdd({ inside: node.id }) },
              { label: 'Sub-page from a Word file…', icon: FileUp, onSelect: () => ui.set({ word: { where: { inside: node.id } } }) },
              { label: 'Rename', icon: Pencil, shortcut: 'F2', onSelect: () => ctx.setRenaming(node.id) },
              { label: meta?.icon ? 'Change icon' : 'Add icon', icon: Smile, onSelect: () => ctx.openIcon(node.path, ref.current) },
              {
                label: 'Duplicate…',
                icon: Copy,
                onSelect: () => ctx.onCopy(node),
              },
              ...(info?.canBeLevel
                ? [
                    'sep',
                    info.role === 'level'
                      ? { label: 'Make it an ordinary page', icon: FileText, onSelect: () => setPageKind(node.id, null) }
                      : { label: 'Make it a level', icon: Layers, onSelect: () => setPageKind(node.id, 'level') },
                  ]
                : []),
              ...(info?.canBePhase
                ? [
                    'sep',
                    info.role === 'phase'
                      ? { label: 'Make it an ordinary page', icon: FileText, onSelect: () => setPageKind(node.id, null) }
                      : { label: 'Make it a phase', icon: Milestone, onSelect: () => setPageKind(node.id, 'phase') },
                  ]
                : []),
              'sep',
              ...(/^README\.md$/i.test(node.path) ? [] : [{ label: 'Change address…', icon: Globe, onSelect: () => ctx.onAddress(node) }]),
              {
                label: 'Copy link to live page',
                icon: Link2,
                onSelect: () => navigator.clipboard.writeText(liveUrlFor(node.path)).then(() => toast('Link copied')),
              },
              { label: 'Save as a Word file', icon: FileDown, onSelect: () => giveWord(node.path) },
              { label: 'Corrections from Word…', icon: FilePen, onSelect: () => ui.set({ corrections: { rel: node.path } }) },
              { label: 'QR code…', icon: QrCode, onSelect: () => ui.set({ qr: { title: node.title, path: sitePathFor(node.path) } }) },
              { label: `Open on ${STUDIO.siteHost}`, icon: ExternalLink, onSelect: () => window.open(liveUrlFor(node.path), '_blank', 'noopener') },
              { label: 'Page history', icon: History, onSelect: () => go('history', node.path) },
              'sep',
              { label: 'Delete', icon: Trash2, tone: 'danger', onSelect: () => ctx.onDelete(node) },
            ]}
          />
        </span>
      </a>
      {hasKids && open && node.children.map((c) => <TreeItem key={c.id} node={c} depth={depth + 1} ctx={ctx} />)}
    </>
  );
}

function RenameInput({ initial, onDone }) {
  const [v, setV] = useState(initial);
  const done = useRef(false);
  const finish = (val) => {
    if (done.current) return;
    done.current = true;
    onDone(val);
  };
  return (
    <input
      className="st-nav-rename"
      autoFocus
      value={v}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setV(e.target.value)}
      onClick={(e) => (e.preventDefault(), e.stopPropagation())}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') finish(v.trim());
        if (e.key === 'Escape') finish(null);
      }}
      onBlur={() => finish(v.trim())}
    />
  );
}

function TreeSkeleton() {
  return (
    <div style={{ padding: '6px 8px', display: 'grid', gap: 10 }}>
      {[70, 55, 80, 62, 48, 74, 58].map((w, i) => (
        <div key={i} className="st-skeleton" style={{ height: 14, width: `${w}%`, marginLeft: i % 3 === 2 ? 18 : 0 }} />
      ))}
    </div>
  );
}

function SidebarFoot() {
  return (
    <div className="st-sidebar-foot">
      <AccountChip />
    </div>
  );
}
