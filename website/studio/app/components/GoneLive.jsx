/**
 * GoneLive.jsx — published, but is it on the site? In the top bar while it
 * is on its way or didn't arrive, and on the overview with what to do.
 */
import React from 'react';
import { AlertTriangle, ExternalLink, Loader2 } from 'lucide-react';
import { useGoneLive } from '../lib/goneLive.js';
import { STUDIO } from '../config.js';
import { go } from '../lib/router.js';
import { timeAgo } from './ui.jsx';
import '../styles/people.css';

const SHORT = { building: 'Going live…', failed: 'Not on the site', late: 'Not on the site yet' };

export function GoneLiveChip() {
  const at = useGoneLive();
  if (!SHORT[at?.state]) return null;
  const label = <span role="status">{SHORT[at.state]}</span>;
  if (at.state === 'building')
    return (
      <span className="st-gone-live" data-state="building" title="The site is being built with the last change. That takes a minute or two.">
        <Loader2 size={13} aria-hidden="true" /> {label}
      </span>
    );
  return (
    <button type="button" className="st-gone-live" data-state={at.state} onClick={() => go('')} title="The last change isn’t on the site. The overview says more.">
      <AlertTriangle size={13} aria-hidden="true" /> {label}
    </button>
  );
}

const day = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** On the overview, when the last change didn't get there. */
export function GoneLiveCard() {
  const at = useGoneLive();
  if (at?.state !== 'failed' && at?.state !== 'late') return null;
  return (
    <section className="st-card-panel st-waiting" aria-label="The last change isn’t on the site">
      <div className="st-card-panel-head">
        <AlertTriangle size={15} color="var(--st-warning)" />
        <h2>{at.state === 'failed' ? 'The last change didn’t reach the site' : 'The last change isn’t on the site yet'}</h2>
      </div>
      <div className="st-card-panel-body st-gone-live-text">
        <p>
          {at.state === 'failed' ? 'The site couldn’t be built with it' : `It was published ${timeAgo(at.since)}, and that normally takes a minute or two`}. Visitors to {STUDIO.siteHost} still see the version
          {at.shows ? ` of ${day(at.shows)}` : ' from before it'}. Nothing you wrote is lost.
        </p>
        <p>
          {at.state === 'failed'
            ? 'If you know which page it was, open its History and restore the version from before: publishing that builds the site again. Otherwise, whoever looks after the site’s code can see here what went wrong.'
            : 'Whoever holds the hosting account can see why there, under Deploys. The next change that does arrive brings this one along.'}
        </p>
        {at.url && (
          <a className="st-btn" data-size="sm" href={at.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} /> What went wrong
          </a>
        )}
      </div>
    </section>
  );
}
