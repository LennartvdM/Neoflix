/**
 * googleSignIn.js — the browser half of "Sign in with Google" (the server
 * half, and the why, is server/gate.js; setup is in STUDIO.md).
 *
 * The round trip: startGoogleSignIn() remembers a random nonce in this
 * tab's sessionStorage and leaves for /studio-api/google/start → Google →
 * /studio-api/google/callback, which sends the tab back to
 *   /studio/#studio-signin=ok&session=…&n=<nonce>&r=1
 * (or =error&reason=…). takeGoogleRedirect() reads that fragment before the
 * router sees it, wipes it from the address bar and history, and stores the
 * session only if the nonce is the one this tab sent: a sign-in started
 * somewhere else can't be slipped into this browser. No cookies anywhere.
 */
import { saveToken } from '../../core/backends/githubAuth.js';

const NONCE_KEY = 'neoflix-studio-google-nonce';
export const GATE_API = '/studio-api/gate';

/** A Studio session (from the gate) rather than a GitHub token. */
export const isGateSession = (token) => typeof token === 'string' && token.startsWith('nfs1.');

/** Is Google sign-in set up on this deployment? (false in dev and on any error) */
export async function googleAvailable() {
  try {
    const res = await fetch('/studio-api/google/config', { cache: 'no-store', headers: { accept: 'application/json' } });
    if (!res.ok) return false;
    return (await res.json())?.enabled === true;
  } catch {
    return false;
  }
}

export function startGoogleSignIn({ remember = true } = {}) {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const nonce = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  try {
    sessionStorage.setItem(NONCE_KEY, nonce);
  } catch {
    /* storage blocked: the return trip will say so */
  }
  window.location.assign(`/studio-api/google/start?n=${nonce}&r=${remember ? 1 : 0}`);
}

const REASONS = {
  cancelled: () => 'Sign-in was cancelled on Google’s page.',
  'not-allowed': (email) => `${email || 'That Google account'} isn’t on the list of Studio editors. Ask the site’s developer to add it, or choose another account.`,
  unverified: () => 'Google hasn’t verified that account’s email address yet.',
  expired: () => 'That sign-in took too long. Please try again.',
  invalid: () => 'That sign-in link wasn’t valid. Please try again.',
  google: () => 'Google didn’t complete the sign-in. Please try again in a moment.',
  'not-configured': () => 'Google sign-in isn’t set up on this site yet.',
  window: () => 'That sign-in was started in another window or tab. Please start it again here.',
};

/**
 * Call once, before the app renders. → null (not a sign-in return),
 * { ok: true }, or { error: 'what to tell her' }.
 */
export function takeGoogleRedirect(location = window.location) {
  if (!location.hash.startsWith('#studio-signin=')) return null;
  const p = new URLSearchParams(location.hash.slice(1));
  // Out of the address bar and the history entry: the session is a credential.
  window.history.replaceState(null, '', location.pathname + location.search);
  let expected = null;
  try {
    expected = sessionStorage.getItem(NONCE_KEY);
    sessionStorage.removeItem(NONCE_KEY);
  } catch {
    /* unavailable */
  }
  if (p.get('studio-signin') === 'ok') {
    const session = p.get('session');
    if (!expected || p.get('n') !== expected || !isGateSession(session)) return { error: REASONS.window() };
    if (!saveToken(session, { remember: p.get('r') === '1' })) return { error: 'This browser is blocking site storage, so the Studio can’t keep you signed in. Allow it for this site and try again.' };
    return { ok: true };
  }
  return { error: (REASONS[p.get('reason')] || REASONS.google)(p.get('email')) };
}
