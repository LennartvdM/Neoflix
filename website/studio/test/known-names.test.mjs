// A name nobody declared builds without a word and breaks the screen that
// uses it, when someone opens it. Read every file and compare.
//
//   node --test studio/test/known-names.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { parseSync, traverse } = createRequire(import.meta.url)('@babel/core');
const WEBSITE = fileURLToPath(new URL('../../', import.meta.url));
const SKIP = new Set(['node_modules', 'dist', 'generated', 'public', 'framer-map', 'travelling', 'test']);
// What a browser or Node brings and this Node doesn't have, or the build fills in.
const BROUGHT = new Set(['window', 'document', 'localStorage', 'sessionStorage', 'indexedDB', 'location', 'history', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'getComputedStyle', 'getSelection', 'IntersectionObserver', 'ResizeObserver', 'MutationObserver', 'Image', 'FileReader', 'DOMParser', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'XMLHttpRequest', 'CSS', 'confirm', 'alert', 'matchMedia', 'innerWidth', 'innerHeight', 'createImageBitmap', 'HTMLVideoElement', 'HTMLCanvasElement', 'WebGL2RenderingContext', 'WheelEvent', 'SVGElement', 'PopStateEvent', 'DOMRect', 'IDBKeyRange', '__dirname', 'arguments', 'Netlify', 'process', 'undefined']);

function* sources(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) yield* sources(join(dir, e.name));
    } else if (/\.(js|jsx|mjs)$/.test(e.name)) yield join(dir, e.name);
  }
}

export function unknownNames(code, file) {
  const ast = parseSync(code, { filename: file, configFile: false, babelrc: false, sourceType: 'module', parserOpts: { plugins: ['jsx'] } });
  let globals = {};
  traverse(ast, { Program(path) { globals = path.scope.globals; path.stop(); } });
  return Object.keys(globals).filter((n) => !(n in globalThis) && !BROUGHT.has(n));
}

test('every name a file uses is one it has', () => {
  assert.deepEqual(unknownNames('const a = 1; export const B = () => <p>{pages.map(a)}</p>;', 'x.jsx'), ['pages']);
  const found = [];
  for (const file of sources(WEBSITE)) for (const n of unknownNames(readFileSync(file, 'utf8'), file)) found.push(`${relative(WEBSITE, file)}: ${n}`);
  assert.deepEqual(found, [], `not declared or imported:\n  ${found.join('\n  ')}`);
});
