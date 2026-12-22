#!/usr/bin/env node
/**
 * update.mjs — take the newest shared code (the Studio, the toolbox, the
 * build) into this site. Nobody has to: a site that never runs this keeps
 * working as it is.
 *
 *   node website/scripts/update.mjs           what is new, and what it would do
 *   node website/scripts/update.mjs --take    do it, in this folder
 *
 *   --from <address or folder>   where from; otherwise "from" in the record
 *   --version <branch, tag or commit>   otherwise the newest
 *   --without <folder/>   leave what is in there, and name it
 *
 * Without a terminal: starter/.github/workflows/update.yml, which every new
 * site has, runs this at GitHub when somebody presses the button.
 *
 * The site's own files (words, pages, pictures, settings) are never
 * touched, and neither is a shared file the site changed itself: where both
 * changed one, the two are put together if they don't touch the same
 * lines, and otherwise the site's stays and is named. Nothing is
 * committed or published. lib/update-plan.mjs decides per file.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RECORD, blobId, planUpdate, serializeRecord } from './lib/update-plan.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const say = (line = '') => console.log(line);
const stop = (message) => {
  console.error(`[update] ${message}`);
  process.exitCode = 1;
  throw new Error('stopped');
};

const args = process.argv.slice(2);
const options = { take: false };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--take') options.take = true;
  else if (['--from', '--version', '--without'].includes(args[i]) && args[i + 1] && !args[i + 1].startsWith('-')) options[args[i].slice(2)] = args[++i];
  else {
    console.error('usage: node website/scripts/update.mjs [--take] [--from <address or folder>] [--version <branch, tag or commit>] [--without <folder/>]');
    process.exit(1);
  }
}

const temp = mkdtempSync(path.join(tmpdir(), 'shared-code-'));
try {
  await update();
} catch (e) {
  if (e.message !== 'stopped') {
    console.error(`[update] ${e.stderr?.toString().trim() || e.message}`);
    process.exitCode = 1;
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

async function update() {
  const at = (rel) => path.join(ROOT, rel);
  if (!existsSync(at(RECORD))) stop(`there is no ${RECORD}: this site wasn't made with new-site.mjs, so it can't be told what is its own.`);
  const record = JSON.parse(readFileSync(at(RECORD), 'utf8'));
  const from = options.from || record.from;

  if (options.take) {
    const status = spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
    if (status.status !== 0) stop('this folder is not a git repository, so an update could not be undone.');
    if (status.stdout.trim()) stop('there are changes here that are not committed. Commit them first, so that the update can be undone by itself.');
  }

  // The shared code's history without its files; those come one by one, when needed.
  const store = path.join(temp, 'store');
  const isFolder = existsSync(from);
  const git = (...a) => execFileSync('git', a, { cwd: store, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  const quiet = { stdio: ['ignore', 'ignore', 'pipe'] };
  execFileSync('git', ['clone', '--quiet', '--bare', ...(isFolder ? [] : ['--filter=blob:none']), '--', isFolder ? path.resolve(from) : from, store], quiet);
  const version = git('rev-parse', '--verify', '--end-of-options', `${options.version || 'HEAD'}^{commit}`).toString().trim();

  // Which files are shared is what the new version says.
  const tree = new Map();
  for (const line of git('ls-tree', '-r', '-z', version).toString().split('\0').filter(Boolean)) {
    const [, mode, type, id, file] = line.match(/^(\d+) (\w+) (\w+)\t([\s\S]+)$/);
    if (type === 'blob' && mode !== '120000') tree.set(file, { id, runs: mode === '100755' });
  }
  const read = (id) => git('cat-file', 'blob', id);
  const listAt = 'website/scripts/lib/site-files.mjs';
  if (!tree.has(listAt)) stop(`${from} has no ${listAt}: it isn't the shared code.`);
  writeFileSync(path.join(temp, 'site-files.mjs'), read(tree.get(listAt).id));
  const { isShared, isOwn } = await import(pathToFileURL(path.join(temp, 'site-files.mjs')));

  const theirs = Object.fromEntries([...tree].filter(([f]) => isShared(f)).map(([f, { id }]) => [f, id]));
  const ours = (f) => (existsSync(at(f)) && lstatSync(at(f)).isFile() ? blobId(readFileSync(at(f))) : null);
  const plan = planUpdate({ given: record.files, ours, theirs, isOwn });

  // Shared code may need a new file of the site's own: its first version is in starter/.
  const starter = [...tree.keys()].filter((f) => f.startsWith('starter/')).map((f) => f.slice('starter/'.length));
  const leftOut = (f) => !!options.without && f.startsWith(options.without);
  const toFill = starter.filter((f) => !record.starter.includes(f) && !existsSync(at(f)));
  const first = toFill.filter((f) => !leftOut(f));

  const files = { ...record.files };
  const done = { take: [], new: [], remove: [], merge: [], first, keep: [] };
  const writes = [];
  for (const step of plan) {
    const { path: f } = step;
    if (step.do !== 'keep' && leftOut(f)) done.keep.push(`${f} (new version not taken: to be done by hand)`);
    else if (step.do === 'take') {
      writes.push([f, read(theirs[f]), tree.get(f).runs]);
      done[step.isNew ? 'new' : 'take'].push(f);
      files[f] = theirs[f];
    } else if (step.do === 'remove') {
      writes.push([f, null]);
      done.remove.push(f);
      delete files[f];
    } else if (step.do === 'merge') {
      const both = together(readFileSync(at(f)), record.files[f], theirs[f]);
      if (both) {
        writes.push([f, both, tree.get(f).runs]);
        done.merge.push(f);
        files[f] = theirs[f];
      } else done.keep.push(`${f} (changed here and in the shared code, in the same lines)`);
    } else done.keep.push(`${f} (${step.why})`);
  }
  for (const f of toFill.filter(leftOut)) done.keep.push(`${f} (new, not taken: to be done by hand)`);
  for (const f of first) writes.push([f, read(tree.get(`starter/${f}`).id), false]);
  // What this site already had, or what became its own, needs no work but is on record.
  for (const f of new Set([...Object.keys(files), ...Object.keys(theirs)])) {
    if (!theirs[f] && isOwn(f)) delete files[f];
    else if (!theirs[f] && ours(f) === null) delete files[f];
    else if (theirs[f] && ours(f) === theirs[f]) files[f] = theirs[f];
  }

  say(`From ${from}`);
  if (!writes.length) {
    say(done.keep.length ? 'Nothing to take.' : 'This site has the newest shared code.');
    list('Left as this site has it', done.keep);
  } else {
    news(record.version, version, plan.map((s) => s.path));
    list('Newer versions', done.take);
    list('New files', done.new);
    list('No longer needed', done.remove);
    list('Changed here too: both changes put together', done.merge);
    list('New files of this site’s own, to fill in', done.first);
    list('Left as this site has it', done.keep);
  }
  if (!options.take) {
    if (writes.length) say('\nNothing is changed yet. To take it: node website/scripts/update.mjs --take');
    return;
  }

  for (const [f, content, runs] of writes) {
    if (content === null) {
      rmSync(at(f));
      continue;
    }
    mkdirSync(path.dirname(at(f)), { recursive: true });
    writeFileSync(at(f), content);
    if (runs) chmodSync(at(f), 0o755);
  }
  writeFileSync(at(RECORD), serializeRecord({ ...record, version, files, starter: [...new Set([...record.starter, ...starter.filter((f) => !toFill.includes(f) || first.includes(f))])] }));
  if (writes.length && !process.env.GITHUB_ACTIONS) say('\nTaken, in this folder only. Now: bash build.sh, look at the site, and commit.\nTo undo it instead: git reset --hard && git clean -fd');

  /** Both changes in one file, or null when they touch the same lines (or it isn't text). */
  function together(mine, wasId, nowId) {
    let was;
    try {
      was = read(wasId);
    } catch {
      return null; // a version the shared code's history doesn't have
    }
    const now = read(nowId);
    if ([mine, was, now].some((b) => b.includes(0))) return null;
    const [a, b, c] = [mine, was, now].map((content, i) => {
      const p = path.join(temp, `merge-${i}`);
      writeFileSync(p, content);
      return p;
    });
    const r = spawnSync('git', ['merge-file', '-p', a, b, c], { maxBuffer: 1 << 28 });
    return r.status === 0 ? r.stdout : null;
  }

  /** What was done to the shared code since this site last took it, in its developers' words. */
  function news(since, until, paths) {
    let lines;
    try {
      lines = git('log', '--no-merges', '--format=%as  %s', `${since}..${until}`, '--', ...paths).toString().split('\n').filter(Boolean);
    } catch {
      return;
    }
    list('What is new', lines, 30);
  }

  function list(title, items, most = 60) {
    if (!items.length) return;
    say(`\n${title} (${items.length})`);
    for (const x of items.slice(0, most)) say(`  ${x}`);
    if (items.length > most) say(`  … and ${items.length - most} more`);
  }
}
