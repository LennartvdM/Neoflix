// Data-safety scenarios for the Studio's save path, each run against the
// real workspace (app/state/workspace.js) and the in-memory fake GitHub, in
// its own process so every one starts from a clean workspace.
//
//   node --test studio/test/workspace-safety.test.mjs
//   node --import ./studio/test/support/register.mjs studio/test/workspace/<name>.mjs
import { test } from 'node:test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const register = path.join(here, 'support/register.mjs');

for (const file of readdirSync(path.join(here, 'workspace')).filter((f) => f.endsWith('.mjs')).sort()) {
  test(`workspace: ${file.replace(/\.mjs$/, '')}`, { timeout: 60_000 }, async () => {
    await run(process.execPath, ['--import', register, path.join(here, 'workspace', file)], { cwd: path.resolve(here, '../..') }).catch((e) => {
      throw new Error(`${file} failed:\n${e.stderr || e.stdout || e.message}`);
    });
  });
}
