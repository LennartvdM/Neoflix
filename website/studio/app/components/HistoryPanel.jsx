/**
 * HistoryPanel.jsx — a page's saved versions, beside the editor (GitBook's
 * "History" panel). Click a version to see what it changed; restore it
 * if you want the page back the way it was.
 *
 * Also exports the pieces the full-page HistoryView shares:
 *   useFileHistory(path)          the saved versions (+ unsaved changes)
 *   useVersion(path, items, i)    both texts for one version, loaded
 *   VersionList / VersionMeta / VersionToggles / VersionBody / RestoreButton
 *
 * Restoring never rewrites history: it puts the old text back as an
 * ordinary unsaved change, which the person then saves (or discards).
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { History, X, Maximize2, RotateCcw, CircleDot, ArrowRight, ChevronUp, ChevronDown, FileWarning } from 'lucide-react';
import { useWs, history, readAt, readAsNow, readText, writeText, currentCR } from '../state/workspace.js';
import { ui } from '../state/ui.js';
import { href, go } from '../lib/router.js';
import { isDocPath, docRel } from '../config.js';
import { quote } from '../lib/quote.js';
import { parsePage } from '../../core/gitbook/parse.js';
import { setNavTitle } from '../state/tree.js';
import { namesIn, withWordsOf } from '../../core/onlyWords.js';
import { Avatar, Button, IconButton, Dialog, Segmented, Spinner, Badge, useAsk, toast, useTick, Presence } from './ui.jsx';
import Diff, { ContentView, DiffStat, isBinaryPath, isProsePath, useDiffModel } from './Diff.jsx';
import '../styles/review.css';

export const HISTORY_LIMIT = 50;

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

/** The saved versions of `path` on the version being edited, newest first. */
export function useFileHistory(path) {
  const branch = useWs((s) => s.branch);
  const head = useWs((s) => s.head);
  const [state, setState] = useState({ status: 'loading', versions: [], error: null, key: null });
  useEffect(() => {
    if (!path) return undefined;
    let alive = true;
    const key = `${path}@${branch}`;
    setState((s) => (s.key === key ? s : { status: 'loading', versions: [], error: null, key }));
    history(path, { limit: HISTORY_LIMIT })
      .then((versions) => alive && setState({ status: 'ready', versions: versions || [], error: null, key }))
      .catch((e) => alive && setState({ status: 'error', versions: [], error: e.message, key }));
    return () => {
      alive = false;
    };
  }, [path, branch, head]);
  return state;
}

/** Saved versions, with the page's unsaved changes (if any) on top. */
export function useHistoryItems(path, versions) {
  const draft = useWs((s) => s.drafts[path]);
  const user = useWs((s) => s.user);
  return useMemo(
    () => (draft ? [{ draft: true, sha: null, message: 'Unsaved changes', date: new Date(draft.updatedAt).toISOString(), author: user }, ...versions] : versions),
    [draft, user, versions],
  );
}

// A commit never changes, so what a file looked like in one is cached for good.
const textCache = new Map();
export function versionText(sha, path) {
  const k = `${sha}:${path}`;
  if (!textCache.has(k)) {
    const p = readAt(sha, path).catch((e) => {
      textCache.delete(k);
      throw e;
    });
    textCache.set(k, p);
  }
  return textCache.get(k);
}

/**
 * Everything needed to show items[index]:
 *   self    its text            prev  the text before it (older item)
 *   now     the page as it is now (unsaved changes included)
 */
export function useVersion(path, items, index) {
  const item = items[index] || null;
  const prev = items[index + 1] || null;
  const draftAt = useWs((s) => s.drafts[path]?.updatedAt);
  const [s, setS] = useState({ status: 'loading' });
  useEffect(() => {
    if (!item) return undefined;
    let alive = true;
    setS((cur) => (cur.sha === item.sha && cur.prevSha === (prev?.sha ?? null) ? cur : { status: 'loading' }));
    const textOf = (it) => (it.draft ? readText(path) : versionText(it.sha, it.at || path).then((t) => readAsNow(t, path, it.at || path)));
    Promise.all([textOf(item), prev ? textOf(prev) : Promise.resolve(undefined), readText(path)])
      .then(([self, before, now]) => alive && setS({ status: 'ready', sha: item.sha, prevSha: prev?.sha ?? null, self, before, now }))
      .catch((e) => alive && setS({ status: 'error', error: e.message }));
    return () => {
      alive = false;
    };
  }, [path, item?.sha, item?.draft, prev?.sha, draftAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const isFirst = !!item && index === items.length - 1;
  return {
    ...s,
    item,
    prev,
    isFirst,
    // the list stops at HISTORY_LIMIT: the last one shown may not be the first ever
    truncated: isFirst && items.filter((x) => !x.draft).length >= HISTORY_LIMIT,
    isCurrent: s.status === 'ready' && s.self === s.now,
  };
}

// ---------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------

/** Commit subjects, in the Studio's words. */
export function friendlyMessage(msg = '') {
  const first = String(msg).split('\n')[0].trim();
  let m;
  if ((m = first.match(/^Merge pull request #(\d+) from \S+/))) return `Merged change request #${m[1]}`;
  if ((m = first.match(/^Merge change request #(\d+): (.+)$/))) return `Merged ${quote(m[2])} (#${m[1]})`;
  if (/^Merge (remote-tracking )?branch /.test(first)) return 'Merged changes';
  if (/^Update studio\/\S+ with \S+$/.test(first)) return 'Brought in live changes';
  return first || 'Saved';
}

export const authorName = (a) => a?.name || a?.login || 'Someone';

export function dayLabel(date) {
  const d = new Date(date);
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(new Date()) - start(d)) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

export const timeOf = (date) => new Date(date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
export const fullDate = (date) =>
  new Date(date).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const shortDate = (date) => new Date(date).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

export function VersionList({ items, index, onSelect, label = 'Saved versions' }) {
  const groups = useMemo(() => {
    const out = [];
    items.forEach((it, i) => {
      const day = dayLabel(it.date);
      if (!out.length || out[out.length - 1].day !== day) out.push({ day, rows: [] });
      out[out.length - 1].rows.push({ it, i });
    });
    return out;
  }, [items]);
  return (
    <nav aria-label={label}>
      {groups.map((g) => (
        <section key={g.day}>
          <div className="st-hist-day">{g.day}</div>
          <ul className="st-hist-items">
            {g.rows.map(({ it, i }) => (
              <li key={it.sha || 'draft'}>
                <button
                  type="button"
                  className={`st-hist-item${it.draft ? ' st-hist-item-draft' : ''}`}
                  aria-current={index === i ? 'true' : undefined}
                  onClick={() => onSelect(i)}
                  title={it.draft ? 'Edits not saved yet' : fullDate(it.date)}
                >
                  {it.draft ? (
                    <span className="st-hist-dot">
                      <CircleDot size={13} />
                    </span>
                  ) : (
                    <Avatar user={it.author} size={24} />
                  )}
                  <span className="st-hist-text">
                    <span className="st-hist-msg">{it.draft ? 'Unsaved changes' : friendlyMessage(it.message)}</span>
                    <span className="st-hist-meta">
                      <span>{it.draft ? 'Not saved yet' : authorName(it.author)}</span>
                      {!it.draft && (
                        <>
                          <span className="st-sep" />
                          <span>{timeOf(it.date)}</span>
                        </>
                      )}
                      {i === (items[0]?.draft ? 1 : 0) && !it.draft && (
                        <Badge tone="accent" style={{ height: 17, fontSize: 10 }}>
                          Latest
                        </Badge>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

export function HistorySkeleton({ rows = 5 }) {
  return (
    <div className="st-hist-skeleton" aria-busy="true" aria-label="Loading history">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i}>
          <span className="st-skeleton" style={{ width: 24, height: 24, borderRadius: '50%', flex: 'none' }} />
          <span style={{ flex: 1, display: 'grid', gap: 6 }}>
            <span className="st-skeleton" style={{ height: 12, width: `${60 + ((i * 17) % 35)}%` }} />
            <span className="st-skeleton" style={{ height: 10, width: '40%' }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function VersionMeta({ v }) {
  const it = v.item;
  if (!it) return null;
  return (
    <div className="st-version-meta">
      {it.draft ? (
        <span className="st-row" style={{ gap: 6 }}>
          <CircleDot size={14} color="var(--st-warning)" /> Your edits since the last save — not saved yet
        </span>
      ) : (
        <>
          <Avatar user={it.author} size={20} />
          <span style={{ color: 'var(--st-text-2)', fontWeight: 500 }}>{authorName(it.author)}</span>
          <span className="st-sep" />
          <span>{fullDate(it.date)}</span>
          {it.sha && (
            <>
              <span className="st-sep" />
              <span className="st-hist-sha" title="Version id">
                {it.sha.slice(0, 7)}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}

/** "What it changed / Compared with now" and "Combined / Before & after", plus the line counts. */
export function VersionToggles({ v, mode, setMode, view, setView, model }) {
  const showMode = !v.item?.draft;
  return (
    <div className="st-hist-detail-tools">
      {showMode && (
        <Segmented
          label="Compare"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'changes', label: 'What it changed', title: 'This version compared with the one before it' },
            { value: 'now', label: 'Compared with now', title: 'This version compared with the page as it is now' },
          ]}
        />
      )}
      <Segmented
        label="Layout"
        value={view}
        onChange={setView}
        options={[
          { value: 'inline', label: 'Combined', title: 'Edited lines shown once, with the changed words marked' },
          { value: 'lines', label: 'Before & after', title: 'Old lines in red, new lines in green' },
        ]}
      />
      <span className="st-spacer" />
      {model && v.status === 'ready' && model.changed && <DiffStat added={model.added} removed={model.removed} />}
    </div>
  );
}

/** Which two texts to compare for a version, given the mode. */
export function versionSides(v, mode) {
  if (v.status !== 'ready') return null;
  if (mode === 'now' && !v.item?.draft) return { before: v.self, after: v.now, label: 'This version → now' };
  if (!v.prev) return { before: null, after: v.self, single: true };
  return { before: v.before, after: v.self };
}

export function VersionBody({ path, v, mode, view, model }) {
  if (v.status === 'loading')
    return (
      <div className="st-row st-muted" style={{ padding: '24px 0' }}>
        <Spinner /> Loading this version…
      </div>
    );
  if (v.status === 'error')
    return (
      <div className="st-cr-callout" data-tone="danger">
        <FileWarning size={16} />
        <div>Couldn’t load this version: {v.error}</div>
      </div>
    );
  if (isBinaryPath(path)) return <div className="st-rdiff-empty">This file isn’t text, so there’s nothing to compare here.</div>;
  const prose = isProsePath(path);
  const sides = versionSides(v, mode);
  if (mode !== 'now' && v.self == null) return <div className="st-rdiff-empty">The file was deleted in this version.</div>;
  if (sides.single) {
    return (
      <>
        <p className="st-small st-muted" style={{ margin: '0 0 10px' }}>
          {v.truncated ? `Only the latest ${HISTORY_LIMIT} versions are listed, so here is this one in full.` : 'This is the first saved version — here it is in full.'}
        </p>
        <ContentView text={v.self} prose={prose} />
      </>
    );
  }
  return <Diff key={`${v.sha}:${v.prevSha}:${mode}`} model={model} view={view} prose={prose} emptyLabel={mode === 'now' ? 'This version is exactly what the page says now.' : 'No changes to the text in this version.'} />;
}

/** The comparison model for the current mode (shared by toggles and body). */
export function useVersionModel(v, mode) {
  const sides = versionSides(v, mode);
  return useDiffModel(sides && !sides.single ? sides.before : null, sides && !sides.single ? sides.after : null);
}

export function RestoreButton({ path, v, onRestored, size, label = 'Restore this version' }) {
  const ask = useAsk();
  const hasDraft = useWs((s) => !!s.drafts[path]);
  const [busy, setBusy] = useState(false);
  const it = v.item;
  if (!it || it.draft) return null;
  const binary = isBinaryPath(path);
  const disabled = v.status !== 'ready' || v.isCurrent || v.self == null || binary;
  const restore = async () => {
    const ok = await ask.confirm({
      title: 'Restore this version?',
      message: `The page goes back to how it was on ${fullDate(it.date)}. ${
        hasDraft ? 'Your unsaved edits to it are replaced. ' : ''
      }Nothing is lost: it becomes an unsaved change that you can check, then save — or discard.`,
      confirmLabel: 'Restore',
    });
    if (!ok) return;
    setBusy(true);
    try {
      // A site page's words live among code; that stays as it is now.
      const text = namesIn(path) ? withWordsOf(path, await readText(path), v.self) : v.self;
      if (text == null) throw new Error('This page has been rebuilt since, and the old version no longer fits. Copy the words you want from it instead.');
      await writeText(path, text);
      const rel = isDocPath(path) ? docRel(path) : null;
      const title = rel && parsePage(text).title;
      if (title) await setNavTitle(rel, title); // the menu says what the page says
      toast(`Restored the version from ${shortDate(it.date)}. It’s an unsaved change — save to keep it.`, {
        tone: 'success',
        timeout: 7000,
        action: rel && !window.location.hash.startsWith('#/docs/') ? { label: 'Open page', onClick: () => go('docs', rel) } : undefined,
      });
      onRestored?.();
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      icon={RotateCcw}
      variant="primary"
      size={size}
      onClick={restore}
      loading={busy}
      disabled={disabled}
      title={v.isCurrent ? 'The page already reads like this' : binary ? 'Only text files can be restored here' : undefined}
    >
      {v.isCurrent ? 'This is the current text' : label}
    </Button>
  );
}

export function versionLabel(branch, live, cr) {
  return branch === live ? 'the live version' : cr ? quote(cr.title) : 'this version';
}

// ---------------------------------------------------------------------------
// The panel
// ---------------------------------------------------------------------------

export default function HistoryPanel({ path }) {
  useTick(30000);
  const hist = useFileHistory(path);
  const items = useHistoryItems(path, hist.versions);
  const branch = useWs((s) => s.branch);
  const live = useWs((s) => s.live);
  const cr = useWs(currentCR);
  const [open, setOpen] = useState(null);
  const saved = hist.versions.length;
  const ref = useFitToScroller();
  return (
    <aside ref={ref} className="st-rail st-hpanel" aria-label="Page history">
      <div className="st-hpanel-head">
        <div className="st-rail-title">
          <History size={12} /> History
        </div>
        <IconButton icon={Maximize2} size="sm" label="Open full history" onClick={() => go('history', path)} />
        <IconButton icon={X} size="sm" label="Close history" onClick={() => ui.set({ rightPanel: null })} />
      </div>
      <div className="st-hpanel-sub">
        {hist.status === 'ready'
          ? `${saved >= HISTORY_LIMIT ? `Latest ${HISTORY_LIMIT}` : saved} saved version${saved === 1 ? '' : 's'} on ${versionLabel(branch, live, cr)}`
          : `Saved versions on ${versionLabel(branch, live, cr)}`}
      </div>
      <div className="st-hpanel-body">
        {hist.status === 'loading' && <HistorySkeleton />}
        {hist.status === 'error' && <p className="st-small st-muted" style={{ padding: '12px 8px' }}>Couldn’t load the history: {hist.error}</p>}
        {hist.status !== 'loading' && !items.length && hist.status !== 'error' && (
          <p className="st-small st-muted" style={{ padding: '14px 8px' }}>
            No saved versions yet. Every save adds one here, so you can always go back.
          </p>
        )}
        {items.length > 0 && <VersionList items={items} index={open} onSelect={setOpen} />}
      </div>
      <div className="st-hpanel-foot">
        <a href={href('history', path)}>
          Open full history <ArrowRight size={14} />
        </a>
      </div>
      <Presence when={open != null && items[open]}>
        {open != null && items[open] && <VersionDialog path={path} items={items} index={open} setIndex={setOpen} />}
      </Presence>
    </aside>
  );
}

/**
 * The panel sticks to the top of the page's scroll area and should be
 * exactly as tall as that area — which banners above it (mirror warning,
 * change-request strip) make shorter than the window. Measure it.
 */
function useFitToScroller() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const scroller = el?.closest('.st-scroll');
    if (!el || !scroller || typeof ResizeObserver === 'undefined') return undefined;
    const fit = () => {
      const wide = window.matchMedia('(min-width: 1181px)').matches;
      el.style.height = wide ? `${scroller.clientHeight}px` : '';
      el.style.top = wide ? '' : `${scroller.getBoundingClientRect().top}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(scroller);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);
  return ref;
}

function VersionDialog({ path, items, index, setIndex }) {
  const v = useVersion(path, items, index);
  const [mode, setMode] = useState('changes');
  const [view, setView] = useState('inline');
  const model = useVersionModel(v, mode);
  const close = () => setIndex(null);
  const it = v.item;
  return (
    <Dialog
      open
      onClose={close}
      size="xl"
      icon={History}
      title={it?.draft ? 'Unsaved changes' : friendlyMessage(it?.message)}
      footer={
        <>
          <IconButton icon={ChevronUp} label="Newer version" disabled={index === 0} onClick={() => setIndex(index - 1)} />
          <IconButton icon={ChevronDown} label="Older version" disabled={index >= items.length - 1} onClick={() => setIndex(index + 1)} />
          <a className="st-btn st-hide-narrow" data-variant="ghost" href={href('history', path)} style={{ textDecoration: 'none' }} onClick={close}>
            Open full history
          </a>
          <span className="st-spacer" />
          <Button variant="ghost" onClick={close}>
            Close
          </Button>
          <RestoreButton path={path} v={v} onRestored={close} />
        </>
      }
    >
      <VersionMeta v={v} />
      <VersionToggles v={v} mode={mode} setMode={setMode} view={view} setView={setView} model={model} />
      <VersionBody path={path} v={v} mode={mode} view={view} model={model} />
    </Dialog>
  );
}
