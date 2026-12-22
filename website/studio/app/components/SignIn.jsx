/**
 * SignIn.jsx — the hosted Studio's front door, and the card that greets
 * someone coming back through it (Arrival). Both stand on <Stage>.
 *
 * Google, when the site's server is set up for it (no GitHub account
 * needed; server/gate.js). Someone this device has seen before is greeted
 * by name and is one click away: "Continue as …" names the account to
 * Google, which skips its chooser (lib/profile.js). GitHub — device
 * sign-in, or an access token — is still there under "Other ways to sign
 * in", and is the whole door when Google isn't set up.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Github, Copy, ExternalLink, KeyRound, ArrowLeft, Check, ShieldCheck, AlertCircle, Info } from 'lucide-react';
import { startDeviceFlow, pollDeviceFlow } from '../../core/backends/githubAuth.js';
import { googleAvailable, googleLikely, startGoogleSignIn } from '../lib/googleSignIn.js';
import { loadProfile, forgetProfile, callName, greeting } from '../lib/profile.js';
import { signInWithToken, useWs } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { Button, Spinner, Toggle, Field, Avatar } from './ui.jsx';
import Setup, { readSetup } from './Setup.jsx';

const githubMode = () => (STUDIO.github.clientId ? 'start' : 'token');
const SITE = STUDIO.siteHost;

const NOTICES = {
  'signed-out': 'You’re signed out. Anything you hadn’t saved stays on this device and comes back when you sign in.',
  expired: 'It’s been a while, so we’re checking it’s still you. Anything you hadn’t saved is still here.',
};

/** Google's "G", as its sign-in buttons show it. */
function GoogleG({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: 'none' }}>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export default function SignIn() {
  const bootError = useWs((s) => s.error);
  const notice = useWs((s) => s.notice);
  const [known, setKnown] = useState(loadProfile); // who this device has seen before
  // Drawn at once when we already know Google is set up here; checked either way.
  const [mode, setMode] = useState(() => (known || googleLikely() ? 'google' : null));
  const [google, setGoogle] = useState(mode === 'google');
  const [setup, setSetup] = useState(null); // how far signing in is set up, while it isn't
  const [flow, setFlow] = useState(null);
  const [error, setError] = useState(bootError);
  const [remember, setRemember] = useState(true);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const abort = useRef(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => setError(bootError), [bootError]);
  useEffect(() => {
    let live = true;
    googleAvailable().then(async (ok) => {
      // Not set up, on a server that could be: the door says how (Setup.jsx).
      // Set up, but the sign-in just failed: is it the set-up?
      const said = ok && !bootError ? null : await readSetup();
      const how = said && (!ok || Object.values(said.steps).some((s) => s.state === 'wrong' || s.state === 'part')) ? said : null;
      if (!live) return;
      setGoogle(ok);
      setSetup(how);
      // Only the Google card (or no card yet) follows the answer; someone
      // already typing a token is left alone.
      setMode((m) => (m === null || m === 'google' ? (ok ? 'google' : how && !STUDIO.github.clientId ? 'setup' : githubMode()) : m));
    });
    return () => {
      live = false;
    };
  }, []);

  // Coming Back from Google's page, the browser may restore this screen as
  // it was left: mid-click, spinner turning.
  useEffect(() => {
    const restored = (e) => e.persisted && setBusy(false);
    window.addEventListener('pageshow', restored);
    return () => window.removeEventListener('pageshow', restored);
  }, []);

  const goGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await startGoogleSignIn({ remember, hint: known?.hint || null }); // leaves the page
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  const startDevice = async () => {
    setError(null);
    setBusy(true);
    try {
      const f = await startDeviceFlow({ clientId: STUDIO.github.clientId, scope: STUDIO.github.scope });
      setFlow(f);
      setMode('device');
      abort.current = new AbortController();
      const t = await pollDeviceFlow({ clientId: STUDIO.github.clientId, deviceCode: f.deviceCode, interval: f.interval, signal: abort.current.signal });
      await signInWithToken(t, { remember });
    } catch (e) {
      if (e?.name !== 'AbortError') {
        setError(e.message);
        setMode('start');
      }
    } finally {
      setBusy(false);
    }
  };

  const useToken = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signInWithToken(token.trim(), { remember });
    } catch (err) {
      setError(err.code === 'auth' ? 'GitHub didn’t accept that token. Check it hasn’t expired and can read and write this repository.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  const first = callName(known?.name);
  const byName = mode === 'google' && !!known;
  const leaving = mode === 'google' && busy;

  return (
    <div className="st-door" data-leaving={leaving || undefined} data-mode={mode || 'checking'}>
      <header className="st-door-head">
        {byName ? (
          <>
            <span className="st-door-avatar">
              <Avatar user={{ name: known.name, avatarUrl: known.picture }} size={64} />
            </span>
            <h1>Welcome back{first ? `, ${first}` : ''}</h1>
            <p>Pick up where you left off.</p>
          </>
        ) : mode === 'google' || mode === null ? (
          <>
            <h1>{greeting()}</h1>
            <p>Sign in to write and publish {SITE}.</p>
          </>
        ) : mode === 'setup' ? (
          <>
            <h1>Let’s set up signing in</h1>
            <p>Four steps, once. You need an account at Google, GitHub and Netlify.</p>
          </>
        ) : (
          <>
            <h1>Sign in with GitHub</h1>
            <p>Edits go to the site’s GitHub repository; nothing else stores your work.</p>
          </>
        )}
      </header>

      {notice && !error && NOTICES[notice] && (
        <div className="st-door-note" role="status">
          <Info size={15} />
          <span>{NOTICES[notice]}</span>
        </div>
      )}
      {error && (
        <div className="st-door-note" data-tone="danger" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {mode === null && (
        <div className="st-door-body" aria-busy="true">
          <div className="st-skeleton" style={{ height: 46, borderRadius: 12 }} />
          <div className="st-skeleton" style={{ height: 18, width: '62%', margin: '18px 0 4px' }} />
        </div>
      )}

      {mode === 'setup' && (
        <Setup
          first={setup}
          onReady={() => {
            setSetup(null);
            setGoogle(true);
            setMode('google');
          }}
        />
      )}

      {mode === 'google' && (
        <div className="st-door-body">
          <button type="button" className="st-google-btn" onClick={goGoogle} disabled={busy} aria-busy={busy || undefined}>
            <span className="st-google-g">{busy ? <Spinner /> : <GoogleG />}</span>
            <span className="st-google-label">{busy ? 'Opening Google…' : byName ? `Continue as ${first || known.name}` : 'Continue with Google'}</span>
          </button>
          <div className="st-door-remember" title="For a month after your last visit on this device. Switch it off on a computer you share.">
            <Toggle checked={remember} onChange={setRemember} label="Stay signed in on this device" />
          </div>
          {byName && (
            <button
              type="button"
              className="st-door-link"
              onClick={() => {
                forgetProfile();
                setKnown(null);
                setError(null);
              }}
            >
              Not {first || 'you'}? Use a different account
            </button>
          )}
        </div>
      )}

      {mode === 'start' && (
        <div className="st-door-body">
          <Button variant="primary" size="lg" block icon={Github} onClick={startDevice} loading={busy}>
            Sign in with GitHub
          </Button>
          <div className="st-door-remember">
            <Toggle checked={remember} onChange={setRemember} label="Stay signed in on this device" />
          </div>
          <button type="button" className="st-door-link" onClick={() => setMode('token')}>
            <KeyRound size={13} /> Use an access token instead
          </button>
        </div>
      )}

      {mode === 'device' && flow && (
        <div className="st-door-body">
          <p style={{ margin: 0 }}>Enter this code on GitHub to finish signing in:</p>
          <div className="st-device-code" aria-live="polite">
            {flow.userCode}
          </div>
          <div className="st-row">
            <Button
              icon={copied ? Check : Copy}
              onClick={() =>
                navigator.clipboard.writeText(flow.userCode).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                })
              }
            >
              {copied ? 'Copied' : 'Copy code'}
            </Button>
            <a className="st-btn" data-variant="primary" href={flow.verificationUri} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textDecoration: 'none' }}>
              <ExternalLink size={15} /> Open github.com/login/device
            </a>
          </div>
          <p className="st-row st-small st-muted" style={{ marginTop: 16 }}>
            <Spinner /> Waiting for you to approve on GitHub…
          </p>
          <button
            type="button"
            className="st-door-link"
            onClick={() => {
              abort.current?.abort();
              setMode('start');
            }}
          >
            <ArrowLeft size={13} /> Cancel
          </button>
        </div>
      )}

      {mode === 'token' && (
        <form className="st-door-body" onSubmit={useToken}>
          <Field label="GitHub access token" hint={`A fine-grained token for ${STUDIO.repo.owner}/${STUDIO.repo.name} with read & write access to Contents, Pull requests and Issues.`}>
            <input className="st-input st-mono" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" autoFocus />
          </Field>
          <a
            className="st-small"
            href={`https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent(STUDIO.name)}&description=${encodeURIComponent(`Edit ${SITE}`)}&target_name=${encodeURIComponent(STUDIO.repo.owner)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--st-accent)' }}
          >
            Create a token on GitHub ↗
          </a>
          <div className="st-door-remember">
            <Toggle checked={remember} onChange={setRemember} label="Stay signed in on this device" />
          </div>
          <Button variant="primary" size="lg" block type="submit" loading={busy} disabled={!token.trim()} onClick={useToken}>
            Sign in
          </Button>
          {STUDIO.github.clientId && (
            <button type="button" className="st-door-link" onClick={() => setMode('start')}>
              <ArrowLeft size={13} /> Back
            </button>
          )}
        </form>
      )}

      {mode !== null && (
        <footer className="st-door-foot">
          <p>
            <ShieldCheck size={14} />
            <span>
              {mode === 'setup'
                ? 'Nothing you copy here is sent anywhere. This page only shows whether each part works, never what is in it.'
                : mode === 'google'
                ? 'Your work is published under your name. Your email address is never shown on the site or in its history, and the Studio sets no cookies.'
                : 'Your token stays in this browser and is only ever sent to GitHub.'}
            </span>
          </p>
          {mode === 'google' && setup && (
            <button type="button" className="st-door-link" style={{ marginRight: 16 }} onClick={() => setMode('setup')}>
              See what isn’t set up right
            </button>
          )}
          {mode === 'google' || mode === 'setup' ? (
            <button type="button" className="st-door-link" data-quiet onClick={() => setMode(githubMode())}>
              <Github size={13} /> Other ways to sign in
            </button>
          ) : setup && mode !== 'device' ? (
            <button type="button" className="st-door-link" data-quiet onClick={() => setMode('setup')}>
              <ArrowLeft size={13} /> Set up signing in with Google
            </button>
          ) : (
            google &&
            mode !== 'device' && (
              <button type="button" className="st-door-link" data-quiet onClick={() => setMode('google')}>
                <ArrowLeft size={13} /> Back to Google sign-in
              </button>
            )
          )}
        </footer>
      )}
    </div>
  );
}

const STEPS = {
  signin: 'Checking with Google…',
  opening: 'Opening your workspace…',
  pages: 'Fetching the latest pages…',
};
const ORDER = ['signin', 'opening', 'pages'];

/**
 * Back from Google: instead of a spinner on a blank page, the same stage,
 * her face, her name, and what is happening. App.jsx keeps this on screen
 * while the stage dissolves into the Studio, so `arrival` may already be
 * gone: the last one is kept.
 */
export function Arrival() {
  const now = useWs((s) => s.arrival);
  const last = useRef(now);
  if (now) last.current = now;
  const a = last.current || { step: 'pages', name: null, picture: null };
  const first = callName(a.name);
  const done = !now;
  return (
    <div className="st-door st-arrival" role="status" aria-live="polite" data-done={done || undefined}>
      <span className="st-arrival-face" data-step={done ? 'done' : a.step}>
        <svg className="st-arrival-ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="st-arrival-track" cx="50" cy="50" r="46" />
          <circle className="st-arrival-arc" cx="50" cy="50" r="46" pathLength="100" />
        </svg>
        {a.name ? (
          <Avatar user={{ name: a.name, avatarUrl: a.picture }} size={76} />
        ) : (
          <span className="st-space-logo" aria-hidden="true">
            {STUDIO.initial}
          </span>
        )}
      </span>
      <h1>{first ? `${a.returning ? 'Welcome back' : 'Welcome'}, ${first}` : 'Signing you in'}</h1>
      <p className="st-arrival-step" key={done ? 'done' : a.step}>
        {done ? 'Here we go.' : STEPS[a.step]}
      </p>
      <span className="st-sr-only">
        Step {Math.min(ORDER.indexOf(a.step) + 1, 3)} of 3
      </span>
    </div>
  );
}
