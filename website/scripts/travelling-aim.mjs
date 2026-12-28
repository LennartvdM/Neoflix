/**
 * travelling-aim.mjs — where in the picture is what there is to see? For the small film beside a page (captions.js, `AIM`): it is aimed at the people and
 * the things of a scene, and not at the middle of the room. Plays every scene (and every unit's answer) without the building, and measures what of the
 * picture is filled, second after second once everybody has come: [left, top, right, foot] in units of the room from the picture's middle (a frame is 5.6 high,
 * 8.7 wide). Who is there less than `OFTEN` of the time only passes by, and does not count.
 *
 *   node scripts/travelling-aim.mjs [--only moment,room:2] [--high] [--sheet out.png]
 *
 * `--high`: as in a window higher than wide. `--sheet`: also how often there is something where, as a picture.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args[i + 1]; };
const high = args.includes('--high');
const STORY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'yours'];
const EIGHT = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
const all = opt('only')?.split(',') || [...STORY, ...EIGHT.flatMap((name) => [0, 1, 2, 3].map((u) => `${name}:${u}`))];
const [W, H, UNIT] = high ? [360, 432, 24] : [504, 288, 24];
const [LASTS, EACH, OFTEN] = [15, 0.75, 0.2];

const names = [...new Set(all.map((one) => one.split(':')[0]))];
const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const SCENES = { ${names.map((n, i) => `${n}: s${i}`).join(', ')} };
      window.measure = (name, unit) => {
        const canvas = document.createElement('canvas');
        const stage = makeStage(canvas, SCENES, { shadows: 256 });
        stage.size(${W}, ${H}, 1, { x: ${W / 2}, y: ${H / 2}, tall: ${UNIT * 5.6} });
        stage.shadows(false);
        const flat = document.createElement('canvas'); flat.width = ${W}; flat.height = ${H};
        const c = flat.getContext('2d', { willReadFrequently: true });
        const [, , floor, , stand, , building] = stage.world().children;
        for (const o of [floor, stand, building]) Object.defineProperty(o, 'visible', { get: () => false, set() {} });
        stage.go(name, unit, 0, 'here');
        const arrives = stage.lasts(name, 0, 'here', unit);
        const often = new Float32Array(${W * H}); let n = 0;
        for (let t = 0; t < arrives + ${LASTS}; t += ${EACH}) {
          stage.draw(t);
          if (t < arrives) continue;
          c.clearRect(0, 0, ${W}, ${H}); c.drawImage(canvas, 0, 0);
          const { data } = c.getImageData(0, 0, ${W}, ${H}); n += 1;
          for (let i = 0; i < often.length; i += 1) if (data[i * 4 + 3] > 120) often[i] += 1;
        }
        const box = [${W}, ${H}, 0, 0]; const [cols, rows] = [new Int32Array(${W}), new Int32Array(${H})];
        for (let i = 0; i < often.length; i += 1) if (often[i] / n >= ${OFTEN}) { cols[i % ${W}] += 1; rows[Math.floor(i / ${W})] += 1; }
        cols.forEach((k, x) => { if (k > 2) { box[0] = Math.min(box[0], x); box[2] = Math.max(box[2], x + 1); } });
        rows.forEach((k, y) => { if (k > 2) { box[1] = Math.min(box[1], y); box[3] = Math.max(box[3], y + 1); } });
        const picture = c.createImageData(${W}, ${H}); often.forEach((k, i) => picture.data.set([70, 80, 200, (k / n) * 255], i * 4)); c.putImageData(picture, 0, 0);
        c.strokeStyle = '#c0207a'; c.strokeRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
        c.strokeStyle = '#999'; c.strokeRect(${W / 2 - UNIT * 4.34}, ${H / 2 - UNIT * 2.8}, ${UNIT * 8.68}, ${UNIT * 5.6});
        c.fillStyle = '#333'; c.font = '12px sans-serif'; c.fillText(name + ' ' + unit, 8, 22);
        const got = flat.toDataURL(); stage.dispose(); stage.renderer.forceContextLoss();
        return { box: box.map((v, i) => +((v - (i % 2 ? ${H / 2} : ${W / 2})) / ${UNIT}).toFixed(1)), got };
      };`,
    resolveDir: site,
  },
  bundle: true, define: { 'import.meta.env.BASE_URL': '"/"' }, write: false, format: 'iife', target: 'es2022',
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const found = {};
const works = async (list) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  await page.route('http://film.test/**', (r) => { const file = resolve(site, 'public', new URL(r.request().url()).pathname.slice(1)); return existsSync(file) && file !== resolve(site, 'public') ? r.fulfill({ path: file }) : r.fulfill({ contentType: 'text/html', body: '<body></body>' }); });
  await page.goto('http://film.test/');
  await page.addScriptTag({ content: outputFiles[0].text });
  while (list.length) {
    const one = list.shift();
    const [name, unit = '0'] = one.split(':');
    found[one] = await page.evaluate(([n, u]) => window.measure(n, u), [name, Number(unit)]).catch((e) => ({ box: String(e).slice(0, 300) }));
  }
};
const left = [...all];
await Promise.all([works(left), works(left), works(left)]);
all.forEach((one) => console.log(`${one.padEnd(12)} ${JSON.stringify(found[one].box)}`));
const sheet = opt('sheet');
if (sheet) {
  const page = await browser.newPage({ viewport: { width: W * 4, height: Math.ceil(all.length / 4) * H } });
  await page.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap">${all.map((one) => `<img src="${found[one].got}" width="${W}" height="${H}">`).join('')}</body>`);
  writeFileSync(sheet, await page.screenshot());
}
await browser.close();
