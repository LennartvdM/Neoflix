#!/usr/bin/env node
/**
 * moving-out.mjs — how far this site is on its way into its owner's hands.
 *
 *   node website/scripts/moving-out.mjs             check every step
 *   node website/scripts/moving-out.mjs --offline   only what this checkout can say
 *
 * It goes through the steps of MOVING-OUT.md, in the same order, and says
 * for each: done, not yet, or can't be checked from here. It only looks.
 * It changes nothing, and asks only GitHub, the site itself, and two
 * public registers (the domain register through rdap.org, DNS through
 * dns.google). With a GitHub token in GITHUB_TOKEN it can also see who has
 * access to the repository; the token is sent to GitHub only.
 *
 * What someone wrote in holders.config.js is repeated as written down, and
 * never makes a step "done".
 *
 * Needs Node 22 and git, no packages. Tested in studio/test/moving-out.test.mjs.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BLANK } from '../studio/core/blankSite.js';

const HERE = fileURLToPath(new URL('../../', import.meta.url));
const DAY = 86400000;

/** The steps, in the order of MOVING-OUT.md (the test compares the titles). */
export const STEPS = [
  ['accounts', 'Accounts of your own'],
  ['copy', 'A copy of everything'],
  ['domain', 'The domain'],
  ['hosting', 'The hosting'],
  ['admins', 'You as admin'],
  ['google', 'Google sign-in'],
  ['app', 'Your own GitHub App'],
  ['repository', 'The repository'],
  ['access', 'Taking back the keys'],
  ['alone', 'Standing on its own'],
];

const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const plainDay = (iso) => String(iso).slice(0, 10);

/** 'git@github.com:o/n.git', 'https://github.com/o/n' → 'o/n'; null for anything else. */
export function repoOfRemote(url) {
  const m = /github\.com[:/]+([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(String(url || '').trim());
  return m ? `${m[1]}/${m[2]}` : null;
}

/** done, unless something is still to do; 'cannot' when what is left can't be seen from here. */
export function verdict(lines) {
  if (lines.some((l) => l.is === 'todo')) return 'todo';
  if (lines.some((l) => l.is === 'cannot') || !lines.some((l) => l.is === 'done')) return 'cannot';
  return 'done';
}

/**
 * Look at the checkout in `root`. `site` and `holders` are its
 * site.config.js and holders.config.js; `fetch` is null offline.
 * → [{ id, title, state, lines: [{ is: 'done'|'todo'|'cannot'|'note', text }] }]
 */
export async function inspect({ root, site, holders, fetch = null, token = null, git, now = Date.now() }) {
  const lines = Object.fromEntries(STEPS.map(([id]) => [id, []]));
  const say = (id, is, text) => lines[id].push({ is, text });
  const owner = holders.OWNER_GITHUB || null;
  const configured = `${site.REPO.owner}/${site.REPO.name}`;
  const OFFLINE = 'Not looked at: this was run with --offline.';

  /** → { status, res } ; status 0 when nothing answered. */
  const ask = async (url, init = {}) => {
    try {
      // rdap.org turns away Node's own user agent.
      const res = await fetch(url, { signal: AbortSignal.timeout(15000), ...init, headers: { 'user-agent': 'moving-out', ...init.headers } });
      return { status: res.status, res };
    } catch {
      return { status: 0, res: null };
    }
  };
  const askJson = async (url, init) => {
    const { status, res } = await ask(url, init);
    return { status, res, data: res?.ok ? await res.json().catch(() => null) : null };
  };
  const github = (path) => askJson(`https://api.github.com${path}`, { headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) } });

  const writtenDown = (id, key, what) => {
    const s = holders.STATED?.[key];
    if (s && (s.holder === 'owner' || s.holder === 'other') && s.on) say(id, 'cannot', `Who holds ${what} can't be seen from here. holders.config.js says ${s.holder === 'owner' ? 'the owner does' : 'someone else does'}, written down on ${s.on}.`);
    else say(id, 'cannot', `Who holds ${what} can't be seen from here, and holders.config.js doesn't say (STATED.${key}).`);
  };

  // Everything that is asked over the network, at the same time.
  const base = site.SITE_URL;
  const [person, repo, home, signIn, rdap, ns, mx] = fetch
    ? await Promise.all([
        owner ? github(`/users/${encodeURIComponent(owner)}`) : null,
        github(`/repos/${configured}`),
        ask(`${base}/`),
        askJson(`${base}/studio-api/google/config`),
        askJson(`https://rdap.org/domain/${site.SITE_HOST}`),
        askJson(`https://dns.google/resolve?name=${site.SITE_HOST}&type=NS`),
        askJson(`https://dns.google/resolve?name=${site.SITE_HOST}&type=MX`),
      ])
    : [];

  // 1. accounts
  if (!owner) say('accounts', 'todo', 'Write your GitHub account in website/holders.config.js (OWNER_GITHUB). Without it nothing below can tell your account from someone else\'s.');
  else if (!fetch) say('accounts', 'cannot', `Your GitHub account is written down as ${owner}. ${OFFLINE}`);
  else if (person.data) say('accounts', 'done', `Your GitHub account ${person.data.login} exists (${person.data.type === 'Organization' ? 'an organisation' : 'a person\'s account'}).`);
  else if (person.status === 404) say('accounts', 'todo', `GitHub knows no account called ${owner} (OWNER_GITHUB in holders.config.js).`);
  else say('accounts', 'cannot', `GitHub wouldn't say whether the account ${owner} exists (${person.status || 'no connection'}). Try again later.`);
  say('accounts', 'cannot', 'Whether you have a Netlify, a Google and a registrar account, with two-step sign-in, only you can see.');

  // 2. a copy
  const shallow = git('rev-parse', '--is-shallow-repository');
  if (shallow === 'false') say('copy', 'done', `This checkout has the whole history: ${git('rev-list', '--count', 'HEAD')} versions, words and media included.`);
  else if (shallow === 'true') say('copy', 'todo', 'This checkout has only part of the history. Get the rest with: git fetch --unshallow');
  else say('copy', 'todo', 'This folder is not a git checkout, so it holds no history. Clone the repository instead of downloading it.');
  say('copy', 'cannot', 'Whether you kept the comments (GitHub) and the visitor numbers, diary and moderators (Netlify) can\'t be seen from here.');

  // 3. domain
  if (!fetch) say('domain', 'cannot', OFFLINE);
  else {
    if (home.status === 200) say('domain', 'done', `${base} answers.`);
    else say('domain', 'todo', `${base} doesn't answer as it should (${home.status || 'no connection'}). Is SITE_URL in site.config.js right?`);
    const d = rdap.data;
    if (d) {
      const name = d.entities?.find((e) => e.roles?.includes('registrar'))?.vcardArray?.[1]?.find((f) => f[0] === 'fn')?.[3];
      const ends = d.events?.find((e) => e.eventAction === 'expiration')?.eventDate;
      if (name) say('domain', 'note', `The domain is registered through ${name.replace(/\.$/, '')}. The register doesn't make public in whose name.`);
      if (ends) say('domain', Date.parse(ends) - now < 30 * DAY ? 'todo' : 'note', `It is paid for until ${plainDay(ends)}.${Date.parse(ends) - now < 30 * DAY ? ' Renew it before moving anything.' : ''}`);
    } else say('domain', 'cannot', 'The domain register gave no answer, so the registrar and end date aren\'t known.');
    const mail = (mx.data?.Answer || []).filter((a) => a.type === 15).map((a) => String(a.data).split(' ').pop().replace(/\.$/, '')).filter(Boolean); // '0 .' says: no mail here
    if (mail.length) say('domain', 'note', `Mail for the domain goes to ${mail.join(', ')}. That is an account of its own; keep those DNS records when anything about the domain changes.`);
  }
  writtenDown('domain', 'domain', 'the account at the registrar');

  // 4. hosting
  if (!fetch) say('hosting', 'cannot', OFFLINE);
  else {
    const h = home.res?.headers;
    const netlify = !!h && (/netlify/i.test(h.get('server') || '') || /netlify/i.test(h.get('cache-status') || '') || !!h.get('x-nf-request-id'));
    if (netlify) say('hosting', 'note', 'The site is served by Netlify.');
    else if (home.status) say('hosting', 'note', 'The site doesn\'t look like it is served by Netlify.');
    const servers = (ns.data?.Answer || []).filter((a) => a.type === 2).map((a) => String(a.data).toLowerCase());
    // Netlify DNS hands out name servers of NS1 (dns1.p01.nsone.net), which others may use too.
    if (servers.some((s) => s.includes('nsone.net'))) say('hosting', 'note', 'The domain\'s name servers are of the kind Netlify DNS uses. If the domain is listed under Domains at Netlify, transfer it as well as the project.');
  }
  writtenDown('hosting', 'hosting', 'the Netlify account');

  // 5. admins, 6. google
  if (!fetch) {
    say('admins', 'cannot', OFFLINE);
    say('google', 'cannot', OFFLINE);
  } else if (typeof signIn.data?.enabled === 'boolean') {
    const on = signIn.data.enabled;
    say('google', on ? 'done' : 'todo', on ? 'Signing in with Google is set up at Netlify and complete.' : `Signing in with Google isn't complete at Netlify. Missing: ${(signIn.data.missing || []).join('; ')}.`);
  } else say('google', 'cannot', `The Studio's server didn't answer at ${base}/studio-api/google/config (${signIn.status || 'no connection'}).`);
  say('admins', 'cannot', 'Who the admins are is only shown inside the Studio, under Settings, People. Sign in there yourself: if you see People, you are one.');
  writtenDown('google', 'google', 'the Google project');

  // 7. app
  say('app', 'cannot', 'Whose GitHub App or token the Studio works with is only shown to admins: open "Who holds what" in the Studio.');

  // 8. repository
  const remote = repoOfRemote(git('remote', 'get-url', 'origin'));
  let actual = null;
  if (!fetch) say('repository', 'cannot', OFFLINE);
  else if (repo.data) {
    actual = repo.data.full_name;
    const who = repo.data.owner.login;
    if (!owner) say('repository', 'cannot', `${actual} belongs to the GitHub account ${who}. Whether that is yours isn't written down (OWNER_GITHUB).`);
    else if (same(who, owner)) say('repository', 'done', `${actual} belongs to ${who}, written down as your account.`);
    else say('repository', 'todo', `${actual} still belongs to ${who}, not to ${owner}.`);
    if (same(actual, configured)) say('repository', 'done', 'site.config.js names it by its present address.');
    else say('repository', 'todo', `site.config.js (REPO) still says ${configured}; it is now ${actual}.`);
  } else if (repo.status === 404) say('repository', token ? 'todo' : 'cannot', `GitHub shows no repository ${configured} (REPO in site.config.js). ${token ? 'It isn\'t there, or this token may not see it.' : 'It isn\'t there, or it is private: run this again with a GitHub token in GITHUB_TOKEN.'}`);
  else say('repository', 'cannot', `GitHub wouldn't say whose ${configured} is (${repo.status || 'no connection'}). Try again later.`);
  if (!remote) say('repository', 'note', 'This checkout isn\'t connected to a repository at GitHub (git remote "origin").');
  else if (!same(remote, actual || configured)) say('repository', 'todo', `This checkout still points at ${remote}. Change it with: git remote set-url origin https://github.com/${actual || configured}.git`);

  // 9. access
  if (repo?.data && token) {
    const people = await github(`/repos/${actual}/collaborators?per_page=100`);
    if (Array.isArray(people.data)) {
      const others = people.data.map((p) => p.login).filter((l) => !same(l, repo.data.owner.login));
      if (others.length) say('access', 'cannot', `Besides ${repo.data.owner.login}, these accounts can get into the repository: ${others.join(', ')}. Whether each still should is for you to say.`);
      else say('access', 'done', `Nobody but ${repo.data.owner.login} can get into the repository.`);
    } else say('access', 'cannot', `This token may not see who has access to the repository (GitHub answered ${people.status || 'nothing'}).`);
  } else say('access', 'cannot', 'Who else has access to the repository is only shown with a GitHub token in GITHUB_TOKEN, or at GitHub under Settings, Collaborators.');
  say('access', 'cannot', 'Whether the old keys and secrets are gone, and who is in your Netlify team and Google project, can\'t be seen from here.');

  // 10. alone
  for (const [is, text] of standsAlone(root)) say('alone', is, text);

  return STEPS.map(([id, title]) => ({ id, title, state: verdict(lines[id]), lines: lines[id] }));
}

/** Can the site be built from this checkout with public packages only? */
export function standsAlone(root) {
  const out = [];
  let lock = null;
  try {
    lock = JSON.parse(readFileSync(join(root, 'website/package-lock.json'), 'utf8'));
  } catch {
    out.push(['todo', 'website/package-lock.json is missing or unreadable, so the build can\'t fetch its packages.']);
  }
  if (lock) {
    const from = Object.entries(lock.packages || {}).filter(([k]) => k);
    const odd = from.filter(([, p]) => p.link || !String(p.resolved || '').startsWith('https://registry.npmjs.org/')).filter(([, p]) => !p.inBundle);
    if (odd.length) out.push(['todo', `These packages don't come from the public npm registry: ${odd.map(([k]) => k.replace(/^.*node_modules\//, '')).join(', ')}.`]);
    else out.push(['done', `All ${from.length} packages the build needs come from the public npm registry.`]);
  }
  if (existsSync(join(root, '.gitmodules'))) out.push(['todo', 'The repository leans on another repository (.gitmodules).']);
  else out.push(['done', 'The repository leans on no other repository.']);

  const dir = join(root, '.github/workflows');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)) : [];
  const secrets = new Set();
  for (const f of files) for (const m of readFileSync(join(dir, f), 'utf8').matchAll(/secrets\.([A-Za-z0-9_]+)/g)) if (m[1] !== 'GITHUB_TOKEN') secrets.add(m[1]);
  if (secrets.size) out.push(['cannot', `The checks at GitHub use secrets (${[...secrets].join(', ')}). Whose they are can't be seen from here.`]);

  let toml = '';
  try {
    toml = readFileSync(join(root, 'netlify.toml'), 'utf8');
  } catch {
    out.push(['todo', 'netlify.toml is missing: Netlify won\'t know how to build the site.']);
  }
  // What may be shown in a frame is the same on every site; what counts is what this one shows.
  const pages = ['pages', 'shared', 'App.jsx'].map((p) => join(root, 'website', p)).filter(existsSync).flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p, { recursive: true }).map((f) => join(p, String(f))) : [p])).filter((f) => /\.jsx?$/.test(f));
  const shows = (host) => pages.some((f) => readFileSync(f, 'utf8').includes(host));
  const frames = [...((/frame-src ([^;"]*)/.exec(toml) || [])[1] || '').matchAll(/https:\/\/([^\s'"]+)/g)].map((m) => m[1]).filter(shows);
  if (frames.length) out.push(['cannot', `The site shows something kept elsewhere: ${frames.join(', ')}. It isn't in the repository, and whose account it is in can't be seen from here.`]);

  const licence = ['LICENSE', 'LICENCE', 'LICENSE.md', 'LICENCE.md', 'LICENSE.txt'].some((f) => existsSync(join(root, f)));
  if (!licence) out.push(['note', 'The repository has no licence. For the Studio\'s code that is still to be decided.']);
  out.push(['note', 'The proof is a build: bash build.sh']);
  return out;
}

const MARK = { done: 'done', todo: 'not yet', cannot: 'can\'t be checked from here' };

export function report(steps) {
  const out = [];
  steps.forEach((s, i) => {
    const partly = s.state === 'cannot' && s.lines.some((l) => l.is === 'done');
    out.push(`${i + 1}. ${s.title}: ${partly ? 'partly done, the rest can\'t be checked from here' : MARK[s.state]}`);
    for (const l of s.lines) out.push(`   ${{ done: '[x]', todo: '[ ]', cannot: '[?]', note: ' - ' }[l.is]} ${l.text}`);
    out.push('');
  });
  const n = (state) => steps.filter((s) => s.state === state).length;
  out.push(`${n('done')} done, ${n('todo')} not yet, ${n('cannot')} can't be checked from here. MOVING-OUT.md says what to do at each step.`);
  return out.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => a !== '--offline');
  if (unknown.length) {
    console.error(`Unknown option: ${unknown.join(' ')}\nUse: node website/scripts/moving-out.mjs [--offline]`);
    process.exit(2);
  }
  const load = (f) => import(pathToFileURL(join(HERE, 'website', f)).href);
  const git = (...a) => {
    try {
      return execFileSync('git', ['-C', HERE, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      return '';
    }
  };
  // A site that never wrote these down gets them from its host (fill-in.mjs).
  const site = { ...(await load('site.config.js')) };
  if (site.SITE_URL === BLANK.url) {
    console.error('Write the address of the site in website/site.config.js first (SITE_URL). Then run this again.');
    process.exit(2);
  }
  const [owner, name] = (repoOfRemote(git('remote', 'get-url', 'origin')) || '').split('/');
  if (name && site.REPO.owner === BLANK.repo.owner && site.REPO.name === BLANK.repo.name) site.REPO = { owner, name };
  const steps = await inspect({
    root: HERE,
    site,
    holders: await load('holders.config.js'),
    fetch: args.includes('--offline') ? null : globalThis.fetch,
    token: process.env.GITHUB_TOKEN || process.env.GH_TOKEN || null,
    git,
  });
  console.log(report(steps));
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main();
