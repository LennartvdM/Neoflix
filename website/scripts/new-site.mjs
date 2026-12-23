#!/usr/bin/env node
/**
 * new-site.mjs — a new site, ready to build: the shared code (the Studio,
 * the toolbox, the build) and the files of starter/, which are the new
 * site's own from then on. Which is which: lib/site-files.mjs.
 *
 *   node website/scripts/new-site.mjs --to ../my-site \
 *     --name "My site" --url https://my-site.org \
 *     --email hello@my-site.org --repo my-account/my-site --lang nl
 *
 * Only --to is needed. Without --url and --repo the site takes those from
 * Netlify when it is built there (fill-in.mjs), and the name and the contact
 * address are the first thing the Studio asks for. It writes in that one folder, which has to be
 * new or empty, and changes nothing anywhere else.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO } from '../site.config.js';
import { isShared } from './lib/site-files.mjs';
import { RECORD, blobId, serializeRecord } from './lib/update-plan.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const stop = (message) => {
  console.error(`[new-site] ${message}`);
  process.exit(1);
};

const FLAGS = ['to', 'name', 'url', 'email', 'repo', 'lang'];
const given = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const flag = process.argv[i].replace(/^--/, '');
  const value = process.argv[i + 1];
  if (!FLAGS.includes(flag) || value === undefined) stop(`usage: --to <folder> [--name …] [--url https://…] [--email …] [--repo account/name] [--lang en|nl]`);
  given[flag] = value;
}
if (!given.to) stop('say where: --to <folder>');
if (given.url && !/^https:\/\/[^/\s]+$/.test(given.url)) stop('--url is the address alone: https://my-site.org');
if (given.repo && !/^[\w.-]+\/[\w.-]+$/.test(given.repo)) stop('--repo is account/name');

if (given.lang && given.lang !== 'en' && !existsSync(path.join(ROOT, `website/shared/languages/${given.lang}.js`))) stop('--lang is en or nl');

const to = path.resolve(given.to);
if (!path.relative(ROOT, to).startsWith('..')) stop('the new site goes outside this repository');
if (existsSync(to) && readdirSync(to).length) stop(`${to} is not empty`);

if (!existsSync(path.join(ROOT, 'website/node_modules'))) stop('first run: cd website && npm install');

// What git knows about, plus new files not committed yet.
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 })
  .split('\0')
  .filter((f) => f && existsSync(path.join(ROOT, f)));
const copy = (from, rel) => {
  mkdirSync(path.dirname(path.join(to, rel)), { recursive: true });
  cpSync(path.join(ROOT, from), path.join(to, rel));
};
const shared = files.filter(isShared);
const own = files.filter((f) => f.startsWith('starter/')).map((f) => f.slice('starter/'.length));
for (const f of shared) copy(f, f);
for (const f of own) copy(`starter/${f}`, f);

const { setField } = await import('../studio/core/jsfields.js');
const { examplesIn, putPage, putWords } = await import('../studio/core/exampleWords.js');
const config = path.join(to, 'website/site.config.js');
let text = readFileSync(config, 'utf8');
const [account, repo] = (given.repo || '').split('/');
for (const [at, value] of [['SITE_NAME', given.name], ['SITE_URL', given.url], ['CONTACT_EMAIL', given.email], ['SITE_LANG', given.lang], ['REPO.owner', account], ['REPO.name', repo]]) {
  if (value) text = setField(text, at, value);
}
writeFileSync(config, text);

// The example texts in the site's language too.
if (given.lang && given.lang !== 'en') {
  const map = examplesIn(given.lang);
  const { SITE_PAGES } = await import('../../starter/website/site.pages.js');
  const change = (rel, put) => writeFileSync(path.join(to, rel), put(readFileSync(path.join(to, rel), 'utf8')));
  for (const [rel, { names }] of SITE_PAGES.flatMap((p) => Object.entries(p.files))) change(rel, (s) => putWords(s, names, map).text);
  change('docs-content/README.md', (s) => putPage(s, map).text);
  change('docs-content/SUMMARY.md', (s) => s.replace(/(?<=\[)[^\]]+(?=\]\(README\.md\))/, (title) => map.get(title) || title));
}

// What the site was given, so that update.mjs can tell later what the site
// changed itself and what is new here.
const record = {
  from: `https://github.com/${REPO.owner}/${REPO.name}`,
  version: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
  files: Object.fromEntries(shared.map((f) => [f, blobId(readFileSync(path.join(ROOT, f)))])),
  starter: own,
};
writeFileSync(path.join(to, RECORD), serializeRecord(record));

console.log(`[new-site] ${to}: ${shared.length} shared files, ${own.length} of its own`);
const open = [['name', '--name'], ['url', '--url'], ['email', '--email'], ['repo', '--repo']].filter(([k]) => !given[k]).map(([, f]) => f);
if (open.length) console.log(`[new-site] left open: ${open.join(', ')}. Netlify fills in the address and the repository, the Studio asks for the rest.`);
console.log(`[new-site] Next: put ${to} in a repository of its own at GitHub, and follow its README.md. It says how the site gets online; the Studio takes it from there.`);
