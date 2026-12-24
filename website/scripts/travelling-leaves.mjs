/**
 * travelling-leaves.mjs — does the film go on, whenever somebody leaves a
 * scene? Turning back halfway a journey stopped it, and so did leaving a room
 * while it moved (2026-12-23, both): a scene that is being left is drawn too,
 * and nothing that opens every place fresh ever sees that.
 *
 *   node website/scripts/travelling-leaves.mjs [scene …]
 *
 * It goes from every scene to its neighbours, both ways, and leaves again at
 * several moments of the journey, for the next one and back; without drawing
 * anything. Fails (exit 1) with what broke, and where.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js'; LINE.wide = 0; // (it is about who is there, not about their line)
      import { FILM } from './travelling/film/scenes/index.js';
      import { SCENES } from './travelling/world.js';
      const row = [...SCENES.story.filter((name) => name !== 'yours'), ...SCENES.questions, 'yours'];
      window.names = row;
      const stage = makeStage(document.createElement('canvas'), FILM, { shadows: 64 });
      stage.size(640, 400, 1);
      stage.renderer.render = () => {}; stage.renderer.setRenderTarget = () => {};
      // Built ahead, while something else is on: that stops nothing you can see, only the place is not ready when you come.
      window.prepares = () => {
        stage.renderer.compile = () => {};
        stage.go(row[0], 0, 0, 'here');
        return row.slice(1).flatMap((name) => { try { stage.prepare(name); return []; } catch (e) { return ['built ahead, ' + name + ': ' + e.message]; } });
      };
      window.leaves = (name) => {
        const at = row.indexOf(name);
        const beside = [row[at - 1], row[at + 1]].filter(Boolean);
        const wrong = new Set(); let t = 0; let tries = 0;
        const plays = (secs, what) => {
          for (const end = t + secs; t < end; t += 0.1) try { stage.draw(t); } catch (e) { wrong.add(what + ': ' + e.message); return; }
        };
        for (const from of beside) for (const to of beside) for (const share of [0.03, 0.2, 0.45, 0.7, 0.95, 1.3]) {
          const way = (a, b) => (row.indexOf(b) < row.indexOf(a) ? 'end' : 'start');
          tries += 1;
          stage.go(from, 0, t, 'here'); plays(2.5, 'on ' + from);
          const secs = stage.lasts(name, t, way(from, name), 0);
          stage.go(name, 0, t, way(from, name)); plays(secs * share, from + ' → ' + name);
          stage.go(to, 0, t, way(name, to)); plays(2.6, from + ' → ' + name + ' → ' + to + ', left after ' + (secs * share).toFixed(1) + ' s');
        }
        return { wrong: [...wrong], tries };
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async () => {
  const page = await browser.newPage();
  await page.setContent('<body></body>');
  await page.addScriptTag({ content: outputFiles[0].text });
  return page;
};
const first = await open();
const row = await first.evaluate(() => window.names);
const names = row.filter((n) => !only.length || only.includes(n));
const count = names.length;
const ahead = await open();
const wrong = await ahead.evaluate(() => window.prepares());
let tries = 0;
await Promise.all([first, ...(await Promise.all([1, 2, 3].map(open)))].map(async (page) => {
  while (names.length) {
    const found = await page.evaluate((n) => window.leaves(n), names.shift());
    wrong.push(...found.wrong);
    tries += found.tries;
  }
}));
await browser.close();
wrong.slice(0, 40).forEach((w) => console.log(`✗ ${w}`));
console.log(`[travelling-leaves] ${count} scenes, left ${tries} times: ${wrong.length ? `${wrong.length} stop the film` : 'all good'}`);
process.exit(wrong.length || !tries ? 1 : 0);
