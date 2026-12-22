/**
 * A deploy replaces the Studio's files while tabs are open. Only what the
 * editor opened may reload the tab (app/lib/staleChunk.js): a reload for
 * something loaded in the background threw away what was being typed.
 *
 *   npm run test:studio
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const APP = new URL('../app/', import.meta.url);
const sources = readdirSync(APP, { recursive: true })
  .filter((f) => /\.jsx?$/.test(f))
  .map((f) => [f, readFileSync(new URL(f, APP), 'utf8')]);

test('nothing reloads the tab for a file nobody asked for', () => {
  for (const [file, text] of sources) {
    assert.doesNotMatch(text, /addEventListener\(\s*['"]vite:preloadError/, file);
    if (file !== 'lib/staleChunk.js') assert.doesNotMatch(text, /reloadForNewDeploy/, file);
  }
});

test('a view loaded on demand goes through lazyView', () => {
  for (const [file, text] of sources) if (file !== 'lib/staleChunk.js') assert.doesNotMatch(text, /(^|[^.\w])lazy\(|React\.lazy\(/, file);
});
