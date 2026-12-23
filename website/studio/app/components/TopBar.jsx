/**
 * TopBar.jsx — breadcrumbs, which version you're editing (live or a
 * change request), save state, and the page-level toggles. Plus the
 * change-request strip, the merge dialog and the save-conflict dialog,
 * which all hang off the same state.
 */
import { GoneLiveChip } from './GoneLive.jsx';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { lazyView } from '../lib/staleChunk.js';
import {
  PanelLeft, Menu as MenuIcon, ChevronRight, GitPullRequest, GitMerge, Check, CloudOff, Loader2, AlertTriangle, Plus, Radio,
  Eye, AppWindow, MessageSquare, History, ExternalLink, RefreshCw, X, Save, Send, CircleDot, FileText, Globe, Image as ImageIcon, FileCode2,
} from 'lucide-react';
import {
  useWs, ws, save, switchBranch, openChangeRequest, mergeChangeRequest, discardAll, resolveConflict, getBackend, currentCR, flushEdits, updateFromLive, discardPending, openForReview, mayPublish,
} from '../state/workspace.js';
import { useSettings, setSetting } from '../state/settings.js';
import { useUi, toggleSidebar, setRightPanel } from '../state/ui.js';
import { useRoute, href, go } from '../lib/router.js';
import { openTabPreview, openPathInTab } from '../lib/tabPreview.js';
import { useSummary } from '../state/tree.js';
import { STUDIO } from '../config.js';
import { Button, IconButton, Menu, Dialog, Badge, Spinner, timeAgo, useTick, useHotkey, modKey, useAsk, toast, HoverCard } from './ui.jsx';
import { usePagesIndex } from '../state/pages.js';
import { describePath } from '../lib/describePath.js';
import { Term } from './glossary.jsx';
import AskToPublish from './AskToPublish.jsx';
import CombineDialog, { Question, questions } from './CombineDialog.jsx';

export default function TopBar({ title, crumbs = [], pageTools = false, threadCount = 0, rel = null, sitePath = null }) {
  const sidebar = useUi((s) => s.sidebar);
  const rightPanel = useUi((s) => s.rightPanel);
  const preview = useSettings((s) => s.preview);
  const sitePreview = useSettings((s) => s.sitePreview);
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
      <GoneLiveChip />
      <BranchPill />
      {sitePath && (
        <>
          <IconButton icon={Eye} label="Preview beside the editor" active={sitePreview === 'split'} onClick={() => setSetting('sitePreview', sitePreview === 'split' ? 'off' : 'split')} shortcut={`${modKey} ⇧ P`} />
          <IconButton icon={AppWindow} label="Preview on the site, in a browser tab" onClick={() => openPathInTab(sitePath)} />
        </>
      )}
      {pageTools && (
        <>
          <IconButton icon={Eye} label="Preview beside the editor" active={preview === 'split'} onClick={() => setSetting('preview', preview === 'split' ? 'off' : 'split')} shortcut={`${modKey} ⇧ P`} />
          <IconButton icon={AppWindow} label="Preview on the site, in a browser tab" onClick={() => openTabPreview(rel || '')} />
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
  else if (save_.status === 'error') body = (<><CloudOff size={13} /> Not saved</>);
  else if (count) body = (<><CircleDot size={13} color="var(--st-warning)" /> {count} unsaved change{count > 1 ? 's' : ''}</>);
  else if (save_.at) body = (<><Check size={13} /> Saved {timeAgo(save_.at)}</>);
  else body = null;
  if (!body) return null;
  return (
    <HoverCard interactive placement="bottom" width={320} label="Saving" content={({ close }) => <SaveCard close={close} />}>
      <span className="st-save-state st-hide-narrow" data-status={save_.status} tabIndex={0}>
        {body}
      </span>
    </HoverCard>
  );
}

/** What resting on the save state shows: which pages wait to be saved, or where it all went. */
function SaveCard({ close }) {
  const save_ = useWs((s) => s.save);
  const drafts = useWs((s) => s.drafts);
  const branch = useWs((s) => s.branch);
  const live = useWs((s) => s.live);
  const cr = useWs(currentCR);
  const pages = usePagesIndex((s) => s.pages);
  const autosave = useSettings((s) => s.autosave);
  const list = Object.values(drafts)
    .map((d) => ({ d, info: describePath(d.path, pages) }))
    .sort((a, b) => a.info.label.localeCompare(b.info.label));
  const where = branch === live ? 'Live' : cr?.title ? `“${cr.title}”` : branch;
  const doSave = () => {
    close();
    save().catch(() => {});
  };
  return (
    <div className="st-save-card">
      {save_.status === 'error' && (
        <>
          <h4>
            <CloudOff size={15} aria-hidden="true" style={{ color: 'var(--st-danger)' }} /> Not saved
          </h4>
          <p>{save_.error}</p>
        </>
      )}
      {list.length > 0 ? (
        <>
          {save_.status !== 'error' && (
            <h4>
              <CircleDot size={15} aria-hidden="true" style={{ color: 'var(--st-warning)' }} /> {list.length} unsaved change{list.length > 1 ? 's' : ''}
            </h4>
          )}
          <ul className="st-save-list">
            {list.slice(0, 8).map(({ d, info }) => {
              const Icon = info.kind === 'doc' ? FileText : info.kind === 'site' ? Globe : info.kind === 'file' ? ImageIcon : FileCode2;
              const inner = (
                <>
                  <Icon size={14} aria-hidden="true" />
                  <span className="st-save-list-label">{info.label}</span>
                  <span className="st-save-list-sub">{d.delete ? 'deleted' : info.sub}</span>
                </>
              );
              return <li key={d.path}>{info.href ? <a href={info.href} onClick={close}>{inner}</a> : <span>{inner}</span>}</li>;
            })}
            {list.length > 8 && <li className="st-muted st-small" style={{ padding: '2px 8px' }}>and {list.length - 8} more</li>}
          </ul>
          <p className="st-small st-muted" style={{ marginTop: 8 }}>
            {autosave ? 'They save by themselves when you pause.' : 'Automatic saving is off.'} Until then they are kept in this browser, so nothing is lost if you close it. Saving goes to {where}.
          </p>
          <div className="st-card-foot">
            <Button size="sm" variant="primary" icon={Save} onClick={doSave} loading={save_.status === 'saving'}>
              {save_.status === 'error' ? 'Try again' : 'Save now'}
            </Button>
          </div>
        </>
      ) : save_.status === 'saving' ? (
        <h4>
          <Loader2 size={15} aria-hidden="true" style={{ animation: 'st-spin 0.8s linear infinite' }} /> Saving to {where}…
        </h4>
      ) : save_.at ? (
        <>
          <h4>
            <Check size={15} aria-hidden="true" style={{ color: 'var(--st-success)' }} /> Everything is saved
          </h4>
          <p>
            Last saved at {new Date(save_.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}, to {where}.
          </p>
        </>
      ) : null}
    </div>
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
        <button {...p} type="button" className="st-branch-pill" data-tour="version" data-live={isLive || undefined} title={isLive ? 'You are looking at the live site' : `Change request: ${cr?.title || branch}`}>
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
  const may = useWs(mayPublish);
  const chosen = useSettings((s) => s.publishMode);
  const mode = may ? chosen : 'change-requests';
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
  useHotkey('mod+s', async () => {
    if (!count) await flushEdits(); // letters typed a moment ago aren't an edit yet
    if (Object.keys(ws.get().drafts).length) doSave();
  });
  const isLive = branch === live;
  return (
    <>
      {count > 0 && (
        <Button variant={isLive && mode === 'direct' ? 'primary' : undefined} icon={Save} onClick={doSave} loading={busy || status === 'saving'} title={`Save (${modKey} S)`}>
          <span className="st-hide-narrow">{isLive ? (mode === 'direct' ? 'Publish' : 'Save as change request') : 'Save'}</span>
        </Button>
      )}
      {!isLive && cr && (
        <Button variant="primary" icon={may ? GitMerge : Send} onClick={() => setMerging(true)}>
          <span className="st-hide-narrow">{may ? 'Merge' : cr.asked ? 'Asked to publish' : 'Ask to publish'}</span>
        </Button>
      )}
      <MergeDialog open={merging} onClose={() => setMerging(false)} cr={cr} />
      <ConflictDialog />
      <CombineDialog />
    </>
  );
}

/** Review + merge a change request, or, for someone whose work an admin puts live, how to ask. */
export function MergeDialog(props) {
  const may = useWs(mayPublish);
  return may ? <MergeNow {...props} /> : <AskToPublish {...props} />;
}

/** What changed, then publish. */
function MergeNow({ open, onClose, cr }) {
  const live = useWs((s) => s.live);
  const drafts = useWs((s) => s.drafts);
  const kind = useWs((s) => s.kind);
  const [cmp, setCmp] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  /** Live's changes in first. What there is to choose has a dialog of its own. */
  const bringIn = async (target) => {
    if (!(await updateFromLive(target))) onClose();
  };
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
      if (e.code !== 'conflict' || e.detail?.moved) return setError(e.message);
      // Live changed the same words since: put the two together first.
      try {
        await bringIn(ws.get().crs.find((c) => c.branch === cr.branch) || cr);
        setError('The live site had changed since. Those changes are in this change request now: look it over, then merge.');
      } catch (e2) {
        setError(e2.message);
      }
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
            <Button variant="ghost" icon={RefreshCw} onClick={() => bringIn(cr).catch((e) => setError(e.message))} disabled={busy} title="Copy what was published to Live since this change request began into it, so the merge is checked against the site as it is now">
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
        <Term k="merge">Merging</Term> publishes these changes to the <Term k="live">live</Term> {kind === 'github' ? 'site (Netlify rebuilds it in a minute or two)' : 'version on this computer'}.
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

const Diff = lazyView(() => import('./Diff.jsx'));

function ConflictDialog() {
  const s = useWs((st) => st.save);
  const list = s.conflicts || [];
  const open = s.status === 'conflict' && list.length > 0;
  return (
    <Dialog open={open} onClose={() => ws.set((st) => ({ save: { ...st.save, status: 'dirty' } }))} title="Someone else saved too" icon={AlertTriangle} size="lg">
      <p className="st-combine-intro">
        {list.every((c) => c.pieces)
          ? 'While you were typing, someone else changed the same words. Which should stay? You can still edit them afterwards. Everything else is put together for you.'
          : `While you were editing, another save changed ${list.length === 1 ? 'this file' : 'these files'}. Choose which version to keep. Nothing is lost until you choose; if you need parts of both, keep yours, then copy their wording in from History.`}
      </p>
      {list.map((c) => (
        <ConflictItem key={`${c.path}${c.theirSha}`} c={c} single={list.length === 1} />
      ))}
    </Dialog>
  );
}

function ConflictItem({ c, single }) {
  const pages = usePagesIndex((s) => s.pages);
  const [show, setShow] = useState(single);
  const [picked, setPicked] = useState({});
  const [busy, setBusy] = useState(false);
  const ask = useMemo(() => (c.pieces ? questions(c) : []), [c]);
  const go = (choice) => {
    setBusy(true);
    resolveConflict(c.path, choice).catch((e) => toast(e.message, { tone: 'error' })).finally(() => setBusy(false));
  };
  const name = c.path.endsWith('SUMMARY.md') ? 'The order of the toolbox' : describePath(c.path, pages).label;
  if (c.pieces) {
    return (
      <section className="st-combine-file">
        <h3>{name}</h3>
        {ask.map((q) => (
          <Question key={q.at} q={q} by={c.by} live="Theirs" mine="Yours" option={{ name: `${c.path}#${q.at}`, picked: picked[q.at], onPick: (v) => setPicked((p) => ({ ...p, [q.at]: v })) }} />
        ))}
        <div className="st-combine-go">
          <Button variant="primary" disabled={Object.keys(picked).length < ask.length} loading={busy} onClick={() => go(ask.map((q) => picked[q.at]))}>
            {ask.length === 1 ? 'Use this one' : 'Use these'}
          </Button>
        </div>
      </section>
    );
  }
  const both = c.theirs != null && c.mine != null && !c.binary;
  let note = null;
  if (c.deleted) note = 'You deleted this file; they changed it.';
  else if (c.theirSha == null) note = 'They deleted this file; you changed it.';
  else if (c.binary) note = 'Both of you replaced this file.';
  return (
    <section className="st-combine-file">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h3 className="st-truncate" style={{ flex: 1 }} title={c.path}>
          {name}
        </h3>
        {both && (
          <Button size="sm" variant="ghost" onClick={() => setShow((v) => !v)}>
            {show ? 'Hide differences' : 'Show differences'}
          </Button>
        )}
        <Button size="sm" disabled={busy} onClick={() => go('theirs')}>
          Use theirs
        </Button>
        <Button size="sm" variant="primary" loading={busy} onClick={() => go('mine')}>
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
    </section>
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
          {cr.status === 'draft' ? (
            cr.saved ? (
              <>
                saved, but not <Term k="review">open for review</Term> yet
              </>
            ) : (
              <>
                a draft <Term k="change-request">change request</Term>; it <Term k="review">opens for review</Term> when you first save
              </>
            )
          ) : cr.status === 'open' ? (
            <>
              <Term k="change-request">change request</Term> #{cr.number ?? cr.id}. Edits stay here until it is <Term k="merge">merged</Term>.
            </>
          ) : (
            `change request #${cr.number ?? cr.id} was already ${cr.status}. Saving puts your edits in a new one.`
          )}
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
  const editor = useWs((s) => s.user?.via === 'google'); // someone who writes, not someone who runs the repository
  if (!STUDIO.mirror.active || hidden) return null;
  return (
    <div className="st-banner">
      <AlertTriangle size={15} color="var(--st-warning)" />
      <div className="st-banner-body">
        <strong>
          The toolbox is still <Term k="gitbook-sync">synced from GitBook</Term>.
        </strong>{' '}
        {editor ? (
          <>Until that sync is switched off, GitBook’s copy wins: a toolbox page edited here can be overwritten the next time it runs. The site pages (Home, Neoflix, Publications) are not affected.</>
        ) : (
          <>
            An automatic copy from <span className="st-mono">{STUDIO.mirror.source}</span> can overwrite toolbox edits made here. Keep editing in one place until the sync is switched off — see “GitBook is retired” in STUDIO.md.
          </>
        )}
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
