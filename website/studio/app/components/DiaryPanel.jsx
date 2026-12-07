/**
 * DiaryPanel.jsx — Site health's diary: every problem the watch has found
 * on the live site, when it was spotted, how it went, and when it was put
 * right. Under the watch, which says what needs doing now; this says what
 * has been done. The record is core/diary.js; reading and writing it is
 * state/diary.js.
 *
 * Three ways in: what is still open (oldest first: what has waited
 * longest), what has been fixed (most recent first), and day by day.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { NotebookPen, AlertOctagon, Clock, Lightbulb, CircleCheck, TrendingDown, TrendingUp, Undo2, CircleDot, ChevronRight, RefreshCw } from 'lucide-react';
import { useDiary, loadDiary, looksAtLive } from '../state/diary.js';
import { useWs } from '../state/workspace.js';
import { LEVEL_MEANS } from '../lib/watchPrompt.js';
import { daysBetween } from '../../core/diary.js';
import { dayOf } from '../../server/visits.js';
import { IconButton, Segmented, Spinner } from './ui.jsx';
import '../styles/diary.css';

const LEVEL = {
  now: { ...LEVEL_MEANS.now, tone: 'danger', icon: AlertOctagon },
  soon: { ...LEVEL_MEANS.soon, tone: 'warning', icon: Clock },
  later: { ...LEVEL_MEANS.later, tone: 'info', icon: Lightbulb },
};

const EVENT = {
  spotted: { word: 'Spotted', icon: CircleDot, tone: 'warning' },
  worse: { word: 'Got worse', icon: TrendingUp, tone: 'danger' },
  better: { word: 'Got better', icon: TrendingDown, tone: 'info' },
  fixed: { word: 'Fixed', icon: CircleCheck, tone: 'success' },
  back: { word: 'Came back', icon: Undo2, tone: 'danger' },
};

const parse = (d) => new Date(`${d}T12:00:00Z`);
const dateText = (d, opts = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(parse(d));
const span = (n) => (n === 1 ? '1 day' : `${n} days`);

/** What changed in one event, in a few words. */
function change(e) {
  if (e.what !== 'worse' && e.what !== 'better') return null;
  const parts = [];
  if (e.from && e.from.level !== e.level) parts.push(`${LEVEL[e.from.level]?.label || e.from.level} → ${LEVEL[e.level]?.label || e.level}`);
  if (e.from && e.from.n !== e.n) parts.push(`${e.from.n} → ${e.n} places`);
  return parts.join(', ');
}

export default function DiaryPanel() {
  const { status, diary, where, error } = useDiary((s) => s);
  const live = useWs((s) => looksAtLive(s));
  const elsewhere = useWs((s) => (s.branch !== s.live ? 'a change request' : 'unsaved edits'));
  const [view, setView] = useState('open');
  const today = dayOf(Date.now());

  useEffect(() => {
    loadDiary();
  }, []);

  const problems = useMemo(() => Object.values(diary?.problems || {}), [diary]);
  const open = useMemo(() => problems.filter((p) => !p.fixed).sort((a, b) => a.since.localeCompare(b.since) || a.title.localeCompare(b.title)), [problems]);
  const fixed = useMemo(() => problems.filter((p) => p.fixed).sort((a, b) => b.fixed.localeCompare(a.fixed) || a.title.localeCompare(b.title)), [problems]);
  const days = useMemo(() => {
    const by = new Map();
    for (const p of problems) for (const e of p.events || []) (by.get(e.day) || by.set(e.day, []).get(e.day)).push({ ...e, id: p.id });
    const order = ['fixed', 'better', 'back', 'worse', 'spotted'];
    return [...by.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([day, es]) => [day, es.sort((a, b) => order.indexOf(a.what) - order.indexOf(b.what))]);
  }, [problems]);

  const started = diary?.first;
  const busy = status === 'loading' || status === 'refreshing';

  return (
    <section className="st-card-panel st-diary" aria-label="Diary">
      <div className="st-watch-head">
        <NotebookPen size={18} aria-hidden="true" />
        <div className="st-watch-head-text">
          <h2>Diary</h2>
          <p>What the watch found on the live site, and when it was put right.</p>
        </div>
        <IconButton icon={RefreshCw} label="Read the diary again" onClick={() => loadDiary()} disabled={busy} />
      </div>

      {status === 'loading' && !diary && (
        <p className="st-diary-note">
          <Spinner /> Opening the diary…
        </p>
      )}
      {status === 'error' && (
        <p className="st-diary-note" role="alert">
          {where === 'denied' ? 'The diary is for the site’s editors.' : `The diary couldn’t be read: ${error}`}
        </p>
      )}

      {diary && (
        <>
          <p className="st-diary-summary">
            {started ? (
              <>
                Kept since <strong>{dateText(started, { day: 'numeric', month: 'long', year: 'numeric' })}</strong>. {problems.length}{' '}
                {problems.length === 1 ? 'problem' : 'problems'} noted: <strong>{fixed.length} fixed</strong>, {open.length} still open.
                {diary.checked && diary.checked !== today ? ` The watch last wrote in it on ${dateText(diary.checked)}.` : ''}
              </>
            ) : (
              'Nothing written yet. The diary starts the first time the watch looks at the live site.'
            )}{' '}
            <span className="st-muted">
              {where === 'browser'
                ? 'This copy of the Studio keeps it in this browser; on the live Studio it is shared by everyone who edits the site.'
                : 'Shared by everyone who edits the site.'}
            </span>
          </p>
          {!live && (
            <p className="st-diary-note">
              It writes down what the watch sees on the <strong>live version with nothing unsaved</strong>, the site visitors get. Right now you’re working
              on {elsewhere}, so what the watch says now isn’t written down.
            </p>
          )}

          {problems.length > 0 && (
            <>
              <div className="st-diary-tabs">
                <Segmented
                  label="Show"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: 'open', label: `Open (${open.length})` },
                    { value: 'fixed', label: `Fixed (${fixed.length})` },
                    { value: 'days', label: 'Day by day' },
                  ]}
                />
              </div>
              {view === 'open' &&
                (open.length ? (
                  <ul className="st-diary-list">
                    {open.map((p) => (
                      <Problem key={p.id} p={p} today={today} />
                    ))}
                  </ul>
                ) : (
                  <p className="st-diary-note">Nothing open: every problem the diary noted has been put right.</p>
                ))}
              {view === 'fixed' &&
                (fixed.length ? (
                  <ul className="st-diary-list">
                    {fixed.map((p) => (
                      <Problem key={p.id} p={p} today={today} />
                    ))}
                  </ul>
                ) : (
                  <p className="st-diary-note">Nothing fixed yet. When a problem is gone from the live site, it moves here with the day it went.</p>
                ))}
              {view === 'days' && (
                <ol className="st-diary-days">
                  {days.map(([day, events]) => (
                    <li key={day}>
                      <h3>{day === today ? 'Today' : dateText(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h3>
                      <ul>
                        {events.map((e, i) => (
                          <Event key={`${e.id}-${i}`} e={e} />
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}

function Level({ level }) {
  const L = LEVEL[level];
  if (!L) return null;
  return (
    <span className="st-watch-level" data-tone={L.tone}>
      <L.icon size={13} aria-hidden="true" />
      {L.label}
    </span>
  );
}

function Problem({ p, today }) {
  const [openUp, setOpenUp] = useState(false);
  const first = p.events?.[0];
  const backs = (p.events || []).filter((e) => e.what === 'back').length;
  const line = p.fixed
    ? p.fixed === p.since
      ? `Spotted and fixed ${dateText(p.fixed)}`
      : `Spotted ${dateText(p.since)} · fixed ${dateText(p.fixed)}, after ${span(daysBetween(p.since, p.fixed))}`
    : p.since === today
      ? (p.events || []).at(-1)?.what === 'back'
        ? 'Back today'
        : 'Spotted today'
      : `Open since ${dateText(p.since)} · ${span(daysBetween(p.since, today))}`;
  const trend = !p.fixed && first && (first.n !== p.n || first.level !== p.level) ? `was ${first.n} ${first.n === 1 ? 'place' : 'places'}, now ${p.n}` : null;
  return (
    <li className="st-diary-item" data-fixed={p.fixed ? '' : undefined}>
      {p.fixed ? (
        <span className="st-watch-level" data-tone="success">
          <CircleCheck size={13} aria-hidden="true" />
          Fixed
        </span>
      ) : (
        <Level level={p.level} />
      )}
      <div className="st-diary-body">
        <strong className="st-diary-title">{p.title}</strong>
        <span className="st-diary-line">
          {line}
          {trend ? ` · ${trend}` : ''}
          {backs ? ` · came back ${backs === 1 ? 'once' : `${backs} times`}` : ''}
        </span>
        {(p.events || []).length > 1 && (
          <button type="button" className="st-diary-more" aria-expanded={openUp} onClick={() => setOpenUp((v) => !v)}>
            <ChevronRight size={13} aria-hidden="true" /> {openUp ? 'Hide its history' : `Its history (${p.events.length})`}
          </button>
        )}
        {openUp && (
          <ol className="st-diary-history">
            {p.events.map((e, i) => (
              <li key={i}>
                <span className="st-diary-when">{dateText(e.day)}</span>
                <EventWord e={e} />
                {change(e) ? <span className="st-muted"> {change(e)}</span> : null}
              </li>
            ))}
          </ol>
        )}
      </div>
    </li>
  );
}

function EventWord({ e }) {
  const E = EVENT[e.what];
  if (!E) return null;
  return (
    <span className="st-diary-event" data-tone={E.tone}>
      <E.icon size={13} aria-hidden="true" />
      {E.word}
    </span>
  );
}

function Event({ e }) {
  const c = change(e);
  return (
    <li className="st-diary-day-item">
      <EventWord e={e} />
      <span className="st-diary-day-title">{e.title}</span>
      {c && <span className="st-muted st-diary-day-change">{c}</span>}
    </li>
  );
}
