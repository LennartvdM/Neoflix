/**
 * Holders.jsx — "Who holds what" (#/holders), for admins: per part of this
 * site who holds it, how that is known, and what moving it to the owner
 * takes. What it says is worked out in core/holders.js, from the server's
 * checks (server/holders.js) and website/holders.config.js.
 */
import React, { useEffect, useState } from 'react';
import { RefreshCw, ExternalLink, Check, PenLine, CircleHelp, TriangleAlert } from 'lucide-react';
import { getBackend, useWs } from '../state/workspace.js';
import { Badge, Button, IconButton, Spinner } from '../components/ui.jsx';
import TopBar from '../components/TopBar.jsx';
import { STUDIO } from '../config.js';
import { OWNER_GITHUB, STATED } from '../../../holders.config.js';
import { describeHolders, describeSettings } from '../../core/holders.js';
import '../styles/holders.css';

const GUIDE = `https://github.com/${STUDIO.repo.owner}/${STUDIO.repo.name}/blob/HEAD/MOVING-OUT.md`;
const HOLDER = { owner: ['success', 'The owner'], other: ['info', 'Someone else'], unknown: [undefined, 'Not known'] };
const HOW = { checked: [Check, 'Checked'], stated: [PenLine, 'Written down'], unknown: [CircleHelp, 'Not known'] };

export default function Holders() {
  const role = useWs((s) => s.user?.role);
  const kind = useWs((s) => s.kind);
  const [run, setRun] = useState(0);
  const [state, setState] = useState({ status: 'loading', facts: null, error: null });

  useEffect(() => {
    const backend = getBackend();
    if (role === 'moderator') {
      setState({ status: 'denied', facts: null, error: null });
      return undefined;
    }
    if (typeof backend?.readHolders !== 'function') {
      setState({ status: 'ready', facts: null, error: null });
      return undefined;
    }
    let live = true;
    setState((s) => ({ ...s, status: 'loading', error: null }));
    backend.readHolders().then(
      (facts) => live && setState({ status: 'ready', facts, error: null }),
      (e) => live && setState(e?.code === 'not-found' ? { status: 'ready', facts: null, error: null } : { status: e?.code === 'auth' ? 'denied' : 'error', facts: null, error: e?.message || String(e) })
    );
    return () => {
      live = false;
    };
  }, [role, kind, run]);

  const { status, facts, error } = state;
  const again = () => setRun((n) => n + 1);
  const items = status === 'ready' || facts ? describeHolders({ facts, stated: STATED, ownerGithub: OWNER_GITHUB, githubSignIn: !!STUDIO.github.clientId }) : null;

  return (
    <>
      <TopBar title="Who holds what" />
      <div className="st-scroll">
        <div className="st-panel-page st-holders">
          <div className="st-panel-head">
            <div style={{ flex: 1, minWidth: 220 }}>
              <h1>Who holds what</h1>
              <p>Whose hands each part of this site is in, and what it takes to move it to the owner: the person or organisation the site belongs to.</p>
            </div>
            {status !== 'denied' && <IconButton icon={RefreshCw} label="Check again" onClick={again} disabled={status === 'loading'} />}
          </div>

          {status === 'denied' && (
            <p className="st-card-panel st-holders-note" role="status">
              Only the site’s admins can see this page.
            </p>
          )}
          {status === 'error' && (
            <div className="st-card-panel st-holders-note" role="alert">
              <span>It couldn’t be checked: {error}</span>
              <Button size="sm" onClick={again}>
                Try again
              </Button>
            </div>
          )}
          {status === 'loading' && !items && (
            <p className="st-card-panel st-holders-note" role="status">
              <Spinner /> Checking…
            </p>
          )}

          {items && (
            <>
              <ul className="st-card-panel st-holders-list">
                {items.map((it) => (
                  <Item key={it.id} it={it} />
                ))}
              </ul>
              {facts && <SettingsAtNetlify settings={facts.settings} />}
              <p className="st-holders-foot">
                To move everything, follow{' '}
                <a href={GUIDE} target="_blank" rel="noreferrer">
                  the guide to moving out <ExternalLink size={12} aria-hidden="true" />
                </a>
                . A copy of everything on the site is under <a href="#/settings">Settings</a>, for any editor, at any time. What can’t be checked is written down in <span className="st-mono">website/holders.config.js</span>.
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Item({ it }) {
  const [tone, holder] = HOLDER[it.state];
  return (
    <li>
      <div className="st-holders-title">
        <h2>{it.title}</h2>
        <Badge tone={tone}>{holder}</Badge>
      </div>
      <p className="st-holders-what">{it.what}</p>
      <ul className="st-holders-says">
        {it.says.map((s, i) => {
          const [Icon, how] = HOW[s.how];
          return (
            <li key={i} data-how={s.how} data-alert={s.alert || undefined}>
              <span className="st-holders-how">
                {s.alert ? <TriangleAlert size={13} aria-hidden="true" /> : <Icon size={13} aria-hidden="true" />} {how}
              </span>
              <span>{s.text}</span>
            </li>
          );
        })}
      </ul>
      <p className="st-holders-move">
        <strong>To move it:</strong> {it.move}
      </p>
    </li>
  );
}

function SettingsAtNetlify({ settings }) {
  return (
    <details className="st-card-panel st-holders-settings">
      <summary>The Studio’s settings at Netlify</summary>
      <dl>
        {describeSettings(settings).map((s) => (
          <div key={s.name} data-state={s.state}>
            <dt className="st-mono">{s.name}</dt>
            <dd>{s.text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
