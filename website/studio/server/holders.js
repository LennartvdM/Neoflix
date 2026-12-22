/**
 * holders.js (server) — what the server can truly check about who holds
 * this site, for the Studio's page "Who holds what". Reached only through
 * the gate (gate.js, /studio-api/holders), which lets in admins only.
 *
 * It says which settings are present, never what is in them. No secret,
 * token, client id or app id, and nobody's address, may be added to this
 * answer; test/holders.test.mjs looks for all of them.
 */

const account = (o) => {
  const login = o?.login || o?.slug;
  return login ? { login: String(login), type: o.type === 'Organization' ? 'organization' : o.type === 'User' ? 'person' : null } : null;
};

/** GitHub's 'github-authentication-token-expiration' ("2027-03-01 09:30:00 UTC") → ISO, or null. */
export function readExpiry(raw) {
  const m = /^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)\s*(UTC|Z|[+-]\d\d:?\d\d)?$/.exec(String(raw || '').trim());
  if (!m) return null;
  const zone = !m[3] || m[3] === 'UTC' || m[3] === 'Z' ? 'Z' : m[3].replace(/^([+-]\d\d):?(\d\d)$/, '$1:$2');
  const t = Date.parse(`${m[1]}T${m[2]}${zone}`);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/**
 * `github(path)` asks GitHub with the credential the Studio works with,
 * `app()` asks GitHub about the App itself; `accounts` is the store of
 * moderators, or null.
 */
export async function readHolders({ kind, repo, settings, onNetlify, admins, accounts, github, app, now }) {
  // Each question may fail on its own; the rest is still worth saying.
  const attempt = async (fn) => {
    try {
      return await fn();
    } catch {
      return { ok: false, status: null };
    }
  };

  const repository = await attempt(async () => {
    const res = await github(`/repos/${repo}`);
    if (!res.ok) return { ok: false, status: res.status };
    const r = await res.json();
    return { ok: true, name: String(r.full_name), owner: account(r.owner), private: !!r.private, expires: readExpiry(res.headers.get('github-authentication-token-expiration')) };
  });

  let credential = { kind, owner: null, expires: null };
  if (kind === 'app') {
    const a = await attempt(app);
    credential = { kind, owner: account(a?.owner), expires: null };
  } else if (kind === 'token') {
    const u = await attempt(async () => {
      const res = await github('/user');
      return res.ok ? await res.json() : null;
    });
    credential = { kind, owner: account(u), expires: repository.expires ?? null };
  }
  delete repository.expires;

  const list = accounts ? await attempt(() => accounts.read()) : null;
  return {
    at: new Date(now()).toISOString(),
    configured: repo,
    repository,
    credential,
    settings,
    onNetlify,
    admins,
    moderators: list?.moderators ? Object.keys(list.moderators).length : null,
  };
}
