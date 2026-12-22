/**
 * KeepsPages.jsx — the Studio for someone who keeps certain pages and nothing
 * else (core/grants.js): their sidebar, their overview, and what they see
 * where a page isn't theirs.
 */
import React from 'react';
import { ExternalLink, FileText, GitPullRequest, Home, Lock, Settings as SettingsIcon } from 'lucide-react';
import { STUDIO, docAbs } from '../config.js';
import { useWs } from '../state/workspace.js';
import { useMyPages } from '../state/mine.js';
import { liveUrlFor, usePagesIndex } from '../state/pages.js';
import { href } from '../lib/router.js';
import { callName, greeting } from '../lib/profile.js';
import { Badge, Empty, Spinner, timeAgo } from './ui.jsx';
import TopBar, { ChangeRequestStrip } from './TopBar.jsx';
import { WaitingCard } from './Waiting.jsx';
import '../styles/keeps.css';

/** The sidebar's list. `NavLink` is the sidebar's own row. */
export function MyNav({ route, NavLink }) {
  const mine = useMyPages();
  const drafts = useWs((s) => s.drafts);
  const open = useWs((s) => s.crs.filter((c) => c.status === 'open').length + Object.keys(s.pending).length);
  return (
    <>
      <NavLink icon={Home} to={href('home')} active={route.view === 'home'}>
        Overview
      </NavLink>
      <div data-tour="tree">
        <div className="st-nav-section">
          <span>Your pages</span>
        </div>
        {mine?.map((p) => (
          <NavLink key={p.rel} icon={FileText} to={href('docs', p.rel)} active={route.view === 'docs' && route.rest === p.rel} depth={p.depth} dirty={!!drafts[docAbs(p.rel)]}>
            {p.title}
          </NavLink>
        ))}
      </div>
      <div className="st-nav-section">
        <span>Workspace</span>
      </div>
      <NavLink icon={GitPullRequest} to={href('changes')} active={route.view === 'changes'} badge={open || null}>
        Change requests
      </NavLink>
      <NavLink icon={SettingsIcon} to={href('settings')} active={route.view === 'settings'}>
        Settings
      </NavLink>
    </>
  );
}

export function MyOverview() {
  const user = useWs((s) => s.user);
  const drafts = useWs((s) => s.drafts);
  const crs = useWs((s) => s.crs);
  const pages = usePagesIndex((s) => s.pages);
  const mine = useMyPages();
  const name = callName(user?.name || '');
  const open = crs.filter((c) => c.status === 'open');
  return (
    <>
      <TopBar title="Overview" />
      <ChangeRequestStrip />
      <div className="st-scroll st-void">
        <div className="st-panel-page">
          <div className="st-panel-head">
            <div style={{ flex: 1 }}>
              <h1>
                {greeting()}
                {name ? `, ${name}` : ''}
              </h1>
              <p>These pages of {STUDIO.siteHost} are yours to keep up to date. An admin of the site puts your changes live.</p>
            </div>
          </div>
          <WaitingCard />
          <section className="st-card-panel" aria-label="Your pages">
            {!mine ? (
              <div className="st-card-panel-body">
                <Spinner />
              </div>
            ) : mine.length ? (
              <ul className="st-mine">
                {mine.map((p) => (
                  <li key={p.rel} style={{ '--depth': p.depth }}>
                    <a href={href('docs', p.rel)}>
                      <strong>{p.title}</strong>
                      {pages[docAbs(p.rel)]?.description && <span>{pages[docAbs(p.rel)].description}</span>}
                    </a>
                    {drafts[docAbs(p.rel)] && <Badge tone="warning">not saved yet</Badge>}
                    <a className="st-mine-live" href={liveUrlFor(p.rel)} target="_blank" rel="noopener noreferrer" aria-label={`See ${p.title} on the site`}>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="st-card-panel-body st-muted">The page you were given isn’t on the site any more. Ask the person who invited you.</p>
            )}
          </section>
          {open.length > 0 && (
            <section className="st-card-panel" style={{ marginTop: 16 }}>
              <div className="st-card-panel-head">
                <GitPullRequest size={15} aria-hidden="true" />
                <h2>Your change requests</h2>
              </div>
              <ul className="st-mine">
                {open.map((c) => (
                  <li key={c.id}>
                    <a href={href('changes', c.id)}>
                      <strong>{c.title}</strong>
                      <span>{c.asked ? 'An admin has been asked to publish it' : `Changed ${timeAgo(c.updatedAt)}`}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

/** Where they arrive at something that isn't theirs. `rel`: a page of the toolbox. */
export function NotYours({ rel }) {
  return (
    <>
      <TopBar title={rel ? 'Not one of your pages' : 'Not here'} />
      <div className="st-scroll">
        <Empty
          icon={Lock}
          title={rel ? 'Someone else keeps this page' : 'This part is for those who keep the whole site'}
          action={
            rel ? (
              <a className="st-btn" href={liveUrlFor(rel)} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} aria-hidden="true" /> Read it on the site
              </a>
            ) : (
              <a className="st-btn" href={href('home')}>
                Go to your pages
              </a>
            )
          }
        >
          {rel ? 'If something in it is wrong, ask an admin of the site.' : 'Your own pages are in the list on the left.'}
        </Empty>
      </div>
    </>
  );
}
