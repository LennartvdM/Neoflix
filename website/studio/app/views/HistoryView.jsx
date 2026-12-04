/**
 * HistoryView.jsx — every saved version of one file, full page
 * (#/history/<repo path>). Versions on the left, grouped by day; the
 * selected one on the right, compared with the version before it (or with
 * the page as it is now), with "Restore this version".
 *
 * The data and the pieces are shared with the compact HistoryPanel.
 */
import React, { useEffect, useState } from 'react';
import { History, ArrowLeft, FileQuestion, PencilLine } from 'lucide-react';
import { useWs, currentCR } from '../state/workspace.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { href } from '../lib/router.js';
import { isDocPath, docRel, STUDIO } from '../config.js';
import TopBar, { ChangeRequestStrip, useDocCrumbs } from '../components/TopBar.jsx';
import { Button, Empty, useTick } from '../components/ui.jsx';
import {
  HISTORY_LIMIT, useFileHistory, useHistoryItems, useVersion, useVersionModel, versionLabel, friendlyMessage,
  VersionList, VersionMeta, VersionToggles, VersionBody, RestoreButton, HistorySkeleton,
} from '../components/HistoryPanel.jsx';
import '../styles/review.css';

const fileTitle = (path) => {
  if (path === STUDIO.summaryPath) return 'Table of contents';
  const name = path.split('/').pop() || path;
  return isDocPath(path) ? name.replace(/\.md$/i, '').replace(/[-_]+/g, ' ') : name;
};

export default function HistoryView({ path }) {
  useTick(30000);
  const doc = !!path && isDocPath(path);
  const rel = doc ? docRel(path) : null;
  const { crumbs } = useDocCrumbs(rel);
  // Select the whole map: store.js caches a selector's result per state, so a
  // selector closing over `path` would go stale when only the route changes.
  const pages = usePagesIndex((s) => s.pages);
  const page = path ? pages[path] : null;
  useEffect(() => {
    if (doc) ensurePagesIndex().catch(() => {});
  }, [doc]);
  const title = page?.title || (path ? fileTitle(path) : 'History');

  if (!path) {
    return (
      <>
        <TopBar title="History" />
        <div className="st-scroll">
          <Empty icon={History} title="Pick a page first">
            Open any page and choose <strong>Page history</strong> in the top bar to see its saved versions.
          </Empty>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title="History" crumbs={[...crumbs, doc ? { label: title, href: href('docs', rel) } : { label: title }]} />
      <ChangeRequestStrip />
      <FileHistory key={path} path={path} title={title} icon={page?.icon} rel={rel} />
    </>
  );
}

function FileHistory({ path, title, icon, rel }) {
  const hist = useFileHistory(path);
  const items = useHistoryItems(path, hist.versions);
  const branch = useWs((s) => s.branch);
  const live = useWs((s) => s.live);
  const cr = useWs(currentCR);
  const [index, setIndex] = useState(0);
  const [narrowView, setNarrowView] = useState('list');
  const [mode, setMode] = useState('changes');
  const [view, setView] = useState('inline');

  // Keep the selection in range as the list changes (a save adds a version,
  // a discard removes "Unsaved changes").
  const hasDraft = !!items[0]?.draft;
  const [hadDraft, setHadDraft] = useState(hasDraft);
  useEffect(() => {
    if (hasDraft === hadDraft) return;
    setHadDraft(hasDraft);
    setIndex((i) => Math.max(0, i + (hasDraft ? 1 : -1)));
  }, [hasDraft, hadDraft]);
  const safeIndex = Math.min(index, Math.max(0, items.length - 1));

  const v = useVersion(path, items, safeIndex);
  const model = useVersionModel(v, mode);
  const saved = hist.versions.length;

  const select = (i) => {
    setIndex(i);
    setNarrowView('detail');
    document.querySelector('.st-hist-detail')?.scrollTo({ top: 0 });
  };

  return (
    <div className="st-hist" data-view={narrowView}>
      <div className="st-hist-list">
        <div className="st-hist-list-head">
          <h1>
            {icon ? <span aria-hidden="true">{icon}</span> : <History size={18} color="var(--st-muted)" />}
            <span className="st-truncate">{title}</span>
          </h1>
          {!rel && (
            <div className="st-hist-path" title={path}>
              {path}
            </div>
          )}
          <p>
            {hist.status === 'ready'
              ? `${saved >= HISTORY_LIMIT ? `Latest ${HISTORY_LIMIT}` : saved} saved version${saved === 1 ? '' : 's'} on ${versionLabel(branch, live, cr)}`
              : `Saved versions on ${versionLabel(branch, live, cr)}`}
          </p>
          {rel && (
            <a href={href('docs', rel)} className="st-btn" data-size="sm" style={{ marginTop: 10, textDecoration: 'none' }}>
              <PencilLine size={14} /> Open the page
            </a>
          )}
        </div>
        {hist.status === 'loading' && <HistorySkeleton rows={7} />}
        {hist.status === 'error' && <p className="st-small st-muted" style={{ padding: '12px 8px' }}>Couldn’t load the history: {hist.error}</p>}
        {items.length > 0 && <VersionList items={items} index={safeIndex} onSelect={select} />}
        {hist.status === 'ready' && saved >= HISTORY_LIMIT && <div className="st-hist-more">Older versions aren’t listed here.</div>}
      </div>

      <div className="st-hist-detail">
        <div className="st-hist-detail-inner">
          <div className="st-hist-back">
            <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => setNarrowView('list')}>
              All versions
            </Button>
          </div>
          {hist.status === 'ready' && !items.length ? (
            <Empty icon={FileQuestion} title="No saved versions yet">
              This file hasn’t been saved on {versionLabel(branch, live, cr)} yet. Every save adds a version here, so you can always go back.
            </Empty>
          ) : hist.status === 'loading' || !v.item ? (
            <div className="st-hist-skeleton" style={{ padding: 0 }}>
              <span className="st-skeleton" style={{ height: 26, width: '55%' }} />
              <span className="st-skeleton" style={{ height: 14, width: '35%' }} />
              <span className="st-skeleton" style={{ height: 260, marginTop: 12 }} />
            </div>
          ) : (
            <>
              <div className="st-hist-detail-head">
                <div className="st-hist-detail-title">
                  <h2>{v.item.draft ? 'Unsaved changes' : friendlyMessage(v.item.message)}</h2>
                </div>
                <RestoreButton path={path} v={v} />
              </div>
              <VersionMeta v={v} />
              <VersionToggles v={v} mode={mode} setMode={setMode} view={view} setView={setView} model={model} />
              <VersionBody path={path} v={v} mode={mode} view={view} model={model} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
