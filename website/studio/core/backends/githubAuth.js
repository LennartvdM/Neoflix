/**
 * githubAuth.js — signing in to the hosted Studio with GitHub.
 *
 * Uses GitHub's OAuth *device flow*, the one built for apps that can't keep
 * a client secret (a static site can't): the Studio asks GitHub for a short
 * code, shows it, the owner types it at github.com/login/device and
 * approves, and meanwhile the Studio polls until GitHub hands over a token.
 * No secret, no callback URL, no server of our own.
 *
 * github.com's /login endpoints don't send CORS headers, so both calls go
 * through the same-origin proxy /studio-api/github-login/* (see
 * netlify.toml), which forwards to https://github.com/login/*.
 *
 *   const flow = await startDeviceFlow({ clientId });
 *   show(flow.userCode, flow.verificationUri);
 *   const token = await pollDeviceFlow({ clientId, ...flow, signal });
 *   saveToken(token, { remember });
 *
 * The OAuth App must have "Enable Device Flow" ticked in its GitHub
 * settings. The token's scope is `repo` by default (commit, PRs, issues).
 */

import { StudioError } from './contract.js';

const DEFAULT_LOGIN_BASE = '/studio-api/github-login';
const DEVICE_GRANT = 'urn:ietf:params:oauth:grant-type:device_code';
const TOKEN_KEY = 'neoflix-studio-token';
const MAX_NETWORK_RETRIES = 3; // consecutive failed polls tolerated (flaky mobile networks)

const defaultFetch = (...args) => globalThis.fetch(...args);

/** setTimeout as a promise that rejects as soon as `signal` aborts. */
function defaultSleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortReason(signal));
    const t = setTimeout(() => {
      signal?.removeEventListener?.('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(t);
      reject(abortReason(signal));
    }
    signal?.addEventListener?.('abort', onAbort, { once: true });
  });
}

function abortReason(signal) {
  return signal.reason ?? new DOMException('The sign-in was cancelled.', 'AbortError');
}

/** POST a form to github.com/login/* (via the proxy) and parse the JSON reply. */
async function postForm(fetchFn, url, fields, signal) {
  let res;
  try {
    res = await fetchFn(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(fields).toString(),
      signal,
      cache: 'no-store',
    });
  } catch (err) {
    if (signal?.aborted) throw abortReason(signal);
    throw new StudioError('network', `Could not reach GitHub to sign in: ${err?.message || err}`, { cause: err });
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON (an HTML error page from a proxy, say) */
  }
  if (!res.ok) {
    const code = res.status === 401 || res.status === 403 ? 'auth' : res.status === 404 ? 'not-found' : res.status >= 500 ? 'network' : 'unknown';
    throw new StudioError(code, `GitHub sign-in failed (${res.status})${data?.error_description ? `: ${data.error_description}` : ''}`, { status: res.status, github: data });
  }
  return data || {};
}

/** Human wording for the OAuth error codes GitHub returns (with HTTP 200). */
const OAUTH_ERRORS = {
  expired_token: 'The sign-in code expired before it was approved. Start again to get a new code.',
  access_denied: 'Sign-in was cancelled on GitHub.',
  incorrect_client_credentials: 'The Studio’s GitHub app id is wrong (incorrect client_id).',
  device_flow_disabled: 'Device sign-in is not enabled for the Studio’s GitHub app.',
  unauthorized_client: 'The Studio’s GitHub app is not allowed to use device sign-in.',
  incorrect_device_code: 'GitHub did not recognise this sign-in attempt. Start again.',
  unsupported_grant_type: 'GitHub rejected the sign-in request (unsupported grant type).',
};

function oauthError(data) {
  return new StudioError('auth', OAUTH_ERRORS[data.error] || data.error_description || `GitHub sign-in failed: ${data.error}`, { github: data });
}

/**
 * Step 1: ask GitHub for a device code and the short code to show the user.
 * → { deviceCode, userCode, verificationUri, interval (seconds), expiresIn (seconds) }
 */
export async function startDeviceFlow({ clientId, scope = 'repo', loginBase = DEFAULT_LOGIN_BASE, fetch = defaultFetch } = {}) {
  if (!clientId) throw new StudioError('invalid', 'startDeviceFlow needs the GitHub OAuth app’s client id.');
  const data = await postForm(fetch, `${String(loginBase).replace(/\/+$/, '')}/device/code`, { client_id: clientId, scope });
  if (data.error) throw oauthError(data);
  return {
    deviceCode: data.device_code,
    userCode: data.user_code,
    verificationUri: data.verification_uri,
    interval: Number(data.interval) || 5,
    expiresIn: Number(data.expires_in) || 900,
  };
}

/**
 * Step 2: poll until the user approves (→ the access token string), declines
 * or lets the code expire (→ StudioError('auth')). Abort with `signal` when
 * the user closes the sign-in dialog; the promise then rejects with the
 * signal's reason (an AbortError).
 *
 * `sleep(ms, signal)` is injectable so tests needn't wait for real seconds.
 */
export async function pollDeviceFlow({
  clientId,
  deviceCode,
  interval = 5,
  loginBase = DEFAULT_LOGIN_BASE,
  fetch = defaultFetch,
  signal,
  sleep = defaultSleep,
} = {}) {
  if (!clientId || !deviceCode) throw new StudioError('invalid', 'pollDeviceFlow needs clientId and deviceCode.');
  const url = `${String(loginBase).replace(/\/+$/, '')}/oauth/access_token`;
  let wait = Math.max(1, Number(interval) || 5);
  let networkFailures = 0;

  for (;;) {
    if (signal?.aborted) throw abortReason(signal);
    // GitHub wants `interval` seconds between polls, including before the first.
    await sleep(wait * 1000, signal);
    if (signal?.aborted) throw abortReason(signal);

    let data;
    try {
      data = await postForm(fetch, url, { client_id: clientId, device_code: deviceCode, grant_type: DEVICE_GRANT }, signal);
      networkFailures = 0;
    } catch (err) {
      if (err instanceof StudioError && err.code === 'network' && ++networkFailures < MAX_NETWORK_RETRIES) continue;
      throw err;
    }

    if (data.access_token) return data.access_token;
    switch (data.error) {
      case 'authorization_pending':
        continue;
      case 'slow_down':
        // GitHub adds 5 s to the required interval and usually says so.
        wait = Math.max(wait + 5, Number(data.interval) || 0);
        continue;
      default:
        throw oauthError(data.error ? data : { error: 'unknown', error_description: 'GitHub returned neither a token nor an error.' });
    }
  }
}

// =============================================================================
// token storage
//
// sessionStorage by default (gone when the tab closes); localStorage when the
// user ticks "remember me". Storage can be missing or throw (private mode,
// blocked site data, sandboxed iframes), so every access is guarded and the
// Studio simply asks for a sign-in again.
// =============================================================================

function storage(kind) {
  try {
    return globalThis[kind] || null;
  } catch {
    return null;
  }
}

function remove(kind) {
  try {
    storage(kind)?.removeItem(TOKEN_KEY);
  } catch {
    /* unavailable */
  }
}

/** Returns true when the token was stored, false when storage is unavailable. */
export function saveToken(token, { remember = false } = {}) {
  const keep = remember ? 'localStorage' : 'sessionStorage';
  const drop = remember ? 'sessionStorage' : 'localStorage';
  remove(drop); // one copy only, so "forget me" really forgets
  try {
    const s = storage(keep);
    if (!s) return false;
    s.setItem(TOKEN_KEY, token);
    return true;
  } catch {
    return false;
  }
}

/** Is the stored token a remembered one ("Stay signed in"), rather than this tab's? */
export function isRemembered() {
  try {
    return !storage('sessionStorage')?.getItem(TOKEN_KEY) && !!storage('localStorage')?.getItem(TOKEN_KEY);
  } catch {
    return false;
  }
}

/** The stored token (this tab's first, then a remembered one), or null. */
export function loadToken() {
  for (const kind of ['sessionStorage', 'localStorage']) {
    try {
      const v = storage(kind)?.getItem(TOKEN_KEY);
      if (v) return v;
    } catch {
      /* unavailable */
    }
  }
  return null;
}

/** Swap in a renewed token wherever the current one is kept (same "remember" choice). */
export function replaceToken(token) {
  let remembered = false;
  try {
    remembered = !!storage('localStorage')?.getItem(TOKEN_KEY) && !storage('sessionStorage')?.getItem(TOKEN_KEY);
  } catch {
    /* unavailable */
  }
  return saveToken(token, { remember: remembered });
}

export function clearToken() {
  remove('sessionStorage');
  remove('localStorage');
}
