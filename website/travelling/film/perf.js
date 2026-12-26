/**
 * perf.js — what the film really costs on the machine you are looking at it with. Only there when it is asked for:
 * `/travelling?perf` (or `window.__PERF`, in a preview, where an address has no such thing). It shows it on the page and
 * nowhere else: nothing is sent, nothing is kept (CLAUDE.md, rule 8). One screenshot says it all.
 *
 * Small, under the name: pictures a second, milliseconds each, and which part of them is ours (JavaScript).
 * A tap opens it: the machine, what was given up (pace.js), every slide there has been, and "Test this slide":
 * the same moment drawn a dozen times with one thing left out, each time until the card has really done it. What
 * that saves is what that thing costs (`renderer.spares`, read by cel.js, headcam.js and stage.js).
 *
 *   const perf = makePerf({ stage, canvas, tries })   tries(share): that share of the pixels
 *   perf.frame(step, ours, { place, moves, is })      every frame, in seconds and milliseconds
 *   perf.busy                                         it is testing: the film waits
 */
const FRAMES = { warms: 4, counts: 12 };
/** One thing left out at a time. `share`: of the pixels, in both directions. */
const WITHOUT = [
  ['everything', {}],
  ['no picture in picture', { picture: true }],
  ['no shadows drawn', { shadow: true }],
  ['no soft edges (4x)', { samples: true }],
  ['no line round people', { round: true }],
  ['no drawn lines', { lines: true }],
  ['no building', { building: true }],
  ['a quarter of the pixels', { share: 0.5 }],
  ['only ours, card idle', { card: true }],
  ['everything, once more', {}],
];
const DRAWS = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer', 'clear'];

const mid = (all, at = 0.5) => (all.length ? [...all].sort((a, b) => a - b)[Math.min(all.length - 1, Math.floor(all.length * at))] : 0);
const ms = (v) => (v >= 10 ? v.toFixed(0) : v.toFixed(1));
/** Of a slide only so many frames are kept. */
const MOST = 900;

let lost = -1; // how often it was put up anew: the machine took the graphics back
const slides = new Map(); // (outlives that)

export function makePerf({ stage, canvas, tries, host = document.body }) {
  lost += 1;
  const { renderer } = stage;
  const gl = renderer.getContext();
  const names = gl.getExtension('WEBGL_debug_renderer_info');
  const machine = names ? gl.getParameter(names.UNMASKED_RENDERER_WEBGL) : 'unknown';
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const waiting = [];
  const cards = []; // ms on the card, of the last pictures
  const last = { steps: [], ours: [] };
  let is = {};
  let said = 0;
  let test = null; // what came out of it
  const api = { busy: false };

  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;top:calc(50px + env(safe-area-inset-top, 0px));z-index:9999;max-width:calc(100vw - 16px);box-sizing:border-box;background:#16163a;color:#fff;border-radius:10px;padding:8px 10px;font:500 12px/1.35 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:pre-wrap;touch-action:manipulation';
  const line = document.createElement('div');
  line.style.cssText = 'font-size:15px;font-weight:600;cursor:pointer';
  const more = document.createElement('div');
  more.hidden = true;
  const words = document.createElement('div');
  const button = document.createElement('button');
  button.textContent = 'Test this slide (10 seconds)';
  button.style.cssText = 'margin:8px 0;padding:10px 14px;border:0;border-radius:8px;background:#8fdbe0;color:#16163a;font:600 14px Inter,system-ui,sans-serif';
  const out = document.createElement('div');
  more.append(words, button, out);
  box.append(line, more);
  // A tap here is no step on, and a swipe no journey.
  ['pointerdown', 'pointerup', 'click', 'wheel', 'touchstart', 'touchmove', 'touchend', 'keydown'].forEach((e) => box.addEventListener(e, (o) => o.stopPropagation(), { passive: true }));
  line.addEventListener('click', () => {
    more.hidden = !more.hidden;
    tells(true);
  });
  host.append(box);

  const tells = (now) => {
    if (!now && performance.now() - said < 500) return;
    said = performance.now();
    const step = mid(last.steps);
    if (!step) return;
    line.textContent = `${(1000 / step).toFixed(0)} a second · ${ms(step)} ms · ours ${ms(mid(last.ours))}${cards.length ? ` · card ${ms(mid(cards))}` : ''} ${more.hidden ? '▴' : '▾'}`;
    if (more.hidden) return;
    const { memory, programs } = renderer.info;
    const heap = performance.memory ? ` · page ${(performance.memory.usedJSHeapSize / 1e6).toFixed(0)} MB` : '';
    const rows = [...slides].map(([name, s]) => `${name.padEnd(12)}${[mid(s.way), mid(s.there), Math.max(s.worst, 0)].map((v) => (v ? ms(v) : '·').padStart(5)).join('')}`);
    const half = Math.ceil(rows.length / 2);
    words.innerHTML = '';
    const plain = document.createElement('div');
    plain.textContent = `${machine}
screen ${innerWidth}×${innerHeight} at ${devicePixelRatio} · drawn ${canvas.width}×${canvas.height} · ${navigator.hardwareConcurrency || '?'} cores
given up: ${[is.thrift && 'every other shadow', is.ratio < 1 && `pixels (${is.ratio.toFixed(2)})`, is.shadows === false && 'shadows'].filter(Boolean).join(', ') || 'nothing'}
shaders ${programs.length} · shapes ${memory.geometries} · pictures ${memory.textures}${heap}
graphics lost ${lost}× · straight to tile ${gl.getExtension('WEBGL_multisampled_render_to_texture') ? 'yes' : 'no'} · card's clock ${timer ? 'yes' : 'no'}`;
    const table = document.createElement('div');
    table.style.cssText = 'display:flex;gap:14px;margin-top:6px;font:500 9.5px/1.4 ui-monospace,monospace;white-space:pre';
    const head = `${'ms'.padEnd(12)}  way   at most`;
    [rows.slice(0, half), rows.slice(half)].forEach((some) => {
      if (!some.length) return;
      const o = document.createElement('div');
      o.textContent = [head, ...some].join('\n');
      table.append(o);
    });
    words.append(plain, table);
    out.style.cssText = 'font:500 12px/1.4 ui-monospace,monospace;white-space:pre';
    out.textContent = test ? [`${test.place}, until the card is done:`, ...test.rows.map(([name, v, ours], i) => `${name.padEnd(25)}${ms(v).padStart(5)} ms${i && i < test.rows.length - 1 ? `  ${(v > test.all ? '+' : '−') + ms(Math.abs(test.all - v))}` : `  ours ${ms(ours)}`}`)].join('\n') : '';
  };

  /** Until everything that was asked of the card is really there: only reading something back waits for that. */
  const pixel = new Uint8Array(4);
  const settles = () => {
    renderer.setRenderTarget(null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  };
  const nap = () => new Promise((on) => requestAnimationFrame(() => setTimeout(on, 30)));
  let draw = null;
  let place = '';
  button.addEventListener('click', async () => {
    if (api.busy || !draw) return;
    api.busy = true;
    const rows = [];
    for (const [name, spares] of WITHOUT) {
      button.textContent = `${rows.length + 1} of ${WITHOUT.length}: ${name}`;
      await nap();
      stage.spares(spares);
      if (spares.share) tries(spares.share);
      if (spares.card) DRAWS.forEach((f) => (gl[f] = () => {}));
      for (let i = 0; i < FRAMES.warms; i += 1) draw();
      settles();
      const from = performance.now();
      for (let i = 0; i < FRAMES.counts; i += 1) draw();
      const ours = performance.now() - from;
      settles();
      rows.push([name, (performance.now() - from) / FRAMES.counts, ours / FRAMES.counts]);
      if (spares.card) DRAWS.forEach((f) => delete gl[f]);
      if (spares.share) tries(1);
      stage.spares(null);
    }
    test = { place, rows, all: (rows[0][1] + rows.at(-1)[1]) / 2 };
    button.textContent = 'Test this slide (10 seconds)';
    api.busy = false;
    [last.steps, last.ours].forEach((o) => (o.length = 0));
    tells(true);
  });

  const reads = () => {
    while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = waiting.shift();
      if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) cards.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(q);
      if (cards.length > 60) cards.shift();
    }
  };
  return Object.assign(api, {
    /** Draws it, and looks how long that takes. `again`: draws the next moment. */
    draws(again) {
      draw = again;
      const q = timer && waiting.length < 8 ? gl.createQuery() : null;
      if (q) gl.beginQuery(timer.TIME_ELAPSED_EXT, q);
      const from = performance.now();
      again();
      const ours = performance.now() - from;
      if (q) {
        gl.endQuery(timer.TIME_ELAPSED_EXT);
        waiting.push(q);
      }
      if (timer) reads();
      return ours;
    },
    frame(step, ours, { place: name, moves, is: gives }) {
      is = gives;
      if (step <= 0 || step > 2) return; // the tab was away
      if (place !== name) (place = name), [last.steps, last.ours].forEach((o) => o.splice(0, o.length - 8));
      last.steps.push(step * 1000);
      last.ours.push(ours);
      if (last.steps.length > 60) [last.steps, last.ours].forEach((o) => o.shift());
      if (!slides.has(name)) slides.set(name, { way: [], there: [], worst: 0 });
      const s = slides.get(name);
      const to = moves ? s.way : s.there;
      if (to.length < MOST) to.push(step * 1000);
      s.worst = Math.max(s.worst, step * 1000);
      tells();
    },
    dispose() {
      box.remove();
    },
  });
}
