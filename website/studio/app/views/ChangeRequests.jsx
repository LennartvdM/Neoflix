/**
 * ChangeRequests.jsx — GitBook's change requests.
 *
 *   #/changes        the list: Open · Merged · Closed, with change requests
 *                    that haven't been saved yet ("Draft") on top
 *   #/changes/<id>   one change request: title and description (editable
 *                    while open), what it changes compared with live (a
 *                    readable diff per page, before/after for images), the
 *                    comments left on those pages, and merge / close.
 *
 * Words: "change request", "saved version", "live" — never branch/commit.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GitPullRequest, GitPullRequestDraft, GitPullRequestClosed, GitMerge, Plus, Search, MessageSquare, ChevronRight, ArrowLeft,
  PencilLine, RefreshCw, MoreHorizontal, RotateCcw, Trash2, FileText, FileCode, Image as ImageIcon, ListTree, AlertTriangle,
  CheckCircle2, Check, Send, FoldVertical, UnfoldVertical, Eye, FileDiff, MailQuestion, CircleDot, XCircle, ArrowRightLeft,
} from 'lucide-react';
import {
  ws, useWs, getBackend, switchBranch, refreshChangeRequests, refreshThreads, openChangeRequest, discardPending, mayPublish, updateChangeRequest,
  closeChangeRequest, updateFromLive, replyThread, resolveThread,
} from '../state/workspace.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { href, go } from '../lib/router.js';
import { STUDIO, isDocPath, docRel } from '../config.js';
import { quote } from '../lib/quote.js';
import TopBar, { MergeDialog, ChangeRequestStrip } from '../components/TopBar.jsx';
import { AskCallout } from '../components/Waiting.jsx';
import ReadFirst from '../components/ReadFirst.jsx';
import { Term } from '../components/glossary.jsx';
import { AutoTextarea, Avatar, Badge, Button, IconButton, Empty, Menu, Segmented, Spinner, useAsk, toast, timeAgo, useTick } from '../components/ui.jsx';
import Diff, { ImageDiff, DiffStat, isImagePath, isBinaryPath, isProsePath, useDiffModel } from '../components/Diff.jsx';
import { SITE_FILES } from '../../core/sitePages.js';
import { ADDRESS_FILES } from '../../core/addresses.js';
import '../styles/review.css';

const STATUS = {
  draft: { label: 'Draft', tone: undefined, icon: GitPullRequestDraft },
  open: { label: 'Open', tone: 'success', icon: GitPullRequest },
  merged: { label: 'Merged', tone: 'purple', icon: GitMerge },
  closed: { label: 'Closed', tone: 'danger', icon: GitPullRequestClosed },
};

const crNumber = (cr) => cr.number ?? cr.id;
const authorName = (a) => a?.name || a?.login || 'Someone';
const fullDate = (d) => (d ? new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const sameId = (a, b) => a != null && b != null && String(a) === String(b);

export default function ChangeRequests({ id }) {
  return id ? <Detail key={id} id={id} /> : <List />;
}

function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.open;
  const Icon = s.icon;
  return (
    <Badge tone={s.tone}>
      <Icon size={12} /> {s.label}
    </Badge>
  );
}

/** Avatar with a small status glyph on its corner. */
function Who({ user, status, size = 32 }) {
  const Icon = (STATUS[status] || STATUS.open).icon;
  return (
    <span className="st-cr-who">
      <Avatar user={user} size={size} />
      <span className="st-cr-who-status" data-status={status} aria-hidden="true">
        <Icon size={10} strokeWidth={2.5} />
      </span>
    </span>
  );
}

// ===========================================================================
// The list
// ===========================================================================

function List() {
  useTick(30000);
  const crs = useWs((s) => s.crs);
  const pending = useWs((s) => s.pending);
  const branch = useWs((s) => s.branch);
  const user = useWs((s) => s.user);
  const threads = useWs((s) => s.threads);
  const unsavedHere = useWs((s) => Object.keys(s.drafts).length);
  const may = useWs(mayPublish);
  const ask = useAsk();
  const [tab, setTab] = useState('open');
  const [q, setQ] = useState('');

  useEffect(() => {
    refreshChangeRequests();
    refreshThreads();
  }, []);

  const drafts = useMemo(() => Object.values(pending).sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0)), [pending]);
  const counts = {
    open: crs.filter((c) => c.status === 'open').length + drafts.length,
    merged: crs.filter((c) => c.status === 'merged').length,
    closed: crs.filter((c) => c.status === 'closed').length,
  };
  const needle = q.trim().toLowerCase().replace(/^#/, '');
  const matches = (title, num) => !needle || title.toLowerCase().includes(needle) || (num != null && String(num) === needle);
  const sortKey = (c) => Date.parse(c.status === 'merged' ? c.mergedAt || c.updatedAt : c.updatedAt) || 0;
  const list = crs.filter((c) => c.status === tab && matches(c.title, crNumber(c))).sort((a, b) => sortKey(b) - sortKey(a));
  const shownDrafts = tab === 'open' ? drafts.filter((d) => matches(d.title)) : [];
  const commentsFor = (cr) => threads.filter((t) => !t.resolved && sameId(t.cr, cr.id)).length;

  const newCR = async () => {
    const title = await ask.prompt({
      title: 'New change request',
      message: 'Group a set of edits for review. They go live together when merged.',
      placeholder: 'e.g. Rewrite the consent chapter',
      confirmLabel: 'Start',
    });
    if (!title?.trim()) return;
    try {
      await openChangeRequest(title.trim());
      setTab('open');
    } catch (e) {
      toast(e.message, { tone: 'error' });
    }
  };

  const discard = async (d) => {
    const ok = await ask.confirm({
      title: 'Discard this draft change request?',
      message: `${quote(d.title)} and its unsaved edits are thrown away. This can’t be undone.`,
      tone: 'danger',
      confirmLabel: 'Discard',
    });
    if (ok) await discardPending(d.branch).catch((e) => toast(e.message, { tone: 'error' }));
  };

  const tabLabel = (label, n) => (
    <>
      {label} <span className="st-cr-count">{n}</span>
    </>
  );

  return (
    <>
      <TopBar title="Change requests" />
      <ChangeRequestStrip />
      <div className="st-scroll">
        <div className="st-panel-page">
          <div className="st-panel-head">
            <div style={{ flex: 1, minWidth: 240 }}>
              <h1>Change requests</h1>
              <p>
                Edits are grouped into <Term k="change-request">change requests</Term>, so they can be checked first. Nothing goes <Term k="live">live</Term> until one is{' '}
                <Term k="merge">merged</Term>.
              </p>
            </div>
            <Button variant="primary" icon={Plus} onClick={newCR}>
              New change request
            </Button>
          </div>

          <div className="st-cr-toolbar">
            <Segmented
              label="Show"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'open', label: tabLabel('Open', counts.open) },
                { value: 'merged', label: tabLabel('Merged', counts.merged) },
                { value: 'closed', label: tabLabel('Closed', counts.closed) },
              ]}
            />
            <div className="st-cr-filter">
              <Search size={14} />
              <input className="st-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title or number" aria-label="Filter change requests" />
            </div>
          </div>

          {shownDrafts.length > 0 && (
            <>
              <div className="st-cr-section-title">Not saved yet</div>
              <div className="st-card-panel">
                <ul className="st-cr-list">
                  {shownDrafts.map((d) => {
                    const editing = branch === d.branch;
                    return (
                      <li key={d.branch}>
                        <div className="st-cr-row" data-editing={editing || undefined}>
                          <Who user={user} status="draft" />
                          <div className="st-cr-main">
                            <div className="st-cr-title">
                              <span>{d.title}</span>
                              {editing && <span className="st-editing">Editing</span>}
                            </div>
                            <div className="st-cr-meta">
                              <span>Opens for review when you first save</span>
                              <span className="st-sep" />
                              <span title={fullDate(d.createdAt)}>started {timeAgo(d.createdAt)}</span>
                              {editing && unsavedHere > 0 && (
                                <>
                                  <span className="st-sep" />
                                  <span style={{ color: 'var(--st-warning)' }}>
                                    {unsavedHere} unsaved change{unsavedHere === 1 ? '' : 's'}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="st-cr-side">
                            <StatusBadge status="draft" />
                            {!editing && (
                              <Button size="sm" icon={PencilLine} onClick={() => switchBranch(d.branch).catch((e) => toast(e.message, { tone: 'error' }))}>
                                <span className="st-hide-narrow">Continue editing</span>
                              </Button>
                            )}
                            <IconButton icon={Trash2} label="Discard this draft" onClick={() => discard(d)} />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {list.length > 0 && <div className="st-cr-section-title">Open for review</div>}
            </>
          )}

          {list.length > 0 && (
            <div className="st-card-panel">
              <ul className="st-cr-list">
                {list.map((c) => {
                  const editing = branch === c.branch && c.status === 'open';
                  const comments = commentsFor(c);
                  const when = c.status === 'merged' ? c.mergedAt || c.updatedAt : c.updatedAt;
                  return (
                    <li key={c.id}>
                      <a className="st-cr-row" href={href('changes', c.id)} data-editing={editing || undefined}>
                        <Who user={c.author} status={c.status} />
                        <div className="st-cr-main">
                          <div className="st-cr-title">
                            <span>{c.title}</span>
                            {editing && <span className="st-editing">Editing</span>}
                          </div>
                          <div className="st-cr-meta">
                            <span>#{crNumber(c)}</span>
                            <span className="st-sep" />
                            <span>by {authorName(c.author)}</span>
                            <span className="st-sep" />
                            <span title={fullDate(when)}>
                              {c.status === 'merged' ? 'merged' : c.status === 'closed' ? 'closed' : 'updated'} {timeAgo(when)}
                            </span>
                          </div>
                        </div>
                        <div className="st-cr-side">
                          {comments > 0 && (
                            <span className="st-cr-comments" title={`${comments} open comment${comments === 1 ? '' : 's'}`}>
                              <MessageSquare size={13} /> {comments}
                            </span>
                          )}
                          {c.status === 'open' && c.asked && (
                            <Badge tone="purple">
                              <Send size={12} /> {may ? 'Waiting for you' : 'Waiting for an admin'}
                            </Badge>
                          )}
                          {c.status === 'open' && c.back && <Badge tone="warning">Not yet</Badge>}
                          <StatusBadge status={c.status} />
                          <ChevronRight size={16} className="st-cr-chevron" />
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {!list.length && !shownDrafts.length && <EmptyTab tab={tab} filtered={!!needle} onNew={newCR} />}
        </div>
      </div>
    </>
  );
}

function EmptyTab({ tab, filtered, onNew }) {
  if (filtered) return <Empty icon={Search} title="Nothing matches that filter">Try another word, or clear the filter.</Empty>;
  if (tab === 'merged')
    return (
      <Empty icon={GitMerge} title="Nothing merged yet">
        Change requests show up here once they’re merged — that’s the moment their changes went live.
      </Empty>
    );
  if (tab === 'closed')
    return (
      <Empty icon={GitPullRequestClosed} title="No closed change requests">
        Change requests closed without merging end up here. Their changes are kept, and you can reopen them any time.
      </Empty>
    );
  return (
    <div className="st-card-panel" style={{ paddingBottom: 18 }}>
      <Empty
        icon={GitPullRequest}
        title="No open change requests"
        action={
          <Button variant="primary" icon={Plus} onClick={onNew}>
            New change request
          </Button>
        }
      >
        Just start editing: your first save starts a change request automatically, and nothing goes live until it’s merged.
      </Empty>
      <div className="st-cr-howto" style={{ padding: '0 18px' }}>
        <div>
          <strong>
            <span className="st-cr-howto-n">1</span> Edit
          </strong>
          Change any page. Saving keeps your edits inside the change request.
        </div>
        <div>
          <strong>
            <span className="st-cr-howto-n">2</span> Review
          </strong>
          See exactly what changed, page by page, and discuss it in comments.
        </div>
        <div>
          <strong>
            <span className="st-cr-howto-n">3</span> Merge
          </strong>
          Merging publishes everything in it to the live site at once.
        </div>
      </div>
    </div>
  );
}

// ===========================================================================
// One change request
// ===========================================================================

function Detail({ id }) {
  const [synced, setSynced] = useState(false);
  const crs = useWs((s) => s.crs);
  const cr = crs.find((c) => sameId(c.id, id));
  useEffect(() => {
    let alive = true;
    setSynced(false);
    Promise.all([refreshChangeRequests(), refreshThreads()]).finally(() => alive && setSynced(true));
    return () => {
      alive = false;
    };
  }, [id]);
  if (!cr) {
    return (
      <>
        <TopBar title={`#${id}`} crumbs={[{ label: 'Change requests', href: href('changes') }]} />
        <div className="st-scroll">
          {synced ? (
            <Empty
              icon={GitPullRequest}
              title="Change request not found"
              action={
                <a className="st-btn" href={href('changes')} style={{ textDecoration: 'none' }}>
                  <ArrowLeft size={14} /> All change requests
                </a>
              }
            >
              There is no change request #{id}. It may have been deleted.
            </Empty>
          ) : (
            <div className="st-center" style={{ minHeight: 240 }}>
              <Spinner />
            </div>
          )}
        </div>
      </>
    );
  }
  return <CRDetail key={cr.id} cr={cr} />;
}

function CRDetail({ cr }) {
  useTick(30000);
  const live = useWs((s) => s.live);
  const branch = useWs((s) => s.branch);
  const kind = useWs((s) => s.kind);
  const editing = branch === cr.branch;
  const unsaved = useWs((s) => (s.branch === cr.branch ? Object.keys(s.drafts).length : 0));
  const headHere = useWs((s) => (s.branch === cr.branch ? s.head : null));
  const pages = usePagesIndex((s) => s.pages);
  const ask = useAsk();
  const readOnly = cr.status !== 'open';

  const [reload, setReload] = useState(0);
  const [cmp, setCmp] = useState({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    setCmp((c) => (c.status === 'ready' ? { ...c, refreshing: true } : { status: 'loading' }));
    getBackend()
      .compare(live, cr.branch)
      .then((r) => alive && setCmp({ status: 'ready', ...r, at: Date.now() }))
      .catch((e) => alive && setCmp({ status: 'error', error: e.message, code: e.code }));
    return () => {
      alive = false;
    };
  }, [live, cr.branch, headHere, reload, cr.updatedAt, cr.headSha]);

  const [preview, setPreview] = useState(null);
  useEffect(() => {
    let alive = true;
    if (cr.status !== 'open') {
      setPreview(null);
      return undefined;
    }
    getBackend()
      .previewUrl(cr)
      .then((u) => alive && setPreview(u || null))
      .catch(() => alive && setPreview(null));
    return () => {
      alive = false;
    };
  }, [cr.id, cr.status, headHere]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    ensurePagesIndex().catch(() => {});
  }, []);

  const files = useMemo(() => (cmp.status === 'ready' ? cmp.files : []), [cmp]);
  const touchesDocs = files.some((f) => f.path.startsWith(`${STUDIO.docsRoot}/`));
  const nothingToMerge = cmp.status === 'ready' && files.length === 0 && !unsaved;

  const may = useWs(mayPublish);
  const [merging, setMerging] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(null);

  const edit = async () => {
    try {
      if (!editing) await switchBranch(cr.branch);
      const first = files.find((f) => f.status !== 'removed' && isDocPath(f.path) && f.path !== STUDIO.summaryPath);
      go('docs', first ? docRel(first.path) : '');
    } catch (e) {
      toast(e.message, { tone: 'error' });
    }
  };
  const bringLive = async () => {
    setBusy('live');
    try {
      await updateFromLive(cr);
      setReload((n) => n + 1);
    } catch (e) {
      toast(e.message, { tone: 'error', timeout: 8000 });
    } finally {
      setBusy(null);
    }
  };
  const close = async () => {
    const ok = await ask.confirm({
      title: 'Close this change request?',
      message: 'Its changes stay saved but won’t go live. You can reopen it any time.',
      tone: 'danger',
      confirmLabel: 'Close change request',
    });
    if (!ok) return;
    setBusy('close');
    try {
      await closeChangeRequest(cr);
      toast(`Closed ${quote(cr.title)}`);
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(null);
    }
  };
  const reopen = async () => {
    setBusy('reopen');
    try {
      await updateChangeRequest(cr.id, { status: 'open' });
      toast(`Reopened ${quote(cr.title)}`);
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  const verb = { open: 'opened', merged: 'opened', closed: 'opened' }[cr.status] || 'opened';

  return (
    <>
      <TopBar title={cr.title} crumbs={[{ label: 'Change requests', href: href('changes') }]} />
      <div className="st-scroll">
        <div className="st-panel-page">
          <a className="st-cr-back" href={href('changes')}>
            <ArrowLeft size={14} /> All change requests
          </a>

          <div className="st-cr-status-line">
            <StatusBadge status={cr.status} />
            <span>#{crNumber(cr)}</span>
            <span className="st-sep" />
            <Avatar user={cr.author} size={18} />
            <span>
              <strong style={{ color: 'var(--st-text-2)', fontWeight: 500 }}>{authorName(cr.author)}</strong> {verb} this{' '}
              <span title={fullDate(cr.createdAt)}>{timeAgo(cr.createdAt)}</span>
            </span>
            {cr.updatedAt && cr.updatedAt !== cr.createdAt && (
              <>
                <span className="st-sep" />
                <span title={fullDate(cr.updatedAt)}>updated {timeAgo(cr.updatedAt)}</span>
              </>
            )}
            {editing && !readOnly && <span className="st-editing">You’re editing this</span>}
          </div>

          <TitleField cr={cr} readOnly={readOnly} />
          <DescriptionField cr={cr} readOnly={readOnly} />
          <SummaryBlock summary={cr.summary} />

          <div className="st-cr-actions">
            {cr.status === 'open' && (
              <>
                <Button icon={PencilLine} onClick={edit}>
                  {editing ? 'Continue editing' : 'Edit this change request'}
                </Button>
                {preview && (
                  <a className="st-btn" href={preview} target="_blank" rel="noopener noreferrer">
                    <Eye size={16} /> Open preview
                  </a>
                )}
                {kind === 'github' && (
                  <Button icon={MailQuestion} onClick={() => setAsking(true)} disabled={nothingToMerge || cmp.status !== 'ready'}>
                    Let someone read it first
                  </Button>
                )}
                <span className="st-spacer" />
                <Menu
                  placement="bottom-end"
                  label="More actions"
                  trigger={(p) => <IconButton {...p} icon={MoreHorizontal} label="More actions" />}
                  items={[
                    { label: 'Bring in live changes', desc: 'Update this change request with what’s live now', icon: RefreshCw, onSelect: bringLive },
                    'sep',
                    { label: 'Close change request', desc: 'Keep the changes, but don’t publish them', icon: XCircle, tone: 'danger', onSelect: close },
                  ]}
                />
                <Button
                  variant="primary"
                  icon={may ? GitMerge : Send}
                  onClick={() => setMerging(true)}
                  disabled={nothingToMerge || busy === 'close'}
                  title={nothingToMerge ? 'Nothing to merge yet — no changes compared with live' : may ? 'Publish these changes to the live site' : 'An admin puts these changes on the live site'}
                >
                  {may ? 'Merge' : cr.asked ? 'Asked to publish' : 'Ask to publish'}
                </Button>
              </>
            )}
            {cr.status === 'closed' && (
              <>
                <span className="st-muted st-small">
                  Closed {timeAgo(cr.updatedAt)} without merging.{' '}
                  {cmp.status === 'error' ? 'Its saved versions are no longer available, so it can’t be reopened.' : 'Its changes are kept.'}
                </span>
                <span className="st-spacer" />
                {cmp.status === 'ready' && (
                  <Button icon={RotateCcw} onClick={reopen} loading={busy === 'reopen'}>
                    Reopen
                  </Button>
                )}
              </>
            )}
            {cr.status === 'merged' && (
              <span className="st-row" style={{ color: 'var(--st-text-2)', fontSize: 13 }}>
                <CheckCircle2 size={16} color="var(--st-purple)" />
                <span title={fullDate(cr.mergedAt || cr.updatedAt)}>
                  Merged {timeAgo(cr.mergedAt || cr.updatedAt)} — these changes are live{kind === 'github' ? ' once the site has rebuilt' : ''}.
                </span>
              </span>
            )}
          </div>

          <AskCallout cr={cr} />
          {cr.status === 'open' && cmp.status === 'ready' && cmp.behindBy > 0 && (
            <div className="st-cr-callout">
              <AlertTriangle size={16} color="var(--st-warning)" />
              <div>
                <strong>The live site has changed since this change request started.</strong> Bring those changes in, so you review and merge against what’s
                live now.
              </div>
              <Button size="sm" icon={RefreshCw} onClick={bringLive} loading={busy === 'live'}>
                Bring in live changes
              </Button>
            </div>
          )}
          {editing && unsaved > 0 && cr.status === 'open' && (
            <div className="st-cr-callout" data-tone="purple">
              <CircleDot size={16} color="var(--st-warning)" />
              <div>
                You have {unsaved} unsaved change{unsaved === 1 ? '' : 's'} here. They aren’t shown below yet; merging saves them first.
              </div>
            </div>
          )}

          <Changes cr={cr} cmp={cmp} live={live} pages={pages} readOnly={readOnly} editing={editing} onEdit={edit} />
          <Comments cr={cr} files={files} pages={pages} readOnly={readOnly} />
        </div>
      </div>
      <MergeDialog open={merging} onClose={() => setMerging(false)} cr={cr} />
      <ReadFirst open={asking} onClose={() => setAsking(false)} cr={cr} files={files} sha={headHere} base={cmp.base} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Title & description
// ---------------------------------------------------------------------------

function TitleField({ cr, readOnly }) {
  const [value, setValue] = useState(cr.title);
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setValue(cr.title);
  }, [cr.title]);
  if (readOnly) return <h1 className="st-cr-title-input">{cr.title}</h1>;
  const commit = async () => {
    const t = value.trim();
    if (!t) return setValue(cr.title);
    if (t === cr.title) return undefined;
    try {
      await updateChangeRequest(cr.id, { title: t });
    } catch (e) {
      toast(e.message, { tone: 'error' });
      setValue(cr.title);
    }
    return undefined;
  };
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setValue(cr.title);
          focused.current = false;
          e.target.blur?.();
        }
      }}
    >
      <AutoTextarea
        className="st-cr-title-input"
        value={value}
        onChange={setValue}
        onEnter={(e) => e.target.blur()}
        onFocus={() => (focused.current = true)}
        onBlur={() => {
          focused.current = false;
          commit();
        }}
        placeholder="Name this change request"
        aria-label="Change request title"
        spellCheck
      />
    </div>
  );
}

/**
 * What the change request changes, as the Studio wrote it on GitHub
 * (core/changeSummary.js): read-only, and written again after each save.
 */
function SummaryBlock({ summary }) {
  if (!summary) return null;
  const lines = summary.split('\n').filter((l) => l.trim() && !/^_.*_$/.test(l.trim()));
  const plain = (t) => t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return (
    <section className="st-cr-summary" aria-label="What changed">
      <h3>What changed <span>written by the Studio, for reviewers on GitHub</span></h3>
      {lines.map((l, i) =>
        l.startsWith('- ') ? (
          <p key={i} className="st-cr-summary-item">{plain(l.slice(2))}</p>
        ) : (
          <p key={i} className="st-cr-summary-area">{plain(l).replace(/ — https?:\/\/\S+$/, '')}</p>
        )
      )}
    </section>
  );
}

function DescriptionField({ cr, readOnly }) {
  const [value, setValue] = useState(cr.description || '');
  const [state, setState] = useState(null);
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setValue(cr.description || '');
  }, [cr.description]);
  useEffect(() => {
    if (state !== 'saved') return undefined;
    const t = setTimeout(() => setState(null), 2000);
    return () => clearTimeout(t);
  }, [state]);
  if (readOnly) {
    return cr.description?.trim() ? (
      <div className="st-cr-desc-wrap">
        <p className="st-cr-desc-input">{cr.description}</p>
      </div>
    ) : null;
  }
  const commit = async () => {
    if (value === (cr.description || '')) return;
    setState('saving');
    try {
      await updateChangeRequest(cr.id, { description: value });
      setState('saved');
    } catch (e) {
      setState(null);
      toast(e.message, { tone: 'error' });
    }
  };
  return (
    <div
      className="st-cr-desc-wrap"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) e.target.blur?.();
        if (e.key === 'Escape') {
          setValue(cr.description || '');
          focused.current = false;
          e.target.blur?.();
        }
      }}
    >
      <AutoTextarea
        className="st-cr-desc-input"
        value={value}
        onChange={setValue}
        onFocus={() => (focused.current = true)}
        onBlur={() => {
          focused.current = false;
          commit();
        }}
        placeholder="Add a description — what changes, and why. Reviewers read this first."
        aria-label="Change request description"
        spellCheck
      />
      {state && (
        <span className="st-cr-desc-state" role="status">
          {state === 'saving' ? 'Saving…' : (
            <>
              <Check size={11} style={{ verticalAlign: -1 }} /> Saved
            </>
          )}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Changes
// ---------------------------------------------------------------------------

const STATUS_WORD = {
  added: { label: 'New', tone: 'success' },
  modified: { label: 'Edited', tone: 'info' },
  removed: { label: 'Deleted', tone: 'danger' },
  renamed: { label: 'Moved', tone: 'purple' },
};

const titleFromText = (text) => {
  const m = text?.match(/^#\s+(.+?)\s*(?:<a [^>]*><\/a>)?\s*$/m);
  return m ? m[1].replace(/[*_`]/g, '') : null;
};

function describeFile(f, pages, text) {
  const page = pages[f.path] || (f.previousPath ? pages[f.previousPath] : null);
  const name = f.path.split('/').pop();
  if (f.path === STUDIO.summaryPath) return { title: 'Table of contents', icon: ListTree };
  if (isImagePath(f.path) || isBinaryPath(f.path)) return { title: name, icon: ImageIcon };
  if (isDocPath(f.path)) return { title: page?.title || titleFromText(text) || name.replace(/\.md$/, '').replace(/[-_]+/g, ' '), emoji: page?.icon, icon: FileText };
  if (SITE_FILES[f.path]) return { title: `${SITE_FILES[f.path].page.name} · ${SITE_FILES[f.path].label}`, icon: FileCode };
  if (ADDRESS_FILES.includes(f.path)) return { title: 'Old addresses', icon: FileCode };
  if (f.path.startsWith('website/')) return { title: `Site copy · ${name}`, icon: FileCode };
  return { title: name, icon: FileCode };
}

// Pages first, then the table of contents, site copy, and files last.
const fileRank = (f) => (f.path === STUDIO.summaryPath ? 1 : isDocPath(f.path) ? 0 : isImagePath(f.path) || isBinaryPath(f.path) ? 3 : 2);

function Changes({ cr, cmp, live, pages, readOnly, editing, onEdit }) {
  const [view, setView] = useState('inline');
  const files = useMemo(() => (cmp.status === 'ready' ? [...cmp.files].sort((a, b) => fileRank(a) - fileRank(b) || a.path.localeCompare(b.path)) : []), [cmp]);
  const [openSet, setOpenSet] = useState(null);
  const [stats, setStats] = useState({});
  // Small change requests open fully; bigger ones start folded.
  const open = openSet ?? new Set(files.length <= 4 ? files.map((f) => f.path) : files.slice(0, 1).map((f) => f.path));
  const toggle = (p) =>
    setOpenSet(() => {
      const s = new Set(open);
      if (s.has(p)) s.delete(p);
      else s.add(p);
      return s;
    });
  const allOpen = files.length > 0 && files.every((f) => open.has(f.path));
  const totals = files.reduce((a, f) => ({ added: a.added + (stats[f.path]?.added || 0), removed: a.removed + (stats[f.path]?.removed || 0) }), { added: 0, removed: 0 });

  let body;
  if (cmp.status === 'loading') {
    body = (
      <div className="st-card-panel-body" style={{ display: 'grid', gap: 10 }}>
        {[0, 1].map((i) => (
          <div key={i} className="st-row">
            <span className="st-skeleton" style={{ width: 26, height: 26 }} />
            <span style={{ flex: 1, display: 'grid', gap: 6 }}>
              <span className="st-skeleton" style={{ height: 12, width: `${55 - i * 15}%` }} />
              <span className="st-skeleton" style={{ height: 10, width: '35%' }} />
            </span>
          </div>
        ))}
      </div>
    );
  } else if (cmp.status === 'error') {
    body = (
      <div className="st-card-panel-body st-muted st-small">
        {readOnly ? 'The saved versions behind this change request are no longer available, so its changes can’t be shown.' : `Couldn’t compare with live: ${cmp.error}`}
      </div>
    );
  } else if (!files.length) {
    body =
      cr.status === 'merged' ? (
        <div className="st-card-panel-body st-muted st-small">Everything in this change request is now part of the live site, so there’s nothing left to compare.</div>
      ) : (
        <Empty
          icon={FileDiff}
          title="No changes yet"
          action={
            !readOnly && (
              <Button icon={PencilLine} onClick={onEdit}>
                {editing ? 'Continue editing' : 'Edit this change request'}
              </Button>
            )
          }
        >
          {readOnly ? 'This change request didn’t change anything compared with live.' : 'Edit pages while this change request is selected, then save — what you changed shows up here.'}
        </Empty>
      );
  } else {
    body = (
      <div>
        {files.map((f, i) => (
          <FileRow
            key={f.path}
            eager={i < EAGER_FILES}
            f={f}
            live={live}
            branch={cr.branch}
            view={view}
            open={open.has(f.path)}
            onToggle={() => toggle(f.path)}
            pages={pages}
            stamp={cmp.at}
            canEdit={!readOnly}
            onStats={(s) => setStats((cur) => (cur[f.path]?.added === s.added && cur[f.path]?.removed === s.removed ? cur : { ...cur, [f.path]: s }))}
          />
        ))}
      </div>
    );
  }

  return (
    <section className="st-card-panel" aria-labelledby="st-cr-changes" style={{ marginBottom: 20 }}>
      <div className="st-card-panel-head st-changes-head">
        <FileDiff size={15} />
        <h2 id="st-cr-changes">
          {cmp.status === 'ready' && files.length ? `${files.length} change${files.length === 1 ? '' : 's'}` : 'Changes'}
          <span className="st-muted" style={{ fontWeight: 400 }}>
            {' '}
            compared with live
          </span>
        </h2>
        <div className="st-changes-tools">
        {(totals.added > 0 || totals.removed > 0) && <DiffStat added={totals.added} removed={totals.removed} />}
        {cmp.refreshing && <Spinner />}
        {files.length > 0 && (
          <>
            <span className="st-spacer" />
            <Segmented
              label="Layout"
              value={view}
              onChange={setView}
              options={[
                { value: 'inline', label: 'Combined', title: 'Edited lines shown once, with the changed words marked' },
                { value: 'lines', label: 'Before & after', title: 'Old lines in red, new lines in green' },
              ]}
            />
            <IconButton
              icon={allOpen ? FoldVertical : UnfoldVertical}
              label={allOpen ? 'Collapse all' : 'Expand all'}
              onClick={() => setOpenSet(allOpen ? new Set() : new Set(files.map((f) => f.path)))}
            />
          </>
        )}
        </div>
      </div>
      {body}
    </section>
  );
}

// Text files whose both sides load straight away (for the line counts);
// the rest load when opened, so a huge change request stays quick.
const EAGER_FILES = 12;

function FileRow({ f, live, branch, view, open, onToggle, pages, stamp, canEdit, onStats, eager }) {
  const kind = isImagePath(f.path) ? 'image' : isBinaryPath(f.path) ? 'binary' : 'text';
  const [data, setData] = useState({ status: 'idle' });
  const loadedFor = useRef(null);
  const want = open || eager;
  useEffect(() => {
    if (kind !== 'text' || !want) return undefined;
    const key = `${live}|${branch}|${f.previousPath || ''}|${f.path}|${f.status}|${stamp}`;
    if (loadedFor.current === key) return undefined;
    let alive = true;
    const b = getBackend();
    setData((d) => (d.status === 'ready' ? d : { status: 'loading' }));
    Promise.all([
      f.status === 'added' ? null : b.readFile(live, f.previousPath || f.path).catch(() => null),
      f.status === 'removed' ? null : b.readFile(branch, f.path),
    ])
      .then(([x, y]) => {
        if (!alive) return;
        loadedFor.current = key;
        setData({ status: 'ready', before: x?.content ?? null, after: y?.content ?? null });
      })
      .catch((e) => alive && setData({ status: 'error', error: e.message }));
    return () => {
      alive = false;
    };
  }, [kind, want, live, branch, f.path, f.previousPath, f.status, stamp]);
  const model = useDiffModel(data.status === 'ready' ? data.before : null, data.status === 'ready' ? data.after : null);
  useEffect(() => {
    if (data.status === 'ready') onStats({ added: model.added, removed: model.removed });
  }, [model, data.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const d = describeFile(f, pages, data.after ?? data.before);
  const Icon = d.icon;
  const word = STATUS_WORD[f.status] || STATUS_WORD.modified;
  const rel = isDocPath(f.path) && f.path !== STUDIO.summaryPath && f.status !== 'removed' ? docRel(f.path) : null;
  const bodyId = `st-file-${f.path.replace(/[^a-z0-9]+/gi, '-')}`;
  const b = getBackend();

  return (
    <div className="st-file" data-open={open || undefined}>
      <button type="button" className="st-file-head" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
        <ChevronRight size={15} className="st-file-chevron" />
        <span className="st-file-icon" aria-hidden="true">
          {d.emoji || <Icon size={14} />}
        </span>
        <span className="st-file-name">
          <span className="st-file-title" style={{ display: 'block' }}>
            {d.title}
          </span>
          <span className="st-file-path" style={{ display: 'block' }} title={f.path}>
            <bdi>{f.path}</bdi>
          </span>
        </span>
        {kind === 'text' && data.status === 'ready' && <DiffStat added={model.added} removed={model.removed} />}
        <Badge tone={word.tone}>{word.label}</Badge>
      </button>
      {open && (
        <div className="st-file-body" id={bodyId}>
          {f.status === 'renamed' && f.previousPath && (
            <p className="st-small st-muted st-row" style={{ margin: '0 0 10px' }}>
              <ArrowRightLeft size={13} /> Moved from <span className="st-mono">{f.previousPath}</span>
            </p>
          )}
          {kind === 'image' && (
            <ImageDiff before={f.status === 'added' ? null : b.rawUrl(live, f.previousPath || f.path)} after={f.status === 'removed' ? null : b.rawUrl(branch, f.path)} />
          )}
          {kind === 'binary' && <div className="st-rdiff-empty">This kind of file can’t be previewed here — it was {word.label.toLowerCase()}.</div>}
          {kind === 'text' &&
            (data.status === 'ready' ? (
              <Diff
                model={model}
                view={view}
                prose={isProsePath(f.path)}
                emptyLabel={f.status === 'renamed' ? 'Moved without changing its text.' : 'No differences in the text.'}
              />
            ) : data.status === 'error' ? (
              <div className="st-rdiff-empty">Couldn’t load this file: {data.error}</div>
            ) : (
              <div className="st-row st-muted st-small" style={{ padding: 8 }}>
                <Spinner /> Loading…
              </div>
            ))}
          {canEdit && rel && (
            <div className="st-file-actions">
              <Button
                size="sm"
                variant="ghost"
                icon={PencilLine}
                onClick={async () => {
                  try {
                    if (getBranch() !== branch) await switchBranch(branch);
                    go('docs', rel);
                  } catch (e) {
                    toast(e.message, { tone: 'error' });
                  }
                }}
              >
                Edit this page
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// The branch being edited, read at click time (not subscribed).
const getBranch = () => ws.get().branch;

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

function Comments({ cr, files, pages, readOnly }) {
  const threads = useWs((s) => s.threads);
  const [show, setShow] = useState('open');
  const changed = useMemo(() => new Set(files.map((f) => f.path)), [files]);
  const related = threads.filter((t) => sameId(t.cr, cr.id) || changed.has(t.path));
  const openN = related.filter((t) => !t.resolved).length;
  const list = related.filter((t) => (show === 'open' ? !t.resolved : t.resolved)).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return (
    <section className="st-card-panel" aria-labelledby="st-cr-comments">
      <div className="st-card-panel-head">
        <MessageSquare size={15} />
        <h2 id="st-cr-comments">Comments</h2>
        <Segmented
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: 'open', label: `Open (${openN})` },
            { value: 'resolved', label: `Resolved (${related.length - openN})` },
          ]}
        />
      </div>
      {list.length ? (
        list.map((t) => <ThreadItem key={t.id} t={t} pages={pages} readOnly={readOnly} />)
      ) : (
        <div className="st-card-panel-body st-muted st-small">
          {show === 'open'
            ? related.length
              ? 'No open comments — everything has been resolved.'
              : 'No comments yet. To ask about a passage, open the page, select the text and choose “Comment”.'
            : 'Nothing resolved yet.'}
        </div>
      )}
    </section>
  );
}

function ThreadItem({ t, pages, readOnly }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const page = pages[t.path];
  const rel = isDocPath(t.path) ? docRel(t.path) : null;
  const where = page?.title || t.path.split('/').pop();
  const send = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setBusy(true);
    try {
      await replyThread(t.id, reply.trim());
      setReply('');
    } catch (err) {
      toast(err.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="st-cr-thread" data-resolved={t.resolved || undefined}>
      <div className="st-cr-thread-where">
        {page?.icon ? <span aria-hidden="true">{page.icon}</span> : <FileText size={13} />}
        <span>on</span>
        {rel ? <a href={href('docs', rel)}>{where}</a> : <span>{where}</span>}
        {t.resolved && (
          <Badge tone="success">
            <Check size={11} /> Resolved
          </Badge>
        )}
        <span className="st-spacer" />
        {!readOnly && (
          <IconButton
            icon={t.resolved ? RotateCcw : Check}
            size="sm"
            label={t.resolved ? 'Reopen comment' : 'Resolve comment'}
            onClick={() => resolveThread(t.id, !t.resolved).catch((err) => toast(err.message, { tone: 'error' }))}
          />
        )}
      </div>
      {t.quote && <div className="st-cr-quote">{t.quote}</div>}
      {t.comments.map((c) => (
        <div key={c.id} className="st-cr-comment">
          <Avatar user={c.author} size={24} />
          <div className="st-cr-comment-body">
            <div className="st-small">
              <strong>{authorName(c.author)}</strong>{' '}
              <span className="st-muted" title={fullDate(c.createdAt)}>
                {timeAgo(c.createdAt)}
              </span>
            </div>
            <div>{c.body}</div>
          </div>
        </div>
      ))}
      {!readOnly && !t.resolved && (
        <form className="st-cr-reply" onSubmit={send}>
          <input className="st-input" value={reply} placeholder="Reply…" aria-label="Reply" onChange={(e) => setReply(e.target.value)} disabled={busy} />
          <Button size="sm" type="submit" icon={Send} loading={busy} disabled={!reply.trim()}>
            Reply
          </Button>
        </form>
      )}
    </div>
  );
}
