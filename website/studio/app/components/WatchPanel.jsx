/**
 * WatchPanel.jsx — the watch, at the top of Site health: what deserves
 * attention, most urgent first, each with where to fix it and (on request)
 * the reasoning that put it there. The rules are lib/watch.js; keeping it
 * current is state/watch.js.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertOctagon, Clock, Lightbulb, Sparkles, Radar, RefreshCw, ChevronRight, ArrowRight, Check, X, BellOff, Bell, Copy, HelpCircle, MessageSquareCode, FileDown, Braces } from 'lucide-react';
import { useWatch, refreshWatch, markSeen, snooze, isSnoozed, setIntroduced } from '../state/watch.js';
import { href } from '../lib/router.js';
import { promptFor, canPrompt, LEVEL_MEANS } from '../lib/watchPrompt.js';
import { STUDIO } from '../config.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { Button, IconButton, Spinner, timeAgo, toast } from './ui.jsx';
import '../styles/watch.css';

const LEVEL = {
  now: { ...LEVEL_MEANS.now, tone: 'danger', icon: AlertOctagon },
  soon: { ...LEVEL_MEANS.soon, tone: 'warning', icon: Clock },
  later: { ...LEVEL_MEANS.later, tone: 'info', icon: Lightbulb },
  good: { ...LEVEL_MEANS.good, tone: 'success', icon: Sparkles },
};

/** What the visitor numbers allow the watch to do, in one sentence. */
function visitorLine(v) {
  if (!v) return 'Visitor numbers are only counted on the live site, so here pages aren’t ranked by how much they’re read.';
  if (!v.visits) return 'No visits counted yet. Once they come in, much-read pages move up the list, and the watch notices if visits stop.';
  if (v.days < 21) return `Visitor numbers: ${v.days} ${v.days === 1 ? 'day' : 'days'} so far. Enough to rank pages by readers; a drop in visits is watched for after three weeks.`;
  return 'Visitor numbers: the last six weeks, used to rank pages by readers and to notice if visits drop.';
}
const scopeLine = (sc) => {
  const parts = [`${sc.pages} toolbox pages`, `${sc.sitePages} site pages`, `${sc.papers} papers`, `${sc.files} files`];
  return `Read just now: ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}.`;
};

function Intro({ onDone }) {
  return (
    <div className="st-watch-intro">
      <h3>How the watch works</h3>
      <p>
        It reads the whole site — every toolbox page, the site’s own pages, the papers and the files — and, once there are visitor numbers, what people
        read. Then it lists what needs you, most urgent first:
      </p>
      <dl className="st-watch-legend">
        {Object.values(LEVEL).map((L) => (
          <div key={L.label}>
            <dt>
              <span className="st-watch-level" data-tone={L.tone}>
                <L.icon size={13} aria-hidden="true" />
                {L.label}
              </span>
            </dt>
            <dd>{L.means}</dd>
          </div>
        ))}
      </dl>
      <p>
        Each item links to where you fix it. <strong>Why</strong> shows the reasoning step by step, so you can judge it yourself. <strong>Set aside</strong>{' '}
        hides an item for a month. The watch looks again by itself as you work; the number next to <em>Site health</em> in the sidebar counts new urgent
        items.
      </p>
      <p className="st-muted">If you ever want an AI assistant to do one, the small icons beside Set aside turn it into instructions it can follow.</p>
      <Button size="sm" variant="primary" onClick={onDone}>
        Got it
      </Button>
    </div>
  );
}

const SHOWN = 6;
const ITEMS = 3;

export function targetHref(t) {
  if (!t) return null;
  switch (t.kind) {
    case 'page':
      return { href: href('docs', t.rel), label: 'Open page' };
    case 'site':
      return { href: href('site', t.which), label: SITE_PAGES.some((p) => p.id === t.which) ? `Open ${SITE_PAGES.find((p) => p.id === t.which).nav}` : 'Open' };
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
  const { status, findings, scope, at, error, memo } = useWatch((s) => s);
  const [more, setMore] = useState(false);
  const [help, setHelp] = useState(false);
  const intro = help || !memo.introduced;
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
        {!intro && <IconButton icon={HelpCircle} label="How the watch works" onClick={() => setHelp(true)} />}
        <IconButton icon={RefreshCw} label="Look again" onClick={() => refreshWatch({ force: true })} disabled={busy} />
      </div>

      {scope && (
        <p className="st-watch-scope">
          {scopeLine(scope)} {visitorLine(scope.visitors)}
        </p>
      )}

      {intro && (
        <Intro
          onDone={() => {
            setHelp(false);
            setIntroduced(true);
          }}
        />
      )}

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
      <span className="st-watch-level" data-tone={L.tone} title={L.means}>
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
            <li className="st-watch-why-lead">Why it’s here:</li>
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
          {f.copy && (
            <button type="button" className="st-watch-link" onClick={() => copyText(f.copy)}>
              <Copy size={13} aria-hidden="true" />
              Copy for your developer
            </button>
          )}
          <button type="button" className="st-watch-link" aria-expanded={why} onClick={() => setWhy((v) => !v)}>
            <ChevronRight size={13} aria-hidden="true" className="st-watch-chev" data-open={why || undefined} />
            Why
          </button>
          {canPrompt(f) && <ForAnAssistant f={f} />}
          <button type="button" className="st-watch-link st-watch-snooze" onClick={() => snooze(f, !snoozed)} title={snoozed ? undefined : 'Hide this for a month. It comes back sooner if it changes.'}>
            {snoozed ? <Bell size={13} aria-hidden="true" /> : <BellOff size={13} aria-hidden="true" />}
            {snoozed ? 'Bring back' : 'Set aside'}
          </button>
        </div>
      </div>
    </li>
  );
}

async function copyText(text, said = 'Copied. Paste it into a message to your developer.') {
  try {
    await navigator.clipboard.writeText(text);
    toast(said);
  } catch {
    toast('Couldn’t copy here; select the addresses above instead.', { tone: 'error' });
  }
}

/**
 * Hand the finding to an AI assistant: the brief from lib/watchPrompt.js,
 * copied, saved as a file, or just its facts as JSON. Quiet on purpose:
 * an offer, not a nudge.
 */
function ForAnAssistant({ f }) {
  const make = () => {
    const d = new Date();
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return promptFor(f, { repo: `${STUDIO.repo.owner}/${STUDIO.repo.name}`, siteUrl: STUDIO.siteUrl, docsRoot: STUDIO.docsRoot, assetsDir: STUDIO.assetsDir, date });
  };
  const save = () => {
    const p = make();
    const url = URL.createObjectURL(new Blob([p.markdown], { type: 'text/markdown' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: p.filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <span className="st-watch-ai" role="group" aria-label="For an AI assistant">
      <IconButton size="sm" icon={MessageSquareCode} label="Copy as a prompt for an AI assistant" onClick={() => copyText(make().markdown, 'Copied: what’s wrong, why it matters, where, the rules and when it’s done.')} />
      <IconButton size="sm" icon={FileDown} label="Save the prompt as a Markdown file" onClick={save} />
      <IconButton size="sm" icon={Braces} label="Copy just the facts, as JSON" onClick={() => copyText(JSON.stringify(make().data, null, 2), 'Copied the facts as JSON.')} />
    </span>
  );
}

