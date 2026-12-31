#!/usr/bin/env node
/**
 * kit.mjs: the tools of the sample (README.md here): code/LivingScene.tsx and code/Typist.tsx, with as much of the film's engine as they ask for and no more.
 *
 *   node framer/build.mjs && node framer/native/kit.mjs       framer/out/kit/kit.json, to upload; it goes in with in-framer.js, as the whole engine does (send.mjs)
 *   … kit.mjs --try                                            and framer/out/kit/site: a slide with the two of them in it, to look at here
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const [from, to] = [resolve(here, '../out/code'), resolve(here, '../out/kit')];
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
const own = Object.fromEntries(readdirSync(resolve(here, 'code')).map((name) => [name, readFileSync(resolve(here, 'code', name), 'utf8')]));
// Of the engine only the door to a scene: the other doors lead to the whole site.
const door = /engine\/scene_\w+\.tsx/.exec(readFileSync(resolve(from, 'NeoflixEngine.tsx'), 'utf8'))[0];
own['NeoflixEngine.tsx'] = `// Made by website/framer/native/kit.mjs out of the source of neoflix.care. Change it there, not here.\n// @ts-nocheck\nexport const scene = () => import("./${door}");\n`;
const code = {};
const join = (file, path) => { const p = file.split('/').slice(0, -1); for (const s of path.split('/')) { if (s === '..') p.pop(); else if (s !== '.') p.push(s); } return p.join('/'); };
const take = (name) => {
  if (code[name]) return;
  code[name] = own[name] ?? readFileSync(resolve(from, name), 'utf8');
  for (const [, path] of code[name].matchAll(/["'](\.\.?\/[^"']+\.tsx)["']/g)) take(join(name, path));
};
Object.keys(own).filter((name) => name !== 'NeoflixEngine.tsx').forEach(take);
for (const [name, text] of Object.entries(code)) { mkdirSync(dirname(resolve(to, 'code', name)), { recursive: true }); writeFileSync(resolve(to, 'code', name), text); }
writeFileSync(resolve(to, 'kit.json'), JSON.stringify(code));
console.log(`kit.json: ${Object.keys(code).length} files, ${Math.round(JSON.stringify(code).length / 1024)} kB`);

if (process.argv.includes('--try')) {
  const { printFor } = await import('../../travelling/film/disclaimer.js');
  const FRAMER = `export const ControlType = new Proxy({}, { get: (_, name) => name }); export const addPropertyControls = () => {}; export const useIsStaticRenderer = () => false;`;
  await build({
    bundle: true, format: 'esm', splitting: true, jsx: 'automatic', outdir: resolve(to, 'site'), logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' }, nodePaths: [resolve(here, '../../node_modules')],
    stdin: { resolveDir: to, loader: 'tsx', contents: `
      import * as React from 'react'; import { createRoot } from 'react-dom/client';
      import Scene from './code/LivingScene.tsx'; import Typist from './code/Typist.tsx';
      const SAYS = ${JSON.stringify(printFor('hover'))}; const alone = location.search.includes('alone');
      function Slide() {
        const [on, set] = React.useState(false); const [plays, go] = React.useState(true); window.go = go;
        return <main style={{ position: 'fixed', inset: '12px 16px', borderRadius: 28, overflow: 'hidden', background: '#dfe7f3' }}>
          {alone ? null : <Scene place="offer" lawyer={on} plays={plays} cue="lawyer" style={{ position: 'absolute', inset: 0 }} />}
          <div id="hook" onMouseEnter={() => set(true)} onMouseLeave={() => set(false)} style={{ position: 'absolute', left: 60, top: '26%', width: 420, height: 200, font: '500 44px Space Grotesk', color: '#1c1c6e' }}>So, a gopro<br />to your forehead.</div>
          <Typist paragraphs={SAYS} types={on} cue="lawyer" font={{ fontFamily: 'Space Grotesk', fontWeight: 500, fontSize: 26, lineHeight: '1.32em' }} color="#1c1c6e" caret="#3b5bdb" style={{ position: 'absolute', right: '30%', top: 80, width: 480, height: '52%' }} />
        </main>;
      }
      createRoot(document.getElementById('main')).render(<Slide />);` },
    plugins: [{ name: 'framer', setup(b) { b.onResolve({ filter: /^framer$/ }, () => ({ path: 'framer', namespace: 'given' })); b.onLoad({ filter: /.*/, namespace: 'given' }, () => ({ contents: FRAMER })); } }],
  });
  writeFileSync(resolve(to, 'site/index.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Try</title><body style="margin:0;background:#cfd9e8"><div id="main"></div><script type="module" src="./stdin.js"></script>');
}
