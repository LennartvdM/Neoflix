/**
 * PeoplePanel.jsx — Settings' list of who may sign in to the Studio, for
 * its admins: invite a moderator, remove one, and see who did what.
 *
 * The rules are the server's (server/accounts.js and gate.js), not this
 * panel's: admins are set in Netlify and can't be changed here; whoever is
 * invited is a moderator, who can edit but never invite; inviting needs a
 * Google sign-in from the last few minutes. This only draws them, and
 * offers the fresh sign-in when it is needed.
 */
import React, { useEffect, useId, useState } from 'react';
import { Users, UserPlus, UserMinus, ShieldCheck, LogIn, History, Copy, FileText } from 'lucide-react';
import { getBackend, mayPublish, useWs } from '../state/workspace.js';
import { startGoogleSignIn, isGateSession } from '../lib/googleSignIn.js';
import { loadToken, isRemembered } from '../../core/backends/githubAuth.js';
import { loadProfile } from '../lib/profile.js';
import { STUDIO } from '../config.js';
import PagesField from './PagesField.jsx';
import { useSummary } from '../state/tree.js';
import { findByPath } from '../../core/summary.js';
import { docRel } from '../config.js';
import { Button, Field, Spinner, useAsk, toast } from './ui.jsx';
import '../styles/people.css';
import '../styles/keeps.css';

const STUDIO_URL = `${STUDIO.siteUrl}/studio/`;
const when = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
const day = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

// The log's words (server/accounts.js), each followed by the address.
const DID = { invited: 'invited', removed: 'removed', 'may-publish': 'let publish their own work:', 'asks-first': 'chose that an admin publishes the work of', pages: 'chose the pages of', 'whole-site': 'gave the whole site to' };

/** The role line for everyone, in the Account panel. */
export function RoleLine() {
  const role = useWs((s) => s.user?.role);
  const may = useWs(mayPublish);
  const pages = useWs((s) => s.user?.pages);
  if (!role) return null;
  return role === 'admin' ? (
    <>
      <dt>Role</dt>
      <dd>
        <strong>Admin</strong> <span className="st-muted">— you can edit, and invite or remove moderators</span>
      </dd>
    </>
  ) : (
    <>
      <dt>Role</dt>
      <dd>
        <strong>Moderator</strong> <span className="st-muted">{pages ? '— you keep certain pages; an admin of the site puts your work live' : may ? '— you can edit and publish; the site’s admins decide who else can sign in' : '— you can edit; an admin of the site puts your work live'}</span>
      </dd>
    </>
  );
}

export default function PeoplePanel() {
  const kind = useWs((s) => s.kind);
  const role = useWs((s) => s.user?.role);
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [publishes, setPublishes] = useState(true);
  const [pages, setPages] = useState(null); // the pages of the new one: null for the whole site
  const [choosing, setChoosing] = useState(null); // { email, pages } while changing someone's
  const tree = useSummary();
  const [busy, setBusy] = useState(null); // 'invite' | an email being removed
  const [justInvited, setJustInvited] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const ask = useAsk();
  const id = useId();

  const backend = getBackend();
  const canAsk = kind === 'github' && role !== 'moderator' && typeof backend?.readAccounts === 'function';

  useEffect(() => {
    if (!canAsk) return;
    backend.readAccounts().then(
      (data) => setState({ status: 'ready', data, error: null }),
      (e) => setState({ status: e?.detail?.reason === 'not-admin' || e?.code === 'not-found' ? 'hidden' : 'error', data: null, error: e?.message || String(e) })
    );
  }, [canAsk, backend]);

  if (!canAsk || state.status === 'hidden') return null;
  const d = state.data;
  const google = isGateSession(loadToken());
  const fresh = d?.you?.fresh;

  async function invite(e) {
    e.preventDefault();
    setBusy('invite');
    try {
      const data = await backend.inviteAccount(email.trim(), name.trim(), publishes, pages);
      setState({ status: 'ready', data, error: null });
      setJustInvited(email.trim().toLowerCase());
      setEmail('');
      setName('');
      setPublishes(true);
      setPages(null);
    } catch (err) {
      if (err?.detail?.reason === 'fresh-sign-in') setState((s) => ({ ...s, data: { ...s.data, you: { ...s.data.you, fresh: false } } }));
      else toast(err?.message || String(err), { tone: 'danger' });
    } finally {
      setBusy(null);
    }
  }

  async function letPublish(m, may) {
    setBusy(m.email);
    try {
      setState({ status: 'ready', data: await backend.setAccountPublishes(m.email, may), error: null });
      toast(may ? `${m.name || m.email} publishes their own work now` : `An admin puts ${m.name || m.email}’s work live now`);
    } catch (err) {
      if (err?.detail?.reason === 'fresh-sign-in') {
        const ok = await ask.confirm({ title: 'Confirm it’s you first', message: 'Letting someone publish needs a Google sign-in from the last few minutes, as inviting does. It brings you straight back here.', confirmLabel: 'Sign in again' });
        if (ok) return freshAgain();
      } else toast(err?.message || String(err), { tone: 'danger' });
    } finally {
      setBusy(null);
    }
  }

  async function givePages(m, next) {
    setBusy(m.email);
    try {
      setState({ status: 'ready', data: await backend.setAccountPages(m.email, next), error: null });
      setChoosing(null);
      toast(next ? `${m.name || m.email} keeps ${next.length === 1 ? 'that page' : 'those pages'} now, and an admin puts them live` : `${m.name || m.email} can change the whole site now. An admin still puts it live`);
    } catch (err) {
      if (err?.detail?.reason === 'fresh-sign-in') {
        const ok = await ask.confirm({ title: 'Confirm it’s you first', message: 'Letting someone change more needs a Google sign-in from the last few minutes, as inviting does. It brings you straight back here.', confirmLabel: 'Sign in again' });
        if (ok) return freshAgain();
      } else toast(err?.message || String(err), { tone: 'danger' });
    } finally {
      setBusy(null);
    }
  }

  const titleOf = (path) => (tree && findByPath(tree, docRel(path))?.node.title) || path.split('/').slice(-2).join('/');

  async function remove(m) {
    const ok = await ask.confirm({
      title: `Remove ${m.name || m.email}?`,
      message: `${m.email} won’t be able to sign in to the Studio any more; if they are in it now, they are signed out within a minute. Their work stays. You can invite them again later.`,
      confirmLabel: 'Remove',
      tone: 'danger',
    });
    if (!ok) return;
    setBusy(m.email);
    try {
      setState({ status: 'ready', data: await backend.removeAccount(m.email), error: null });
      toast(`${m.name || m.email} can no longer sign in`);
    } catch (err) {
      toast(err?.message || String(err), { tone: 'danger' });
    } finally {
      setBusy(null);
    }
  }

  const freshAgain = () => startGoogleSignIn({ remember: isRemembered(), hint: loadProfile()?.hint || null, returnTo: '#/settings' });

  return (
    <section className="st-card-panel st-people" aria-labelledby={`${id}-h`}>
      <div className="st-card-panel-head">
        <Users size={15} aria-hidden="true" />
        <h2 id={`${id}-h`}>People</h2>
      </div>
      {state.status === 'loading' && (
        <p className="st-people-note">
          <Spinner /> Reading who can sign in…
        </p>
      )}
      {state.status === 'error' && (
        <p className="st-people-note" role="alert">
          The list couldn’t be read: {state.error}
        </p>
      )}
      {d && (
        <>
          <div className="st-people-group">
            <h3>
              <ShieldCheck size={14} aria-hidden="true" /> Admins
            </h3>
            <p className="st-people-note">Can edit, and invite or remove moderators. Set by the site’s owner in Netlify, so nobody can add or remove an admin from here, not even another admin.</p>
            <ul className="st-people-list">
              {d.admins.map((a) => (
                <li key={a.email}>
                  <span className="st-people-name">{a.name || a.email}</span>
                  {a.name && <span className="st-muted st-people-mail">{a.email}</span>}
                </li>
              ))}
            </ul>
          </div>

          <div className="st-people-group">
            <h3>
              <Users size={14} aria-hidden="true" /> Moderators
            </h3>
            <p className="st-people-note">Can edit, but can never invite or remove anyone, or see this list. For each of them you choose what they may change, and who puts their work live.</p>
            {d.moderators.length ? (
              <ul className="st-people-list">
                {d.moderators.map((m) => (
                  <li key={m.email} data-new={m.email === justInvited || undefined}>
                    <span className="st-people-name">{m.name || m.email}</span>
                    <span className="st-muted st-people-mail">
                      {m.name ? `${m.email} · ` : ''}invited by {m.by} on {day(m.at)}
                    </span>
                    <select
                      className="st-select st-people-publishes"
                      aria-label={`Who puts the work of ${m.name || m.email} live`}
                      value={m.publishes === false ? 'admin' : 'self'}
                      disabled={!!busy || !!m.pages}
                      title={m.pages ? 'For someone who keeps certain pages, always an admin' : undefined}
                      onChange={(e) => letPublish(m, e.target.value === 'self')}
                    >
                      <option value="self">Publishes their own work</option>
                      <option value="admin">An admin puts it live</option>
                    </select>
                    <Button size="sm" variant="ghost" icon={UserMinus} loading={busy === m.email} onClick={() => remove(m)}>
                      Remove
                    </Button>
                    <div className="st-people-pages">
                      <span>
                        <FileText size={13} aria-hidden="true" /> {m.pages ? `Only ${m.pages.map(titleOf).join(', ')}` : 'The whole site'}
                      </span>
                      {choosing?.email !== m.email && (
                        <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => setChoosing({ email: m.email, pages: m.pages || [] })} aria-label={`Change what ${m.name || m.email} may change`}>
                          Change
                        </Button>
                      )}
                    </div>
                    {choosing?.email === m.email && (
                      <div className="st-people-choose">
                        <PagesField value={choosing.pages} onChange={(next) => setChoosing({ email: m.email, pages: next })} disabled={!!busy} />
                        <div className="st-people-actions">
                          <Button size="sm" variant="primary" disabled={!!busy || !choosing.pages.length} onClick={() => givePages(m, choosing.pages)}>
                            Only these pages
                          </Button>
                          {m.pages && (
                            <Button size="sm" disabled={!!busy} onClick={() => givePages(m, null)}>
                              The whole site
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => setChoosing(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="st-people-empty">No moderators yet.</p>
            )}
          </div>

          {justInvited && (
            <div className="st-people-sent" role="status">
              <strong>{justInvited}</strong> can now sign in. Let them know: they go to{' '}
              <span className="st-mono">{STUDIO_URL}</span> and choose <em>Sign in with Google</em> with that address.{' '}
              <Button
                size="sm"
                variant="ghost"
                icon={Copy}
                onClick={() => {
                  navigator.clipboard?.writeText(`You can now edit the ${STUDIO.siteName} website. Go to ${STUDIO_URL} and choose “Sign in with Google”, using ${justInvited}.`).then(() => toast('Copied'), () => {});
                }}
              >
                Copy a message for them
              </Button>
            </div>
          )}

          <div className="st-people-group">
            <h3>
              <UserPlus size={14} aria-hidden="true" /> Invite a moderator
            </h3>
            {!d.invites ? (
              <p className="st-people-note">Invitations are switched off for this site by its owner.</p>
            ) : google && !fresh ? (
              <div className="st-people-fresh">
                <p>
                  To invite someone, first sign in with Google once more. It takes a few seconds and brings you straight back here. If anyone ever gets hold of your sign-in on this device, it stops them from letting others in.
                </p>
                <Button icon={LogIn} onClick={freshAgain}>
                  Confirm it’s you
                </Button>
              </div>
            ) : (
              <form className="st-people-form" onSubmit={invite}>
                <Field label="Their Google address" htmlFor={`${id}-mail`}>
                  <input id={`${id}-mail`} className="st-input" type="email" required autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" />
                </Field>
                <Field label="Their name" hint="Optional. Shown on their work; otherwise their Google name is used." htmlFor={`${id}-name`}>
                  <input id={`${id}-name`} className="st-input" type="text" autoComplete="off" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <Field label="What they may change" hint={pages ? 'These pages and nothing else. A page with pages under it brings those along.' : 'The whole site, except its details.'} htmlFor={`${id}-what`}>
                  <select id={`${id}-what`} className="st-select" value={pages ? 'pages' : 'site'} onChange={(e) => setPages(e.target.value === 'pages' ? [] : null)}>
                    <option value="site">The whole site</option>
                    <option value="pages">Certain pages of {STUDIO.spaceName}</option>
                  </select>
                </Field>
                <Field label="Who puts their work live" hint={pages ? 'For certain pages, always an admin.' : 'You can change this at any time.'} htmlFor={`${id}-pub`}>
                  <select id={`${id}-pub`} className="st-select" disabled={!!pages} value={publishes && !pages ? 'self' : 'admin'} onChange={(e) => setPublishes(e.target.value === 'self')}>
                    <option value="self">They do it themselves</option>
                    <option value="admin">An admin, after looking at it</option>
                  </select>
                </Field>
                {pages && (
                  <div className="st-people-choose">
                    <PagesField value={pages} onChange={setPages} disabled={!!busy} />
                  </div>
                )}
                <div className="st-people-actions">
                  <Button type="submit" variant="primary" icon={UserPlus} loading={busy === 'invite'} disabled={!email.trim() || pages?.length === 0}>
                    Invite as moderator
                  </Button>
                  <span className="st-muted st-small">
                    Up to {d.limits.perDay} invitations a day each, {d.limits.max} moderators in all.
                  </span>
                </div>
              </form>
            )}
          </div>

          {d.log.length > 0 && (
            <div className="st-people-group">
              <button type="button" className="st-people-logtoggle" aria-expanded={showLog} onClick={() => setShowLog((v) => !v)}>
                <History size={14} aria-hidden="true" /> {showLog ? 'Hide' : 'Show'} what the admins changed ({d.log.length})
              </button>
              {showLog && (
                <ol className="st-people-log">
                  {d.log.map((e, i) => (
                    <li key={i}>
                      <span className="st-muted">{when(e.at)}</span> {e.what === 'page-moved' ? 'A page got another address, and stays with' : `${e.by} ${DID[e.what] || e.what}`} <strong>{e.email}</strong>
                      {e.pages && <span className="st-muted">: {e.pages.map(titleOf).join(', ')}</span>}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
