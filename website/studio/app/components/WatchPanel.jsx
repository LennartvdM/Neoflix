/**
 * WatchPanel.jsx — the watch, at the top of Site health: what deserves
 * attention, most urgent first, each with where to fix it and (on request)
 * the reasoning that put it there. The rules are lib/watch.js; keeping it
 * current is state/watch.js.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertOctagon, Clock, Lightbulb, Sparkles, Radar, RefreshCw, ChevronRight, ArrowRight, Check, X, BellOff, Bell } from 'lucide-react';
import { useWatch, refreshWatch, markSeen, snooze, isSnoozed } from '../state/watch.js';
import { href } from '../lib/router.js';
import { STUDIO } from '../config.js';
import { IconButton, Spinner, timeAgo } from './ui.jsx';
import '../styles/watch.css';

const LEVEL = {
  now: { label: 'Now', tone: 'danger', icon: AlertOctagon },
  soon: { label: 'Soon', tone: 'warning', icon: Clock },
  later: { label: 'Later', tone: 'info', icon: Lightbulb },
  good: { label: 'Good news', tone: 'success', icon: Sparkles },
};
const SHOWN = 6;
const ITEMS = 3;

export function targetHref(t) {
  if (!t) return null;
  switch (t.kind) {
    case 'page':
      return { href: href('docs', t.rel), label: 'Open page' };
    case 'site':
      return { href: href('site', t.which), label: t.which === 'seo' ? 'Open Search & sharing' : t.which === 'publications' ? 'Open Publications' : 'Open' };
    case 'media':
      return { href: t.file ? `${href('media')}?file=${encodeURIComponent(t.file)}` : href('media'), label: 'Open Files & media' };
    case 'changes':
      return { href: href('changes', t.id || ''), label: t.id ? 'Open change request' : 'Open change requests' };
    case 'visitors':
      return { href: href('visitors'), label: 'Open Visitors' };
    case 'live':
      return { href: STUDIO.siteUrl, label: 'Open the site', external: true };
    default:
      return null;
  }
}

export default function WatchPanel() {
  const { status, findings, at, error, traffic, memo } = useWatch((s) => s);
  const [more, setMore] = useState(false);
  const [showSnoozed, setShowSnoozed] = useState(false);
  // What was new when she opened the page stays marked "New" while she is here.
  const openedWith = useRef(null);
  if (!openedWith.current && status === 'ready') openedWith.current = { seen: memo.seen, last: memo.last };

  useEffect(() => {
    if (status === 'idle') refreshWatch();
  }, [status]);
  useEffect(() => {
    if (status !== 'ready') return undefined;
    const t = setTimeout(markSeen, 2500);
    return () => clearTimeout(t);
  }, [status, findings]);

  const active = findings.filter((f) => !isSnoozed(f, memo));
  const asleep = findings.filter((f) => isSnoozed(f, memo));
  const list = showSnoozed ? asleep : active;
  const visible = more ? list : list.slice(0, SHOWN);
  const fixed = useMemo(() => {
    const last = openedWith.current?.last;
    if (!last) return [];
    const now = new Set(findings.map((f) => f.id));
    return Object.entries(last).filter(([id]) => !now.has(id)).map(([, title]) => title);
  }, [findings, status]);
  const isNewHere = (f) => openedWith.current && openedWith.current.seen[f.id] !== f.sig && f.level !== 'good';
  const busy = status === 'running' || status === 'refreshing';

  return (
    <section className="st-card-panel st-watch" aria-label="Watch">
      <div className="st-watch-head">
        <Radar size={18} aria-hidden="true" />
        <div className="st-watch-head-text">
          <h2>Watch</h2>
          <p>What needs you, most urgent first: weighed by what readers and search engines see.</p>
        </div>
        {at && <span className="st-small st-muted st-hide-narrow">{busy ? 'Looking…' : `Looked ${timeAgo(at)}`}</span>}
        <IconButton icon={RefreshCw} label="Look again" onClick={() => refreshWatch({ force: true })} disabled={busy} />
      </div>

      {status === 'error' && !findings.length && <p className="st-watch-empty st-muted">The watch couldn’t run: {error}</p>}
      {(status === 'idle' || status === 'running') && !findings.length && (
        <p className="st-watch-empty st-muted" aria-busy="true">
          <Spinner /> Looking over the site…
        </p>
      )}
      {status === 'ready' && !active.length && !showSnoozed && (
        <p className="st-watch-empty">
          <Check size={16} aria-hidden="true" className="st-watch-ok" /> Nothing needs you right now.
        </p>
      )}

      {visible.length > 0 && (
        <ol className="st-watch-list" data-stale={status === 'refreshing' || undefined}>
          {visible.map((f) => (
            <Finding key={f.id} f={f} fresh={isNewHere(f)} snoozed={showSnoozed} />
          ))}
        </ol>
      )}

      <div className="st-watch-foot">
        {list.length > SHOWN && (
          <button type="button" className="st-watch-link" onClick={() => setMore((v) => !v)}>
            {more ? 'Show fewer' : `Show ${list.length - SHOWN} more`}
          </button>
        )}
        {(asleep.length > 0 || showSnoozed) && (
          <button type="button" className="st-watch-link" onClick={() => setShowSnoozed((v) => !v)}>
            {showSnoozed ? 'Back to the watch' : `${asleep.length} set aside`}
          </button>
        )}
        {traffic === 'no' && <span className="st-small st-muted">Without visitor numbers here, pages aren’t ranked by readers.</span>}
      </div>

      {fixed.length > 0 && !showSnoozed && (
        <p className="st-watch-fixed">
          <Check size={15} aria-hidden="true" />
          <span>
            <strong>Fixed since you last looked:</strong> {fixed.slice(0, 4).join(' · ')}
            {fixed.length > 4 ? ` · and ${fixed.length - 4} more` : ''}
          </span>
        </p>
      )}
    </section>
  );
}

function Finding({ f, fresh, snoozed }) {
  const [why, setWhy] = useState(false);
  const [all, setAll] = useState(false);
  const L = LEVEL[f.level];
  const go = targetHref(f.target);
  const items = f.items || [];
  const shown = all ? items : items.slice(0, ITEMS);
  return (
    <li className="st-watch-item" data-level={f.level}>
      <span className="st-watch-level" data-tone={L.tone}>
        <L.icon size={13} aria-hidden="true" />
        {L.label}
      </span>
      <div className="st-watch-body">
        <div className="st-watch-title">
          <strong>{f.title}</strong>
          {fresh && <span className="st-watch-new">New</span>}
        </div>
        {f.detail && <p className="st-watch-detail">{f.detail}</p>}
        {items.length > 0 && (
          <ul className="st-watch-items">
            {shown.map((it, i) => {
              const t = targetHref(it.target);
              return (
                <li key={`${it.label}-${i}`}>
                  {t && !t.external ? <a href={t.href}>{it.label}</a> : <span>{it.label}</span>}
                  {it.note && <span className="st-watch-note"> · {it.note}</span>}
                </li>
              );
            })}
            {items.length > ITEMS && (
              <li>
                <button type="button" className="st-watch-link" onClick={() => setAll((v) => !v)}>
                  {all ? 'Fewer' : `and ${items.length - ITEMS} more`}
                </button>
              </li>
            )}
          </ul>
        )}
        {why && (
          <ul className="st-watch-why" aria-label="Why this is here">
            {f.path.map((s, i) => (
              <li key={i} data-yes={s.yes || undefined}>
                {s.yes ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
                <span className="st-sr-only">{s.yes ? 'Yes: ' : 'No: '}</span>
                {s.q}
              </li>
            ))}
          </ul>
        )}
        <div className="st-watch-actions">
          {go &&
            (go.external ? (
              <a className="st-watch-go" href={go.href} target="_blank" rel="noreferrer">
                {go.label} <ArrowRight size={13} aria-hidden="true" />
              </a>
            ) : (
              <a className="st-watch-go" href={go.href}>
                {go.label} <ArrowRight size={13} aria-hidden="true" />
              </a>
            ))}
          <button type="button" className="st-watch-link" aria-expanded={why} onClick={() => setWhy((v) => !v)}>
            <ChevronRight size={13} aria-hidden="true" className="st-watch-chev" data-open={why || undefined} />
            Why
          </button>
          <button type="button" className="st-watch-link st-watch-snooze" onClick={() => snooze(f, !snoozed)} title={snoozed ? undefined : 'Hide this for a month. It comes back sooner if it changes.'}>
            {snoozed ? <Bell size={13} aria-hidden="true" /> : <BellOff size={13} aria-hidden="true" />}
            {snoozed ? 'Bring back' : 'Set aside'}
          </button>
        </div>
      </div>
    </li>
  );
}
