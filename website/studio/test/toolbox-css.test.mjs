/**
 * CLAUDE.md rule 10, as a test: the toolbox's stylesheet must not restyle
 * the world map. The map is compiled Framer markup — plain <p>, <h2>, <a> —
 * sitting inside .docs-body, so a rule like `.docs-body h2` reaches into it,
 * and which of the two stylesheets wins then depends on the order the
 * browser happened to load them in.
 *
 * docs.css keeps out by writing every bare-element rule as
 *     .docs-body :where(h2:not(.docs-worldmap-embed *))
 * This reads the stylesheet and fails on any rule that names a bare element
 * under .docs-body without that guard.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CSS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../pages/toolbox/docs.css');
const GUARD = '.docs-worldmap-embed *';

/** Every selector in the sheet, one per comma at the top level. */
function selectorsOf(css) {
  const out = [];
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of bare.matchAll(/([^{}]+)\{/g)) {
    const head = m[1].trim();
    if (!head || head.startsWith('@') || /^(from|to|\d+%)$/.test(head)) continue;
    let depth = 0;
    let from = 0;
    for (let i = 0; i <= head.length; i++) {
      const c = head[i];
      if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (i === head.length || (c === ',' && depth === 0)) {
        out.push(head.slice(from, i).trim());
        from = i + 1;
      }
    }
  }
  return out.filter(Boolean);
}

/** True when what follows `.docs-body` names an element and nothing narrower. */
function reachesIntoTheMap(selector) {
  const at = selector.indexOf('.docs-body');
  if (at === -1) return false;
  const rest = selector.slice(at + '.docs-body'.length);
  if (!/^[\s>+~]/.test(rest)) return false; // .docs-body[aria-busy], .docs-body-something
  if (rest.includes(GUARD)) return false;
  if (/[.#[]/.test(rest)) return false; // narrowed by a class or an attribute: not Framer's markup
  if (/^\s*>/.test(rest)) return false; // direct children only: the map's own box at most
  return /(^|[\s>+~(,])[a-z][a-z0-9]*(?![\w-])/.test(rest);
}

test('the checker itself tells a guarded rule from a bare one', () => {
  assert.equal(reachesIntoTheMap('.docs-body h2'), true);
  assert.equal(reachesIntoTheMap('.docs-body :is(ul, ol)'), true);
  assert.equal(reachesIntoTheMap('.docs-body li > p'), true);
  assert.equal(reachesIntoTheMap('.docs-body :where(h2:not(.docs-worldmap-embed *))'), false);
  assert.equal(reachesIntoTheMap('.docs-body ul.docs-list'), false);
  assert.equal(reachesIntoTheMap(".docs-body mark[style*='color:red']"), false);
  assert.equal(reachesIntoTheMap('.docs-body > :first-child'), false);
  assert.equal(reachesIntoTheMap(".docs-body[aria-busy='true']"), false);
  assert.equal(reachesIntoTheMap('.docs-card-body p'), false);
});

test('no rule in docs.css names a bare element under .docs-body without keeping out of the world map', () => {
  const selectors = selectorsOf(fs.readFileSync(CSS, 'utf8'));
  assert.ok(selectors.length > 200, `read ${selectors.length} selectors`);
  const guarded = selectors.filter((s) => s.includes(GUARD));
  assert.ok(guarded.length > 15, 'the prose rules are there, and guarded');
  assert.deepEqual(selectors.filter(reachesIntoTheMap), []);
});
