/**
 * SignIn.jsx — the hosted Studio's front door. GitHub device sign-in
 * (no secret, no callback), or a personal access token as a fallback.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Github, Copy, ExternalLink, KeyRound, ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import { startDeviceFlow, pollDeviceFlow } from '../../core/backends/githubAuth.js';
import { signInWithToken, useWs } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { Button, Spinner, Toggle, Field } from './ui.jsx';

export default function SignIn() {
  const bootError = useWs((s) => s.error);
  const [mode, setMode] = useState(STUDIO.github.clientId ? 'start' : 'token');
  const [flow, setFlow] = useState(null);
  const [error, setError] = useState(bootError);
  const [remember, setRemember] = useState(true);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const abort = useRef(null);

  useEffect(() => () => abort.current?.abort(), []);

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
          Write and publish {STUDIO.siteUrl.replace(/^https?:\/\//, '')}. Edits go to the site’s GitHub repository; nothing else stores your work.
        </p>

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
            {STUDIO.github.clientId && (
              <button type="button" className="st-btn" data-variant="ghost" data-size="sm" style={{ marginTop: 10 }} onClick={() => setMode('start')}>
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
        <p className="st-row st-small st-muted" style={{ marginTop: 20, gap: 6 }}>
          <ShieldCheck size={14} /> Your token stays in this browser and is only ever sent to GitHub.
        </p>
      </div>
    </div>
  );
}
