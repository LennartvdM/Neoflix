/**
 * TopBar.jsx — breadcrumbs, which version you're editing (live or a
 * change request), save state, and the page-level toggles. Plus the
 * change-request strip, the merge dialog and the save-conflict dialog,
 * which all hang off the same state.
 */
import React, { lazy, Suspense, useEffect, useState } from 'react';
import {
  PanelLeft, Menu as MenuIcon, ChevronRight, GitPullRequest, GitMerge, Check, CloudOff, Loader2, AlertTriangle, Plus, Radio,
  Eye, MessageSquare, History, ExternalLink, RefreshCw, X, Save, CircleDot,
} from 'lucide-react';
import {
  useWs, ws, save, switchBranch, openChangeRequest, mergeChangeRequest, discardAll, resolveConflict, getBackend, currentCR, updateFromLive, discardPending, openForReview,
} from '../state/workspace.js';
import { useSettings, setSetting } from '../state/settings.js';
import { useUi, toggleSidebar, setRightPanel } from '../state/ui.js';
import { useRoute, href, go } from '../lib/router.js';
import { useSummary } from '../state/tree.js';
import { STUDIO } from '../config.js';
import { Button, IconButton, Menu, Dialog, Badge, Spinner, timeAgo, useTick, useHotkey, modKey, useAsk, toast } from './ui.jsx';

export default function TopBar({ title, crumbs = [], pageTools = false, threadCount = 0 }) {
  const sidebar = useUi((s) => s.sidebar);
  const rightPanel = useUi((s) => s.rightPanel);
  const preview = useSettings((s) => s.preview);
  return (
    <header className="st-topbar">
      <IconButton icon={sidebar === 'open' ? PanelLeft : MenuIcon} label={sidebar === 'open' ? 'Hide sidebar' : 'Show sidebar'} shortcut={`${modKey} \\`} onClick={toggleSidebar} />
      <nav className="st-crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <React.Fragment key={i}>
            {c.href ? <a href={c.href}>{c.label}</a> : <span className="st-truncate">{c.label}</span>}
            <ChevronRight size={13} style={{ flex: 'none', opacity: 0.5 }} />
          </React.Fragment>
        ))}
        <span className="st-crumb-current">{title}</span>
      </nav>
      <SaveState />
      <BranchPill />
      {pageTools && (
        <>
          <IconButton icon={Eye} label="Preview as on the site" active={preview === 'split'} onClick={() => setSetting('preview', preview === 'split' ? 'off' : 'split')} shortcut={`${modKey} ⇧ P`} />
          <span style={{ position: 'relative' }}>
            <IconButton icon={MessageSquare} label="Comments" active={rightPanel === 'comments'} onClick={() => setRightPanel('comments')} />
            {threadCount > 0 && (
              <span style={{ position: 'absolute', top: 1, right: 0, minWidth: 14, height: 14, borderRadius: 7, background: 'var(--st-warning)', color: '#fff', fontSize: 9, fontWeight: 700, display: 'grid', placeItems: 'center', padding: '0 3px', pointerEvents: 'none' }}>
                {threadCount}
              </span>
            )}
          </span>
          <IconButton icon={History} label="Page history" active={rightPanel === 'history'} onClick={() => setRightPanel('history')} />
        </>
      )}
      <PrimaryAction />
    </header>
  );
}

function SaveState() {
  useTick(20000);
  const save_ = useWs((s) => s.save);
  const count = useWs((s) => Object.keys(s.drafts).length);
  let body;
  if (save_.status === 'saving') body = (<><Loader2 size={13} className="st-spin" style={{ animation: 'st-spin 0.8s linear infinite' }} /> Saving…</>);
  else if (save_.status === 'conflict') body = (<><AlertTriangle size={13} /> Needs your decision</>);
  else if (save_.status === 'error') body = (<><CloudOff size={13} /> Not saved — {save_.error}</>);
  else if (count) body = (<><CircleDot size={13} color="var(--st-warning)" /> {count} unsaved change{count > 1 ? 's' : ''}</>);
  else if (save_.at) body = (<><Check size={13} /> Saved {timeAgo(save_.at)}</>);
  else body = null;
  if (!body) return null;
  return (
    <span className="st-save-state st-hide-narrow" data-status={save_.status} title={save_.error || undefined}>
      {body}
    </span>
  );
}

function BranchPill() {
  const live = useWs((s) => s.live);
  const branch = useWs((s) => s.branch);
  const crs = useWs((s) => s.crs);
  const pending = useWs((s) => s.pending);
  const cr = useWs(currentCR);
  const ask = useAsk();
  const isLive = branch === live;
  const open = crs.filter((c) => c.status === 'open');
  const drafts = Object.values(pending);
  return (
    <Menu
      placement="bottom-end"
      label="Switch version"
      trigger={(p) => (
        <button {...p} type="button" className="st-branch-pill" data-live={isLive || undefined} title={isLive ? 'You are looking at the live site' : `Change request: ${cr?.title || branch}`}>
          <span className="st-dot" />
          <span className="st-branch-name">{isLive ? 'Live' : cr?.title || branch}</span>
          {!isLive && cr?.number && <span className="st-muted">#{cr.number}</span>}
        </button>
      )}
      items={() => [
        { heading: 'Version' },
        { label: 'Live site', desc: `The ${live} branch — what visitors see`, icon: Radio, checked: isLive, onSelect: () => !isLive && switchBranch(live) },
        ...(open.length || drafts.length ? ['sep', { heading: 'Change requests' }] : []),
        ...drafts.map((d) => ({ label: d.title, desc: 'Draft — not saved yet', icon: GitPullRequest, checked: branch === d.branch, onSelect: () => switchBranch(d.branch) })),
        ...open.map((c) => ({
          label: c.title,
          desc: `#${c.number ?? c.id} · ${c.author?.name || c.author?.login || ''} · ${timeAgo(c.updatedAt)}`,
          icon: GitPullRequest,
          checked: branch === c.branch,
          onSelect: () => switchBranch(c.branch),
        })),
        'sep',
        {
          label: 'New change request…',
          icon: Plus,
          onSelect: async () => {
            const title = await ask.prompt({ title: 'New change request', message: 'Group a set of edits for review. They go live together when merged.', placeholder: 'e.g. Rewrite the consent chapter', confirmLabel: 'Start' });
            if (title) openChangeRequest(title.trim());
          },
        },
        { label: 'All change requests', icon: GitPullRequest, onSelect: () => go('changes') },
      ]}
    />
  );
}

function PrimaryAction() {
  const live = useWs((s) => s.live);
  const branch = useWs((s) => s.branch);
  const count = useWs((s) => Object.keys(s.drafts).length);
  const status = useWs((s) => s.save.status);
  const mode = useSettings((s) => s.publishMode);
  const cr = useWs(currentCR);
  const [merging, setMerging] = useState(false);
  const [busy, setBusy] = useState(false);
  const doSave = async () => {
    setBusy(true);
    try {
      await save();
    } catch {
      /* state shows the error */
    } finally {
      setBusy(false);
    }
  };
  useHotkey('mod+s', () => count && doSave());
  const isLive = branch === live;
  return (
    <>
      {count > 0 && (
        <Button variant={isLive && mode === 'direct' ? 'primary' : undefined} icon={Save} onClick={doSave} loading={busy || status === 'saving'} title={`Save (${modKey} S)`}>
          <span className="st-hide-narrow">{isLive ? (mode === 'direct' ? 'Publish' : 'Save as change request') : 'Save'}</span>
        </Button>
      )}
      {!isLive && cr && (
        <Button variant="primary" icon={GitMerge} onClick={() => setMerging(true)}>
          <span className="st-hide-narrow">Merge</span>
        </Button>
      )}
      <MergeDialog open={merging} onClose={() => setMerging(false)} cr={cr} />
      <ConflictDialog />
    </>
  );
}

/** Review + merge a change request: what changed, then publish. */
export function MergeDialog({ open, onClose, cr }) {
  const live = useWs((s) => s.live);
  const drafts = useWs((s) => s.drafts);
  const kind = useWs((s) => s.kind);
  const [cmp, setCmp] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!open || !cr) return;
    setCmp(null);
    setError(null);
    const b = getBackend();
    b.compare(live, cr.branch).then(setCmp).catch((e) => setError(e.message));
    if (cr.id != null) b.previewUrl(cr).then(setPreview).catch(() => setPreview(null));
  }, [open, cr, live]);
  if (!cr) return null;
  const unsaved = ws.get().branch === cr?.branch ? Object.keys(drafts).length : 0;
  const merge = async () => {
    setBusy(true);
    setError(null);
    try {
      // Merge the change request this dialog was opened for — which need
      // not be the one being edited (it can be opened from the list).
      const editing = ws.get().branch === cr.branch;
      if (editing && unsaved) await save();
      let target = editing ? currentCR() : ws.get().crs.find((c) => c.id === cr.id) || cr;
      if (!target?.id && ws.get().pending[cr.branch]?.saved) {
        // saved, but opening it for review failed earlier: try that first
        await openForReview(cr.branch);
        target = ws.get().crs.find((c) => c.branch === cr.branch);
      }
      if (!target?.id) throw new Error('Save at least one change before merging.');
      await mergeChangeRequest(target);
      onClose();
    } catch (e) {
      setError(e.code === 'conflict' && !e.detail?.moved ? 'The live site changed the same lines since this change request started. Use “Bring in live changes” first, then check the result.' : e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Merge into live"
      icon={GitMerge}
      footer={
        <>
          {cr.id != null && (
            <Button variant="ghost" icon={RefreshCw} onClick={() => updateFromLive(cr).catch((e) => setError(e.message))} disabled={busy}>
              Bring in live changes
            </Button>
          )}
          <span className="st-spacer" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" icon={GitMerge} onClick={merge} loading={busy} disabled={cmp && cmp.files.length === 0 && !unsaved}>
            Merge into live
          </Button>
        </>
      }
    >
      <p style={{ marginTop: 0, color: 'var(--st-text-2)' }}>
        <strong style={{ color: 'var(--st-text)' }}>{cr.title}</strong>
        {cr.id != null && <span className="st-muted"> · #{cr.id}</span>}
        <br />
        Merging publishes these changes to the live {kind === 'github' ? 'site (Netlify rebuilds it in a minute or two)' : 'version on this computer'}.
      </p>
      {unsaved > 0 && (
        <div className="st-banner" style={{ borderRadius: 8, border: 0, marginBottom: 12 }}>
          <AlertTriangle size={15} />
          <div className="st-banner-body">
            {unsaved} unsaved change{unsaved > 1 ? 's' : ''} will be saved first.
          </div>
        </div>
      )}
      {preview && (
        <a className="st-btn" href={preview} target="_blank" rel="noopener noreferrer" style={{ marginBottom: 12, textDecoration: 'none' }}>
          <ExternalLink size={14} /> Open the deploy preview
        </a>
      )}
      {!cmp && !error && (
        <div className="st-row st-muted">
          <Spinner /> Comparing with live…
        </div>
      )}
      {cmp && (
        <div className="st-card-panel">
          <div className="st-card-panel-head">
            <h3>
              {cmp.files.length} file{cmp.files.length === 1 ? '' : 's'} changed
            </h3>
            {cmp.behindBy > 0 && <Badge tone="warning">live has {cmp.behindBy} newer commit{cmp.behindBy > 1 ? 's' : ''}</Badge>}
          </div>
          <ul className="st-list" style={{ maxHeight: 260, overflow: 'auto' }}>
            {cmp.files.map((f) => (
              <li key={f.path}>
                <Badge tone={f.status === 'added' ? 'success' : f.status === 'removed' ? 'danger' : 'info'}>{f.status}</Badge>
                <span className="st-mono st-truncate">{f.path}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && (
        <div className="st-banner" data-tone="danger" style={{ marginTop: 12, borderRadius: 8, border: 0, background: 'var(--st-danger-soft)' }}>
          <AlertTriangle size={15} />
          <div className="st-banner-body">{error}</div>
        </div>
      )}
    </Dialog>
  );
}

const Diff = lazy(() => import('./Diff.jsx'));

function ConflictDialog() {
  const s = useWs((st) => st.save);
  const open = s.status === 'conflict' && s.conflicts?.length > 0;
  return (
    <Dialog open={open} onClose={() => ws.set((st) => ({ save: { ...st.save, status: 'dirty' } }))} title="Someone else saved too" icon={AlertTriangle} size="lg">
      <p style={{ marginTop: 0, color: 'var(--st-text-2)' }}>
        While you were editing, another save changed {s.conflicts?.length === 1 ? 'this file' : 'these files'}. Choose which version to keep for each. Nothing is lost until you choose; if you need parts of both, keep yours, then copy their wording in from History.
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {(s.conflicts || []).map((c) => (
          <ConflictItem key={c.path} c={c} single={s.conflicts.length === 1} />
        ))}
      </div>
    </Dialog>
  );
}

function ConflictItem({ c, single }) {
  const [show, setShow] = useState(single);
  const both = c.theirs != null && c.mine != null && !c.binary;
  let note = null;
  if (c.deleted) note = 'You deleted this file; they changed it.';
  else if (c.theirSha == null) note = 'They deleted this file; you changed it.';
  else if (c.binary) note = 'Both of you replaced this file.';
  return (
    <div className="st-card-panel" style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="st-mono st-truncate" style={{ flex: 1 }}>
          {c.path}
        </span>
        {both && (
          <Button size="sm" variant="ghost" onClick={() => setShow((v) => !v)}>
            {show ? 'Hide differences' : 'Show differences'}
          </Button>
        )}
        <Button size="sm" onClick={() => resolveConflict(c.path, 'theirs')}>
          Use theirs
        </Button>
        <Button size="sm" variant="primary" onClick={() => resolveConflict(c.path, 'mine')}>
          Keep mine
        </Button>
      </div>
      {note && <p className="st-small st-muted" style={{ margin: '8px 0 0' }}>{note}</p>}
      {both && show && (
        <div style={{ marginTop: 10, maxHeight: 320, overflow: 'auto' }}>
          <p className="st-small st-muted" style={{ margin: '0 0 6px' }}>
            Their version, with what keeping yours would change in it:
          </p>
          <Suspense fallback={<Spinner />}>
            <Diff before={c.theirs} after={c.mine} prose={/\.md$/.test(c.path)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

/** Strip under the top bar while editing a change request (GitBook does the same). */
export function ChangeRequestStrip() {
  const live = useWs((s) => s.live);
  const branch = useWs((s) => s.branch);
  const cr = useWs(currentCR);
  const ask = useAsk();
  if (branch === live || !cr) return null;
  return (
    <div className="st-banner" data-tone="purple">
      <GitPullRequest size={15} />
      <div className="st-banner-body">
        <strong>{cr.title}</strong>
        <span className="st-muted">
          {' '}
          —{' '}
          {cr.status === 'draft'
            ? cr.saved
              ? 'saved, but not open for review yet'
              : 'a draft change request; it opens for review when you first save'
            : cr.status === 'open'
              ? `change request #${cr.number ?? cr.id}. Edits stay here until it is merged.`
              : `change request #${cr.number ?? cr.id} was already ${cr.status}. Saving puts your edits in a new one.`}
        </span>
      </div>
      {cr.status === 'draft' && cr.saved ? (
        <Button size="sm" variant="primary" onClick={() => openForReview(branch).catch((e) => toast(e.message, { tone: 'error' }))}>
          Open for review
        </Button>
      ) : (
        <a href={href('changes', cr.id ?? '')} className="st-small">
          Review
        </a>
      )}
      {cr.status === 'draft' && !cr.saved && (
        <button
          type="button"
          className="st-icon-btn"
          data-size="sm"
          title="Discard this draft change request"
          onClick={async () => {
            if (await ask.confirm({ title: 'Discard this change request?', message: 'Its unsaved edits are thrown away.', tone: 'danger', confirmLabel: 'Discard' })) discardPending(branch).catch((e) => toast(e.message, { tone: 'error' }));
          }}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

/** The GitBook-mirror warning (CLAUDE.md rule 1), shown on toolbox pages. */
export function MirrorBanner() {
  const [hidden, setHidden] = useState(() => sessionStorage.getItem('neoflix-studio-mirror-ack') === '1');
  if (!STUDIO.mirror.active || hidden) return null;
  return (
    <div className="st-banner">
      <AlertTriangle size={15} color="var(--st-warning)" />
      <div className="st-banner-body">
        <strong>The toolbox is still synced from GitBook.</strong> An automatic copy from <span className="st-mono">{STUDIO.mirror.source}</span> can overwrite
        toolbox edits made here. Keep editing in one place until the sync is switched off — see “Retiring the GitBook mirror” in STUDIO.md.
      </div>
      <button
        type="button"
        className="st-icon-btn"
        data-size="sm"
        aria-label="Hide for this session"
        onClick={() => {
          sessionStorage.setItem('neoflix-studio-mirror-ack', '1');
          setHidden(true);
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}

/** Breadcrumbs for a toolbox page from the tree. */
export function useDocCrumbs(rel) {
  const tree = useSummary();
  if (!tree || !rel) return { crumbs: [], title: '' };
  for (const g of tree.groups) {
    const chain = [];
    const walk = (items) => {
      for (const n of items) {
        if (n.path === rel) return n;
        chain.push(n);
        const hit = walk(n.children);
        if (hit) return hit;
        chain.pop();
      }
      return null;
    };
    const hit = walk(g.items);
    if (hit) {
      return {
        crumbs: [...(g.title ? [{ label: g.title }] : []), ...chain.map((n) => ({ label: n.title, href: href('docs', n.path) }))],
        title: hit.title,
      };
    }
  }
  return { crumbs: [], title: rel };
}
