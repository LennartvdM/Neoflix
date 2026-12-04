/**
 * googleSignIn.js — the browser half of "Sign in with Google" (the server
 * half, and the why, is server/gate.js; setup is in STUDIO.md).
 *
 * The round trip:
 *   1. startGoogleSignIn() makes a random verifier, keeps it in this tab's
 *      sessionStorage, and leaves for /studio-api/google/start carrying only
 *      its SHA-256 (the challenge) → Google → /studio-api/google/callback.
 *   2. The callback sends the tab back to
 *        /studio/#studio-signin=ok&handoff=…&c=<challenge>
 *      (or =error&reason=…). takeGoogleRedirect() reads that fragment
 *      before the router sees it and wipes it from the address bar.
 *   3. finishGoogleSignIn() posts the handoff with the verifier to
 *      /studio-api/google/session and gets the session back in the reply.
 *
 * So the session itself is never in a URL, and the return address is worth
 * nothing to anyone but this tab: without the verifier the two-minute
 * handoff can't be cashed in, and a sign-in started elsewhere can't be
 * slipped into this browser. No cookies anywhere.
 *
 * Two things make the trip feel like no trip at all. The page she was on
 * (the #/route) is remembered across it and put back, so signing in again
 * mid-work lands her on the same page. And someone this device has seen
 * before is named to Google (`hint`, lib/profile.js), which then skips its
 * account chooser.
 */
import { saveToken } from '../../core/backends/githubAuth.js';
import { saveProfile } from './profile.js';

const VERIFIER_KEY = 'neoflix-studio-google-verifier';
const CHALLENGE_KEY = 'neoflix-studio-google-challenge';
const RETURN_KEY = 'neoflix-studio-return';
const AVAILABLE_KEY = 'neoflix-studio-google';
export const GATE_API = '/studio-api/gate';
const ROUTE_RE = /^#\/[^\s]{0,400}$/;

/** A Studio session (from the gate) rather than a GitHub token. */
export const isGateSession = (token) => typeof token === 'string' && token.startsWith('nfs1.');

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/**
 * What this session says about itself: { email, name, since, cap, iat, exp }
 * (seconds), or null. Read without checking the signature (only the server
 * can), so it is for showing — "signed in until…" — never for deciding.
 */
export function sessionInfo(token) {
  if (!isGateSession(token)) return null;
  try {
    const body = token.slice(5).split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0))));
    return p && typeof p.exp === 'number' ? { email: p.email || null, name: p.name || null, since: p.since ?? null, cap: p.cap ?? null, iat: p.iat ?? null, exp: p.exp } : null;
  } catch {
    return null;
  }
}

/** Was Google sign-in set up here the last time we asked? Lets the door draw itself at once. */
export function googleLikely() {
  try {
    return localStorage.getItem(AVAILABLE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Is Google sign-in set up on this deployment? (false in dev and on any error) */
export async function googleAvailable() {
  let ok = false;
  try {
    const res = await fetch('/studio-api/google/config', { cache: 'no-store', headers: { accept: 'application/json' } });
    ok = res.ok && (await res.json())?.enabled === true;
  } catch {
    ok = false;
  }
  try {
    if (ok) localStorage.setItem(AVAILABLE_KEY, '1');
    else localStorage.removeItem(AVAILABLE_KEY);
  } catch {
    /* unavailable */
  }
  return ok;
}

/**
 * Leave for Google. `hint`: the account this device knows (skips Google's
 * chooser). `returnTo`: the #/route to come back to.
 */
export async function startGoogleSignIn({ remember = true, hint = null, returnTo = window.location.hash } = {}) {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  try {
    sessionStorage.setItem(VERIFIER_KEY, verifier);
    sessionStorage.setItem(CHALLENGE_KEY, challenge);
    if (ROUTE_RE.test(returnTo || '')) sessionStorage.setItem(RETURN_KEY, returnTo);
    else sessionStorage.removeItem(RETURN_KEY);
  } catch {
    throw new Error('This browser is blocking site storage, which signing in needs. Allow it for this site and try again.');
  }
  const q = new URLSearchParams({ c: challenge, r: remember ? '1' : '0' });
  if (hint && /^\d{6,40}$/.test(hint)) q.set('h', hint);
  window.location.assign(`/studio-api/google/start?${q}`);
}

// Fixed sentences only: nothing from the address bar is shown as-is, except
// an address the server named for a sign-in this very tab started.
const REASONS = {
  cancelled: () => 'Sign-in was cancelled on Google’s page.',
  'not-allowed': (email) => `${email || 'That Google account'} isn’t on the list of Studio editors. Ask the site’s developer to add it, or choose another account.`,
  unverified: () => 'Google hasn’t verified that account’s email address yet.',
  expired: () => 'That sign-in took too long. Please try again.',
  invalid: () => 'That sign-in link wasn’t valid. Please try again.',
  google: (_email, why) => (why ? `${Object.hasOwn(WHY, why) ? WHY[why] : WHY.other} (Google sign-in: ${why})` : 'Google didn’t complete the sign-in. Please try again in a moment.'),
  'not-configured': () => 'Google sign-in isn’t set up on this site yet.',
  window: () => 'That sign-in was started in another window or tab. Please start it again here.',
};
// What the server said went wrong between it and Google (gate.js `failed`).
// Mostly setup trouble, so most of these are for whoever set the Studio up.
const SETUP = 'That is a setup problem, not yours:';
const WHY = {
  other: `Google didn’t complete the sign-in. ${SETUP} the site’s developer will find the step that failed in the function log on Netlify.`,
  invalid_client: `Google didn’t accept the Studio’s client secret. ${SETUP} the site’s developer needs to copy the secret into Netlify again and redeploy.`,
  unauthorized_client: `Google doesn’t let the Studio’s client sign people in this way. ${SETUP} tell the site’s developer.`,
  redirect_uri_mismatch: `This address isn’t among the Google client’s redirect URIs. ${SETUP} tell the site’s developer.`,
  invalid_request: `Google found the Studio’s request incomplete. ${SETUP} tell the site’s developer.`,
  invalid_grant: 'Google had already used or expired this attempt. Please try again; if it keeps happening, tell the site’s developer.',
  unreachable: 'The Studio’s server couldn’t reach Google. Please try again in a moment.',
  wrong_audience: `Google answered for a different client than the one the Studio is set up with. ${SETUP} tell the site’s developer.`,
  stale_token: `Google’s answer had already expired when it arrived. ${SETUP} tell the site’s developer.`,
};
const WHY_RE = /^[a-z0-9_]{1,40}$/;
const sentence = (reason, email, why) => (Object.hasOwn(REASONS, reason) ? REASONS[reason] : REASONS.google)(email, why);
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}$/;

/**
 * Call once, before the app renders. → null (not a sign-in return),
 * { error } to show, or { handoff, verifier } for finishGoogleSignIn().
 */
export function takeGoogleRedirect(location = window.location) {
  if (!location.hash.startsWith('#studio-signin=')) return null;
  const p = new URLSearchParams(location.hash.slice(1));
  let verifier = null;
  let challenge = null;
  let route = '';
  try {
    verifier = sessionStorage.getItem(VERIFIER_KEY);
    challenge = sessionStorage.getItem(CHALLENGE_KEY);
    route = sessionStorage.getItem(RETURN_KEY) || '';
    sessionStorage.removeItem(VERIFIER_KEY);
    sessionStorage.removeItem(CHALLENGE_KEY);
    sessionStorage.removeItem(RETURN_KEY);
  } catch {
    /* unavailable */
  }
  // The fragment is gone from the address bar, and so is any query (the
  // Studio has none of its own; see gate.js `back`): the page she left is
  // back in it.
  window.history.replaceState(null, '', location.pathname + (ROUTE_RE.test(route) ? route : ''));
  const ours = !!challenge && p.get('c') === challenge;
  if (p.get('studio-signin') === 'ok') {
    if (!ours || !verifier || !p.get('handoff')) return { error: REASONS.window() };
    return { handoff: p.get('handoff'), verifier };
  }
  const email = ours && EMAIL_RE.test(p.get('email') || '') ? p.get('email') : null;
  // Like the address: the server's word for what went wrong is only shown to the tab that asked.
  const why = ours && WHY_RE.test(p.get('why') || '') ? p.get('why') : null;
  return { error: sentence(p.get('reason'), email, why) };
}

/** Trade the handoff for the session and keep it. → { ok: true, profile } or { error }. */
export async function finishGoogleSignIn({ handoff, verifier }) {
  let res;
  let data = null;
  try {
    res = await fetch('/studio-api/google/session', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ handoff, verifier }),
    });
    data = await res.json();
  } catch {
    return { error: 'The Studio couldn’t finish signing you in (no answer from the site). Please try again.' };
  }
  if (!res.ok || !isGateSession(data?.session)) return { error: sentence(data?.reason) };
  if (!saveToken(data.session, { remember: data.remember === true })) {
    return { error: 'This browser is blocking site storage, so the Studio can’t keep you signed in. Allow it for this site and try again.' };
  }
  return { ok: true, profile: saveProfile(data.profile, { remember: data.remember === true }) };
}
