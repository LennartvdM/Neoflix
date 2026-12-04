/**
 * SignIn.jsx — the hosted Studio's front door. Google, when the site's
 * server is set up for it (no GitHub account needed; server/gate.js), else
 * GitHub device sign-in (no secret, no callback), or a personal access
 * token as the last fallback.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Github, Copy, ExternalLink, KeyRound, ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import { startDeviceFlow, pollDeviceFlow } from '../../core/backends/githubAuth.js';
import { googleAvailable, startGoogleSignIn } from '../lib/googleSignIn.js';
import { signInWithToken, useWs } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { Button, Spinner, Toggle, Field } from './ui.jsx';

const githubMode = () => (STUDIO.github.clientId ? 'start' : 'token');

/** Google's "G", as its sign-in buttons show it. */
function GoogleG({ size = 16 }) {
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
  const [mode, setMode] = useState(null); // null while asking the server whether Google is set up
  const [google, setGoogle] = useState(false);
  const [flow, setFlow] = useState(null);
  const [error, setError] = useState(bootError);
  const [remember, setRemember] = useState(true);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const abort = useRef(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    let live = true;
    googleAvailable().then((ok) => {
      if (!live) return;
      setGoogle(ok);
      setMode((m) => m ?? (ok ? 'google' : githubMode()));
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
      await startGoogleSignIn({ remember }); // leaves the page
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

  return (
    <div className="st-center">
      <div className="st-signin">
        <div className="st-space-logo" style={{ width: 44, height: 44, fontSize: 20, borderRadius: 12 }}>
          N
        </div>
        <h1>{STUDIO.name}</h1>
        <p className="st-muted" style={{ marginTop: 0 }}>
          {mode === 'google'
            ? `Write and publish ${STUDIO.siteUrl.replace(/^https?:\/\//, '')}.`
            : `Write and publish ${STUDIO.siteUrl.replace(/^https?:\/\//, '')}. Edits go to the site’s GitHub repository; nothing else stores your work.`}
        </p>

        {mode === null && (
          <div className="st-row" style={{ justifyContent: 'center', minHeight: 96 }}>
            <Spinner />
          </div>
        )}

        {mode === 'google' && (
          <>
            <Button variant="primary" size="lg" block onClick={goGoogle} loading={busy}>
              <span className="st-google-g">
                <GoogleG size={14} />
              </span>
              Continue with Google
            </Button>
            <div style={{ margin: '14px 0' }}>
              <Toggle checked={remember} onChange={setRemember} label="Stay signed in on this device" />
            </div>
            <button type="button" className="st-btn" data-variant="ghost" data-size="sm" onClick={() => setMode(githubMode())}>
              <Github size={13} /> Use a GitHub account instead
            </button>
          </>
        )}

        {mode === 'start' && (
          <>
            <Button variant="primary" size="lg" block icon={Github} onClick={startDevice} loading={busy}>
              Sign in with GitHub
            </Button>
            <div style={{ margin: '14px 0' }}>
              <Toggle checked={remember} onChange={setRemember} label="Stay signed in on this device" />
            </div>
            <button type="button" className="st-btn" data-variant="ghost" data-size="sm" onClick={() => setMode('token')}>
              <KeyRound size={13} /> Use an access token instead
            </button>
            {google && (
              <button type="button" className="st-btn" data-variant="ghost" data-size="sm" onClick={() => setMode('google')}>
                <ArrowLeft size={13} /> Back to Google sign-in
              </button>
            )}
          </>
        )}

        {mode === 'device' && flow && (
          <>
            <p style={{ marginBottom: 0 }}>Enter this code on GitHub to finish signing in:</p>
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
              className="st-btn"
              data-variant="ghost"
              data-size="sm"
              onClick={() => {
                abort.current?.abort();
                setMode('start');
              }}
            >
              <ArrowLeft size={13} /> Cancel
            </button>
          </>
        )}

        {mode === 'token' && (
          <form onSubmit={useToken}>
            <Field label="GitHub access token" hint={`A fine-grained token for ${STUDIO.repo.owner}/${STUDIO.repo.name} with read & write access to Contents, Pull requests and Issues.`}>
              <input className="st-input st-mono" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" autoFocus />
            </Field>
            <a
              className="st-small"
              href={`https://github.com/settings/personal-access-tokens/new?name=Neoflix%20Studio&description=Edit%20neoflix.care&target_name=${encodeURIComponent(STUDIO.repo.owner)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--st-accent)' }}
            >
              Create a token on GitHub ↗
            </a>
            <div style={{ margin: '14px 0' }}>
              <Toggle checked={remember} onChange={setRemember} label="Stay signed in on this device" />
            </div>
            <Button variant="primary" size="lg" block type="submit" loading={busy} disabled={!token.trim()} onClick={useToken}>
              Sign in
            </Button>
            {(STUDIO.github.clientId || google) && (
              <button type="button" className="st-btn" data-variant="ghost" data-size="sm" style={{ marginTop: 10 }} onClick={() => setMode(STUDIO.github.clientId ? 'start' : 'google')}>
                <ArrowLeft size={13} /> Back
              </button>
            )}
          </form>
        )}

        {error && (
          <div className="st-banner" style={{ marginTop: 16, borderRadius: 8, border: 0, background: 'var(--st-danger-soft)' }}>
            <div className="st-banner-body">{error}</div>
          </div>
        )}
        {mode !== null && (
          <p className="st-row st-small st-muted" style={{ marginTop: 20, gap: 6, alignItems: 'flex-start' }}>
            <ShieldCheck size={14} style={{ flex: 'none', marginTop: 2 }} />
            {mode === 'google'
              ? 'No GitHub account needed. Your work is published under your name; your email address is never shown on the site or in its history. No cookies.'
              : 'Your token stays in this browser and is only ever sent to GitHub.'}
          </p>
        )}
      </div>
    </div>
  );
}
