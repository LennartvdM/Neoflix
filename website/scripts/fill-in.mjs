#!/usr/bin/env node
/**
 * fill-in.mjs — the address and the repository of a site that hasn't
 * written them down, taken from the host that builds it.
 *
 * A new site starts with stand-ins in site.config.js (studio/core/blankSite.js).
 * Netlify tells every build which repository it is for and at which address
 * the site is, so nobody has to type those before the Studio works. They are
 * filled in for this build only: the file in the repository stays as it is,
 * and a site that moves to another address or repository follows by itself.
 *
 * What a site did write down is never touched. Anywhere but on Netlify this
 * does nothing. build.sh runs it first.
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BLANK } from '../studio/core/blankSite.js';
import { getField, setField } from '../studio/core/jsfields.js';
import { repoOfRemote } from './moving-out.mjs';

/** → { text, filled: ['SITE_URL', …], missing: ['REPO'] } */
export function fillIn(text, env) {
  const out = { text, filled: [], missing: [] };
  if (env.NETLIFY !== 'true') return out;
  const put = (what, values) => {
    if (!values) return out.missing.push(what);
    for (const [at, value] of values) out.text = setField(out.text, at, value);
    return out.filled.push(what);
  };
  if (getField(text, 'SITE_URL') === BLANK.url) {
    const url = /^https?:\/\/[^/\s]+/.exec(env.URL || '')?.[0].replace(/^http:/, 'https:');
    put('SITE_URL', url && [['SITE_URL', url]]);
  }
  if (getField(text, 'REPO.owner') === BLANK.repo.owner && getField(text, 'REPO.name') === BLANK.repo.name) {
    const [owner, name] = (repoOfRemote(env.REPOSITORY_URL) || '').split('/');
    put('REPO', name && [['REPO.owner', owner], ['REPO.name', name]]);
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const file = fileURLToPath(new URL('../site.config.js', import.meta.url));
  const { text, filled, missing } = fillIn(readFileSync(file, 'utf8'), process.env);
  if (filled.length) {
    writeFileSync(file, text);
    console.log(`[fill-in] from the host, for this build: ${filled.join(', ')}`);
  }
  if (missing.length) console.warn(`[fill-in] the host doesn't say: ${missing.join(', ')}. Fill it in in website/site.config.js.`);
}
