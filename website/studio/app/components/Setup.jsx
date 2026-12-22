/**
 * Setup.jsx — the Studio's door while nobody can sign in yet: how to set
 * that up, one step open at a time, with this site's own values to copy.
 * The server tries out each step (server/setup.js) and it ticks itself off.
 * Nothing is typed or kept here: the values go to Netlify, by hand.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, Check, Copy, KeyRound, RefreshCw } from 'lucide-react';
import { appForm, newSecret, returnAddresses, sayState } from '../../core/setupSteps.js';
import { studioName } from '../../core/blankSite.js';
import { STUDIO } from '../config.js';
import { Button } from './ui.jsx';
import '../styles/setup.css';

const REPO = `${STUDIO.repo.owner}/${STUDIO.repo.name}`;
const NAME = studioName(STUDIO);
const ORDER = ['google', 'github', 'admins', 'secret'];

export async function readSetup() {
  try {
    const res = await fetch('/studio-api/google/setup', { cache: 'no-store', headers: { accept: 'application/json' } });
    const body = res.ok ? await res.json() : null;
    return body?.steps ? body : null;
  } catch {
    return null;
  }
}

function CopyValue({ children, secret }) {
  const [copied, setCopied] = useState(false);
  const value = String(children);
  return (
    <button
      type="button"
      className="st-setup-copy"
      aria-label={`Copy ${secret ? 'the secret' : value}`}
      onClick={() =>
        navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        })
      }
    >
      <code>{value}</code>
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

const Out = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <ArrowUpRight size={13} />
  </a>
);

function GoogleStep() {
  const backTo = returnAddresses(window.location.origin, STUDIO.siteUrl);
  return (
    <ol>
      <li>
        At <Out href="https://console.cloud.google.com/auth/overview">Google Cloud</Out>, make a project and choose <em>Get started</em>. Give it the name “{NAME}”, and <em>External</em> as its audience.
      </li>
      <li>
        Under <Out href="https://console.cloud.google.com/auth/audience">Audience</Out>, choose <em>Publish app</em>. Otherwise only people on Google’s test list get in.
      </li>
      <li>
        Under <Out href="https://console.cloud.google.com/auth/clients">Clients</Out>, create one of the type <em>Web application</em>, with {backTo.length > 1 ? 'these as its authorised redirect addresses' : 'this as its authorised redirect address'}:
        {backTo.map((a) => (
          <CopyValue key={a}>{a}</CopyValue>
        ))}
      </li>
      <li>
        Google shows a client ID and a client secret, the secret only once. Put them in Netlify as
        <CopyValue>STUDIO_GOOGLE_CLIENT_ID</CopyValue>
        <CopyValue>STUDIO_GOOGLE_CLIENT_SECRET</CopyValue>
      </li>
    </ol>
  );
}

function GitHubStep() {
  const form = { name: NAME, studioUrl: `${STUDIO.siteUrl}/studio/` };
  return (
    <ol>
      <li>
        Open <Out href={appForm(form)}>GitHub’s form, filled in for this site</Out> and choose <em>Create GitHub App</em>. Is {STUDIO.repo.owner} an organisation? Then use <Out href={appForm({ ...form, organisation: STUDIO.repo.owner })}>this one</Out>.
      </li>
      <li>
        On the next page, copy the <em>App ID</em>, and choose <em>Generate a private key</em>: a file downloads. Put them in Netlify as
        <CopyValue>STUDIO_GITHUB_APP_ID</CopyValue>
        <CopyValue>STUDIO_GITHUB_APP_PRIVATE_KEY</CopyValue>
        The key is everything in the file, with its first and last line.
      </li>
      <li>
        In the App’s menu, choose <em>Install App</em>, and give it only {REPO}.
      </li>
    </ol>
  );
}

function AdminsStep() {
  return (
    <>
      <p>
        The Google addresses of the site’s admins, with their names. They can invite others from the Studio. More than one? Put a comma between them.
      </p>
      <CopyValue>STUDIO_EDITORS</CopyValue>
      <p className="st-setup-example">Jane Smith &lt;jane@example.com&gt;</p>
    </>
  );
}

function SecretStep() {
  const [secret, setSecret] = useState(null);
  return (
    <>
      <p>A long random text the Studio signs its sessions with. You never need it again, so there is no need to keep it.</p>
      <CopyValue>STUDIO_SESSION_SECRET</CopyValue>
      {secret ? <CopyValue secret>{secret}</CopyValue> : <Button icon={KeyRound} onClick={() => setSecret(newSecret())}>Make one</Button>}
    </>
  );
}

const STEPS = {
  google: { title: 'Signing in with Google', Body: GoogleStep },
  github: { title: 'Saving to GitHub', Body: GitHubStep },
  admins: { title: 'Who the admins are', Body: AdminsStep },
  secret: { title: 'A secret of its own', Body: SecretStep },
};

/** `first`: what readSetup() said; `onReady` when signing in works. */
export default function Setup({ first, onReady }) {
  const [now, setNow] = useState(first);
  const [busy, setBusy] = useState(false);
  const next = (s) => ORDER.find((k) => s?.steps[k].state !== 'done') || null;
  const [open, setOpen] = useState(() => next(first));
  const was = useRef(first);

  const look = useCallback(async () => {
    setBusy(true);
    const s = await readSetup();
    setBusy(false);
    if (!s) return;
    // The step that was open is done now: open the next.
    const before = was.current;
    was.current = s;
    setOpen((o) => (o && s.steps[o].state === 'done' && before.steps[o].state !== 'done' ? next(s) : o));
    setNow(s);
  }, []);

  // Back from Netlify, Google or GitHub: look again.
  useEffect(() => {
    const on = () => document.visibilityState === 'visible' && look();
    document.addEventListener('visibilitychange', on);
    const id = setInterval(on, 30000);
    return () => {
      document.removeEventListener('visibilitychange', on);
      clearInterval(id);
    };
  }, [look]);

  // Someone who can't be reached just now ('unsure') is no reason to keep the door shut.
  const ready = now.enabled && ORDER.every((k) => ['done', 'unsure'].includes(now.steps[k].state));
  const settings = `https://app.netlify.com/${now.project ? `projects/${encodeURIComponent(now.project)}/configuration/env` : ''}`;

  return (
    <div className="st-door-body st-setup">
      {ready ? (
        <p className="st-setup-ready" role="status">
          <Check size={16} /> {next(now) ? 'Everything is filled in.' : 'Everything works.'} An admin can sign in now.
        </p>
      ) : (
        <p className="st-setup-intro">
          Every value goes in Netlify, under <Out href={settings}>Environment variables</Out>. Mark it as secret where Netlify asks. Then choose <em>Trigger deploy</em> under <em>Deploys</em>: a value only counts after a deploy.
        </p>
      )}
      <ol className="st-setup-steps">
        {ORDER.map((k, i) => {
          const { title, Body } = STEPS[k];
          const step = now.steps[k];
          const done = step.state === 'done';
          const said = sayState(step, REPO);
          return (
            <li key={k} data-state={step.state}>
              <button type="button" aria-expanded={open === k} onClick={() => setOpen((o) => (o === k ? null : k))}>
                <span className="st-start-mark">{done ? <Check size={14} aria-label="Done" /> : step.state === 'wrong' ? <AlertCircle size={14} aria-label="Needs a look" /> : i + 1}</span>
                {title}
              </button>
              {said && (
                <p className="st-setup-said" role="status">
                  {said}
                </p>
              )}
              {open === k && (
                <div className="st-setup-how">
                  <Body />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {ready ? (
        <Button variant="primary" size="lg" block onClick={onReady}>
          Go to sign in
        </Button>
      ) : (
        <div className="st-setup-look">
          <Button icon={RefreshCw} onClick={look} loading={busy}>
            Look again
          </Button>
          <span>It looks by itself when you come back to this page.</span>
        </div>
      )}
    </div>
  );
}
