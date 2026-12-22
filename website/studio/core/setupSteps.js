/**
 * setupSteps.js — the words and links of the guide at the door (Setup.jsx):
 * what to do for each step the server looks at (server/setup.js), with this
 * site's own values filled in. Pure.
 */

/** GitHub's own form for a new App, filled in: all that is left is to press Create. */
export function appForm({ name, studioUrl, organisation }) {
  const q = new URLSearchParams({
    name: name.slice(0, 34), // GitHub's limit
    description: `Saves what is edited in the ${name}.`,
    url: studioUrl,
    public: 'false',
    webhook_active: 'false',
    contents: 'write',
    pull_requests: 'write',
    issues: 'write',
    statuses: 'read',
    checks: 'read',
  });
  return `https://github.com/${organisation ? `organizations/${encodeURIComponent(organisation)}/` : ''}settings/apps/new?${q}`;
}

/** Where Google may send people back to: the address in use, and the site's own once that differs. */
export function returnAddresses(origin, siteUrl) {
  const own = siteUrl.replace(/^(https?:\/\/)www\./, '$1');
  const at = [origin];
  if (own !== origin && siteUrl !== origin && own.startsWith('https://')) at.push(own);
  return at.map((o) => `${o}/studio-api/google/callback`);
}

/** 48 random bytes as text, made in the browser that asks. */
export function newSecret(random = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  return btoa(String.fromCharCode(...random(48))).replace(/\+/g, '-').replace(/\//g, '_');
}

const MAY = { contents: 'Contents', pull_requests: 'Pull requests', issues: 'Issues', statuses: 'Commit statuses', checks: 'Checks' };

/** What a step's state means, for whoever is setting it up; null when there is nothing to say. */
export function sayState({ state, why, lacks = [] } = {}, repo) {
  if (state === 'unsure') return 'It is filled in, but there was no answer just now, so this couldn’t be tried out.';
  const said = {
    'no-secret': 'The client ID is there. The client secret isn’t yet.',
    'no-id': 'The client secret is there. The client ID isn’t yet.',
    'id-form': 'This isn’t a client ID: that ends in .apps.googleusercontent.com.',
    refused: 'Google doesn’t accept this client ID with this secret. Copy both again from the same client.',
    'no-key': 'The App ID is there. The private key isn’t yet.',
    'no-app-id': 'The private key is there. The App ID isn’t yet.',
    'key-unreadable': 'The private key can’t be read. Paste the whole file, with its first and last line.',
    'key-refused': 'GitHub doesn’t accept this private key for this App ID. Check that both are of the same App.',
    'not-installed': `The App works, but it isn’t installed on ${repo} yet.`,
    'may-not': `The App isn’t allowed enough yet: ${lacks.map((k) => MAY[k] || k).join(', ')}. After changing that, accept the new permissions where the App is installed.`,
    'token-refused': 'GitHub doesn’t accept the access token. It may have expired.',
    'no-repository': `The access token can’t reach ${repo}.`,
    'may-not-write': `The access token may read ${repo}, but not write to it.`,
    'no-address': 'There is something filled in, but no e-mail address in it.',
    'too-short': 'It is shorter than 32 characters.',
  };
  return said[why] || null;
}
