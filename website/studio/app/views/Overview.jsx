/**
 * Overview.jsx — the Studio's landing page: what's in progress, what
 * needs attention, and the quickest ways in.
 */
import React, { useEffect, useMemo } from 'react';
import { GitPullRequest, FileText, Plus, Search, MessageSquare, Clock, Image as ImageIcon, HeartPulse, Home, ArrowRight, Sparkles } from 'lucide-react';
import { useWs, currentCR } from '../state/workspace.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { openPalette } from '../state/ui.js';
import { href, go } from '../lib/router.js';
import { STUDIO } from '../config.js';
import { SITE_PAGES } from '../../../site.pages.js';
import TopBar, { ChangeRequestStrip } from '../components/TopBar.jsx';
import { Badge, Button, Avatar, timeAgo, useTick, modKey, Kbd } from '../components/ui.jsx';
import FirstSteps from '../components/FirstSteps.jsx';
import { WaitingCard } from '../components/Waiting.jsx';
import { NewsCard } from '../components/News.jsx';
import { GoneLiveCard } from '../components/GoneLive.jsx';
import { describePath } from '../lib/describePath.js';
import { callName, greeting as greet } from '../lib/profile.js';

export default function Overview() {
  useTick(30000);
  const user = useWs((s) => s.user);
  const crs = useWs((s) => s.crs);
  const pending = useWs((s) => s.pending);
  const drafts = useWs((s) => s.drafts);
  const threads = useWs((s) => s.threads);
  const kind = useWs((s) => s.kind);
  const pages = usePagesIndex((s) => s.pages);
  const status = usePagesIndex((s) => s.status);
  useEffect(() => {
    ensurePagesIndex().catch(() => {});
  }, []);

  const open = crs.filter((c) => c.status === 'open');
  const openThreads = threads.filter((t) => !t.resolved);
  const stats = useMemo(() => {
    const list = Object.values(pages);
    return {
      pages: list.length,
      words: list.reduce((a, p) => a + p.words, 0),
      noDesc: list.filter((p) => !p.description).length,
    };
  }, [pages]);
  const greeting = greet();
  const firstName = callName(user?.name || user?.login || '');

  return (
    <>
      <TopBar title="Overview" />
      <ChangeRequestStrip />
      <div className="st-scroll st-void">
        <div className="st-panel-page">
          <div className="st-panel-head">
            <div style={{ flex: 1 }}>
              <h1>
                {greeting}
                {firstName ? `, ${firstName}` : ''}
              </h1>
              <p>
                {STUDIO.spaceName} and the rest of {STUDIO.siteHost}, in one place.
              </p>
            </div>
            <Button icon={Search} onClick={() => openPalette('search')}>
              Search <Kbd>{modKey}</Kbd>
              <Kbd>K</Kbd>
            </Button>
          </div>

          <FirstSteps />
          <GoneLiveCard />
          <WaitingCard />
          <NewsCard />

          <div className="st-grid-3" style={{ marginBottom: 20 }}>
            <Stat icon={FileText} label="Toolbox pages" value={status === 'ready' ? stats.pages : '…'} sub={status === 'ready' ? `${stats.words.toLocaleString()} words` : 'reading…'} />
            <Stat icon={GitPullRequest} label="Open change requests" value={open.length + Object.keys(pending).length} sub={open.length ? `latest ${timeAgo(open[0].updatedAt)}` : 'nothing waiting'} to={href('changes')} />
            <Stat icon={MessageSquare} label="Open comments" value={openThreads.length} sub={openThreads.length ? 'on pages you can open from the tree' : 'all clear'} />
          </div>

          <div className="st-grid-2">
            <div className="st-card-panel">
              <div className="st-card-panel-head">
                <GitPullRequest size={15} />
                <h2>Change requests</h2>
                <a href={href('changes')} className="st-small" style={{ color: 'var(--st-accent)' }}>
                  All
                </a>
              </div>
              {open.length || Object.keys(pending).length ? (
                <ul className="st-list">
                  {Object.values(pending).map((p) => (
                    <li key={p.branch} data-clickable onClick={() => go('changes')}>
                      <Badge tone="purple">draft</Badge>
                      <span className="st-truncate" style={{ flex: 1 }}>
                        {p.title}
                      </span>
                    </li>
                  ))}
                  {open.slice(0, 6).map((c) => (
                    <li key={c.id} data-clickable onClick={() => go('changes', c.id)}>
                      <Avatar user={c.author} size={22} />
                      <span className="st-truncate" style={{ flex: 1 }}>
                        {c.title}
                      </span>
                      <span className="st-small st-muted">{timeAgo(c.updatedAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="st-card-panel-body st-muted st-small">
                  No change requests. Edit any page — your first save starts one, and nothing goes live until you merge it.
                </div>
              )}
            </div>

            <div className="st-card-panel">
              <div className="st-card-panel-head">
                <Clock size={15} />
                <h2>Unsaved on this version</h2>
              </div>
              {Object.keys(drafts).length ? (
                <ul className="st-list">
                  {Object.values(drafts)
                    .sort((a, b) => b.updatedAt - a.updatedAt)
                    .slice(0, 8)
                    .map((d) => {
                      const info = describePath(d.path, pages);
                      const p = pages[d.path];
                      return (
                        <li key={d.path} data-clickable={!!info.href || undefined} onClick={() => info.href && (window.location.hash = info.href)}>
                          <span style={{ width: 18, textAlign: 'center' }}>{p?.icon || (d.base64 ? <ImageIcon size={14} /> : <FileText size={14} />)}</span>
                          <span className="st-truncate" style={{ flex: 1 }}>
                            {d.path === STUDIO.summaryPath ? 'Table of contents' : info.label}
                            {info.kind === 'site' && info.sub !== info.label && <span className="st-muted"> · {info.sub}</span>}
                          </span>
                          <Badge tone={d.delete ? 'danger' : 'warning'}>{d.delete ? 'deleted' : 'edited'}</Badge>
                        </li>
                      );
                    })}
                </ul>
              ) : (
                <div className="st-card-panel-body st-muted st-small">Everything is saved.</div>
              )}
            </div>
          </div>

          <div className="st-card-panel" style={{ marginTop: 16 }}>
            <div className="st-card-panel-head">
              <Sparkles size={15} />
              <h2>Jump in</h2>
            </div>
            <div className="st-card-panel-body st-grid-3">
              <Quick icon={Home} title="Edit the homepage" desc={SITE_PAGES[0].sub} to={href('site', 'home')} />
              <Quick icon={ImageIcon} title="Files & media" desc="Upload, find where a file is used" to={href('media')} />
              <Quick icon={HeartPulse} title="Site health" desc={status === 'ready' && stats.noDesc ? `${stats.noDesc} page${stats.noDesc === 1 ? '' : 's'} without a description` : 'Broken links, missing images, SEO'} to={href('health')} />
            </div>
          </div>

          <p className="st-small st-muted" style={{ marginTop: 24 }}>
            {kind === 'local'
              ? 'You are editing the files on this computer. Saves are git commits on your current branch.'
              : user?.via === 'google'
                ? 'Your work saves itself as you go, and nothing reaches the site until you merge a change request.'
                : 'Signed in with GitHub. Saves are commits; change requests are pull requests with a Netlify preview.'}{' '}
            Press <Kbd>{modKey}</Kbd>
            <Kbd>/</Kbd> for keyboard shortcuts.
          </p>
        </div>
      </div>
    </>
  );
}

function Stat({ icon: Icon, label, value, sub, to }) {
  const body = (
    <>
      <div className="st-row st-muted st-small">
        <Icon size={14} /> {label}
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', margin: '6px 0 2px' }}>{value}</div>
      <div className="st-small st-muted">{sub}</div>
    </>
  );
  return to ? (
    <a href={to} className="st-card-panel" style={{ padding: 16, color: 'inherit', textDecoration: 'none' }}>
      {body}
    </a>
  ) : (
    <div className="st-card-panel" style={{ padding: 16 }}>
      {body}
    </div>
  );
}

function Quick({ icon: Icon, title, desc, to }) {
  return (
    <a href={to} className="st-row st-quick" style={{ alignItems: 'flex-start', gap: 12, color: 'inherit', textDecoration: 'none', padding: 8, borderRadius: 10 }}>
      <span className="st-card-block-icon">
        <Icon size={18} />
      </span>
      <span style={{ flex: 1 }}>
        <strong>{title}</strong>
        <span className="st-small st-muted" style={{ display: 'block' }}>
          {desc}
        </span>
      </span>
      <ArrowRight size={15} color="var(--st-faint)" style={{ marginTop: 4 }} />
    </a>
  );
}
