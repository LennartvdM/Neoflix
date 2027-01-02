/**
 * marker.js — the whole story once more, drawn on a whiteboard, and moving.
 *
 * The owner, 2026-12-22: "There's also a meta joke/lesson in that the doctor
 * eventually has to teach other staff the same procedure, so that's when the
 * whole thing starts again but as a 2D animation on a whiteboard" … "the
 * procedure of recording and reflection" … "animated but in a simple
 * abstraction, not just slides, he somehow figured out how to 2D animate with
 * a marker."
 *
 * So: one drawing that goes on and on, no pictures one after another. The one
 * who is good at it stays in view all along, and so does what they know (the
 * way their hand goes, `path` in hero.js): it is in their head, goes into the
 * camera, comes out on a screen, is looked at alone, with one, with all; it is
 * packed up, and sent on. And at the end they stand at a whiteboard, and on
 * it … (`play` calls itself).
 *
 * Drawn as someone with a marker would: ten drawings a second, each line put
 * down anew every time and never quite in the same place. It is all a function
 * of time, as everything here.
 *
 *   const film = marker()
 *   film.texture                    what is on the board (transparent where nothing is); film.canvas: the same, to put on a page (../Rewind.jsx). `dots`: in a metre
 *   film.draw(u, { wiped, gone, title, chapter })   second `u` of it; `wiped`: where the cloth has been, [x, y] on the board; `gone` 0..1;
 *                                   `back`: { k, t } it is being run back, `k` 0..1 how fast, at second `t` of that; `boil`: which drawing of the same thing it is, if somebody else counts;
 *                                   `title`: { n, q } second `q` of the writing of title `n`; `chapter`: the title it is under by now (-1: none yet)
 *   TITLES                          [{ name, at }]: before which second of it each is written; TITLE: how long that takes, and its moments
 *   pen(n, q)                       where the marker is meanwhile: [x, y]
 *   LASTS                           seconds
 *   SHEET                           how large it is, in metres; x goes from -w/2 to w/2, y from 0 up
 *   looks(u)                        where on it something is going on: [x, y]
 */
import * as THREE from 'three';
import { clamp, ease, mix, rnd, seg, span } from './kit.js';
import { poses } from './acting.js';
import { path } from './hero.js';
import { lettered } from './lettering.js';
import { PHASES } from '../../wider/content/places.js';

export const SHEET = { w: 4.3, h: 2.5 };
export const LASTS = 27.4;
const RATE = 10; // drawings in a second

const PEN = '#3f49ad';
const TEAL = '#2b9fac';
const PAPER = '#fcfdff';
const TINT = { iris: '#c9d1ff', teal: '#bfe9ec', pale: '#e4ecf8', mist: '#d5dcf0' };

const { out: quick, in: falls, io } = ease;

// ── the three steps, as titles in between ──
/** Nobody has an idea yet; it has been filmed; they have all looked at it. */
const BEFORE = [2.8, 7.28, 19.6];
export const TITLES = PHASES.map(({ name }, i) => ({ name, at: BEFORE[i] }));
/** The drawing is shoved off; the word, and the line under it on the way back; one reads it; it goes up into its corner, and the drawing comes in again. */
export const TITLE = { off: 0.38, from: 0.5, till: 2.75, small: 3.55, lasts: 4.05 };
const [BIG, LOW] = [0.5, 0.68];
const WRITTEN = TITLES.map(({ name }) => { const { wide } = lettered(name, { s: BIG }); return lettered(name, { x: -wide / 2, y: LOW, s: BIG }); });
const CORNER = { x: -2.1, y: 2.17, k: 0.19 };
const along = (q) => clamp((q - TITLE.from) / (TITLE.till - TITLE.from));
export const pen = (n, q) => WRITTEN[n].at(along(q));
const LOOP = Array.from({ length: 41 }, (_, i) => {
  const p = path((i % 40) / 40);
  return [p.x + 0.06, p.y - 0.25];
});
const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2));
const CLOUD = ring(54, (a) => {
  const r = 1 + 0.13 * Math.abs(Math.sin(a * 4 + 0.6));
  return [Math.cos(a) * 0.62 * r, Math.sin(a) * 0.4 * r];
});

// ── the one it is about, from beginning to end ──
const DO = { lx: 0.3, ly: 0.52, rx: 0.42, ry: 0.55 };
const DOWN = { lx: -0.28, ly: 0.34, rx: 0.28, ry: 0.34 };
const one = poses([
  [0, { x: -0.62, y: 0.3, s: 1.12, turn: 0.55, lean: 0, ...DOWN }],
  [1.6, { lean: 0 }], [2.0, { lean: 0.12, ...DO }], [3.7, { turn: 0.55, lean: 0.12, ...DO }],
  // Is that for me?
  [4.0, { turn: 0.95, lean: 0.02, rx: 0.36, ry: 0.5 }, quick], [4.75, { turn: 0.8, lean: -0.04 }], [4.95, { turn: 0.2, lean: 0, y: 0.3, ...DOWN }], [5.1, { y: 0.42, turn: 0 }, quick], [5.3, { y: 0.3 }, falls],
  [5.6, { turn: 0.5 }], [5.9, { turn: 0.55, lean: 0.12, ...DO }], [7.5, { x: -0.62, s: 1.12, lean: 0.12, ...DO }],
  // To their desk.
  [7.8, { lean: 0, ...DOWN, turn: -0.9 }], [8.7, { x: -1.2, s: 1.0, turn: -0.9 }, io], [8.95, { turn: 0.7, y: 0.34 }], [9.4, { lean: 0.04, lx: 0.24, ly: 0.36, rx: 0.36, ry: 0.4 }],
  [10.3, { lean: 0.04, rx: 0.36, ry: 0.4 }], [10.6, { rx: 0.19, ry: 0.66, lean: 0.1 }, quick], [11.5, { rx: 0.19, ry: 0.66, turn: 0.7, lean: 0.1, y: 0.34 }],
  // That!
  [11.7, { rx: 0.5, ry: 0.9, lean: 0, y: 0.42 }, quick], [11.95, { y: 0.34 }, falls], [12.4, { rx: 0.5, ry: 0.86 }], [12.8, { rx: 0.36, ry: 0.42 }],
  [13.3, { turn: 0.9 }], [14.6, { turn: 0.75 }], [14.9, { rx: 0.54, ry: 0.86, turn: 0.75 }], [15.6, { rx: 0.54, ry: 0.86, x: -1.2, s: 1.0, y: 0.34, turn: 0.75 }],
  // Round the table.
  [16.4, { x: -1.64, s: 0.9, y: 0.15, turn: 0.85, lx: 0.2, ly: 0.36, rx: 0.34, ry: 0.4 }, io], [17.6, { rx: 0.34, ry: 0.4 }], [17.9, { rx: 0.42, ry: 0.84 }], [18.7, { rx: 0.42, ry: 0.8 }], [19.2, { rx: 0.34, ry: 0.4 }], [20.0, { x: -1.64, s: 0.9, y: 0.15, turn: 0.85, lx: 0.2, ly: 0.36 }],
  // Off it goes; they wave.
  [20.9, { x: -0.95, s: 0.9, y: 0.3, turn: 0.4, ...DOWN }, io], [21.6, { rx: 0.4, ry: 0.92 }], [22.8, { rx: 0.4, ry: 0.92, turn: 0.4 }],
  // And then: a whiteboard.
  [23.6, { ...DOWN, x: -1.2, s: 1.0, turn: 0.5 }, io], [24.0, { rx: 0.52, ry: 0.8, lean: 0.05 }, quick], [24.2, { rx: 0.44, ry: 0.8 }], [24.35, { rx: 0.54, ry: 0.8 }], [24.9, { rx: 0.5, ry: 0.7 }], [25.4, { turn: 0.1, rx: 0.42, ry: 0.55 }], [26.2, { turn: 0.1 }], [26.5, { turn: 0.6, rx: 0.52, ry: 0.86 }], [LASTS, { rx: 0.52, ry: 0.86, x: -1.2, s: 1.0, y: 0.3, turn: 0.6, lean: 0.05, lx: -0.28, ly: 0.34 }],
]);
/** And what they know. */
const know = poses([
  [0, { x: -0.62, y: 2.02, s: 0.46, spin: 0 }], [5.5, { x: -0.62, y: 2.02, s: 0.46 }],
  [6.05, { x: -0.56, y: 1.36, s: 0.05 }, falls], [6.25, { x: -0.5, y: 1.33, s: 0.05 }], [6.8, { x: 0.42, y: 0.95, s: 0.3 }, quick],
  [7.4, { x: 0.42, y: 0.95, s: 0.3 }], [8.5, { x: 0.68, y: 1.5, s: 0.78 }, io], [19.9, { x: 0.68, y: 1.5, s: 0.78 }],
  [20.5, { x: 0.45, y: 0.72, s: 0.24 }, io], [23, { x: 0.45, y: 0.72, s: 0.24 }],
]);
/** Its frame: what the camera sees; a screen; a box. */
const frame = poses([
  [6.9, { x: 0.42, y: 0.92, w: 0.98, h: 0.78 }], [7.4, { x: 0.42, y: 0.92, w: 0.98, h: 0.78 }], [8.5, { x: 0.68, y: 1.5, w: 1.72, h: 1.06 }, io],
  [19.9, { x: 0.68, y: 1.5, w: 1.72, h: 1.06 }], [20.5, { x: 0.45, y: 0.66, w: 0.6, h: 0.5 }, io], [20.62, { y: 0.62, h: 0.42, w: 0.66 }], [20.8, { y: 0.66, h: 0.5, w: 0.6 }, quick],
]);
const focus = poses([
  [0, { x: -0.6, y: 0.7 }], [1.6, { x: -0.5, y: 1.6 }], [3.4, { x: 0.8, y: 0.8 }], [5.0, { x: -0.5, y: 1.3 }], [6.6, { x: 0.4, y: 0.9 }], [8.4, { x: 0.5, y: 1.4 }], [10.4, { x: -0.6, y: 0.9 }], [12, { x: 0.4, y: 1.4 }],
  [13.4, { x: 1.5, y: 1.0 }], [15, { x: 0.7, y: 1.5 }], [17, { x: 0, y: 0.8 }], [20.4, { x: 0.45, y: 0.7 }], [22, { x: 1.2, y: 1.2 }], [24, { x: 0.4, y: 1.3 }], [LASTS, { x: 0.6, y: 1.3 }],
]);
export const looks = (u) => {
  const { x, y } = focus(clamp(u, 0, LASTS));
  return [x, y];
};

/** Who else is in it. `when`: come, there, going, gone. */
const TABLE = [[-1.05, TINT.teal, 0], [-0.46, TINT.pale, 0.2], [1.86, TINT.mist, 0.3]];
const SENT = [[0.98, 0.34, TINT.teal], [1.42, 0.95, TINT.mist], [1.5, 1.68, TINT.pale]];

/**
 * The table they are round: they are on our side of it, whole, and it goes on
 * behind them. (The owner, of people cut off at its edge: "the table should be in
 * front of them, so they simply obscure the table".)
 */
const ROUND = { x: 0.12, y: 0.45, half: 1.98, deep: 0.13 };
const NEAR = { y: 0.15, s: 0.84 };

export function marker({ dots: DOTS = 290 } = {}) {
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(SHEET.w * DOTS), height: Math.round(SHEET.h * DOTS) });
  const c = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  c.lineCap = c.lineJoin = 'round';
  let nth = 0; // the how-manieth drawing
  let line = 0; // and line in it

  /** One line, from `a` to `b` of the way along, a little beside where it was in the drawing before. */
  const ink = (points, { a = 0, b = 1, w = 0.032, color = PEN, fill = null, shaky = 0.007, k = 1 } = {}) => {
    line += 1;
    if (b - a < 0.02 || k <= 0.01) return;
    const p1 = rnd(nth * 7.1 + line * 3.3) * 6.3;
    const p2 = rnd(nth * 4.7 + line * 9.1) * 6.3;
    const n = points.length - 1;
    const at = (f) => {
      const i = Math.min(Math.floor(f), n - 1);
      const [p, q] = [points[i], points[i + 1]];
      const s = f - i;
      return [mix(p[0], q[0], s) + shaky * Math.sin(f * 0.8 + p1), mix(p[1], q[1], s) + shaky * Math.sin(f * 0.65 + p2)];
    };
    const row = [];
    for (let f = a * n; f < b * n; f += 1) row.push(at(f));
    row.push(at(b * n));
    c.globalAlpha = Math.min(k, 1);
    c.beginPath();
    c.moveTo(...row[0]);
    for (let i = 1; i < row.length - 1; i += 1) c.quadraticCurveTo(...row[i], (row[i][0] + row[i + 1][0]) / 2, (row[i][1] + row[i + 1][1]) / 2);
    if (row.length > 1) c.lineTo(...row[row.length - 1]);
    if (fill && b > 0.97 && a < 0.03) {
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
    c.globalAlpha = 1;
  };
  const inside = (x, y, s, f, turn = 0) => {
    c.save();
    c.translate(x, y);
    if (turn) c.rotate(turn);
    c.scale(s, s);
    f();
    c.restore();
  };
  const dot = (x, y, r, fill = PAPER, more = {}) => r > 0.008 && ink(ring(12, (a) => [x + Math.cos(a) * r, y + Math.sin(a) * r]), { fill, ...more });
  const box = (x, y, w, h, more) => {
    const [a, b] = [w / 2, h / 2];
    const r = Math.min(a, b) * 0.16;
    ink([[x - a + r, y + b], [x, y + b], [x + a - r, y + b], [x + a, y + b - r], [x + a, y], [x + a, y - b + r], [x + a - r, y - b], [x, y - b], [x - a + r, y - b], [x - a, y - b + r], [x - a, y], [x - a, y + b - r], [x - a + r, y + b]], more);
  };

  /** Someone. `turn`: which way they look, -1 … 1 (the side), 2 from behind. `k`: how far they have been drawn. */
  // (With the build of everybody in the film, `BUILD` in kit.js; hands are said as on a body that was drawn as high as before, and are never in a head.)
  const who = ({ x, y, s = 1, turn = 0, lean = 0, lx = -0.28, ly = 0.34, rx = 0.28, ry = 0.34, tint = TINT.iris, k = 1, cam = 0 }) => {
    if (k <= 0.01) return;
    const [hx, hy, r] = [lean * 0.8, 0.645, 0.325];
    const palm = (px, py) => {
      const at = [px, py < 0.62 ? py * 0.62 : mix(0.384, 1.0, (py - 0.62) / 0.4)];
      const d = Math.hypot(at[0] - hx, at[1] - hy);
      const out = d < r + 0.05 ? (r + 0.05) / Math.max(d, 0.01) : 1;
      return [hx + (at[0] - hx) * out, hy + (at[1] - hy) * out];
    };
    inside(x, y, s, () => {
      const pen = 0.03 / s;
      const part = (from, to) => clamp((k - from) / (to - from));
      const top = lean * 0.75;
      ink([[-0.21, 0.02], [-0.21, 0.1], [-0.17 + 0.4 * top, 0.24], [-0.09 + 0.8 * top, 0.36], [top, 0.39], [0.09 + 0.8 * top, 0.36], [0.17 + 0.4 * top, 0.24], [0.21, 0.1], [0.21, 0.02], [0, -0.025], [-0.25, 0.02]], { b: part(0, 0.5), w: pen, fill: tint });
      dot(hx, hy, r, PAPER, { b: part(0.4, 0.75), w: pen });
      // The cap: over the side they do not look to.
      if (k > 0.75) {
        c.save();
        c.beginPath();
        c.arc(hx, hy, r, 0, 7);
        c.clip();
        const f = clamp(turn, -1, 1);
        if (turn > 1) dot(hx, hy, r * 1.1, tint, { w: 0 });
        else dot(hx - f * 0.257, hy + 0.302 - 0.075 * Math.abs(f), 0.355, tint, { w: pen, b: 1 });
        c.restore();
        dot(hx, hy, r, null, { w: pen });
      }
      if (cam > 0.01) inside(hx + 0.26 * clamp(turn, -1, 1), hy + 0.11, cam * 1.25, () => {
        box(0, 0, 0.17, 0.11, { w: pen, fill: PEN });
        dot(0.06 * Math.sign(turn || 1), 0, 0.03, TINT.teal, { w: pen * 0.6 });
      });
      dot(...palm(lx + top * 0.6, ly), 0.062, PAPER, { b: part(0.8, 0.9), w: pen * 0.9 });
      dot(...palm(rx + top * 0.6, ry), 0.062, PAPER, { b: part(0.88, 1), w: pen * 0.9 });
    });
  };
  /** The way the hand goes. */
  const knows = (x, y, s, { k = 1, a = 0, b = 1, color = PEN, spin = 0, w = 0.034 } = {}) => inside(x, y, s, () => ink(LOOP, { a, b, k, color, w: w / s, shaky: 0.006 / s }), spin);
  const asks = (x, y, s, k = 1, color = TEAL) => k > 0.01 && inside(x, y, s * k, () => {
    ink([[-0.1, 0.12], [-0.07, 0.21], [0.02, 0.24], [0.1, 0.17], [0.07, 0.07], [0.0, 0.01], [0, -0.06]], { w: 0.034 / s, color });
    dot(0, -0.15, 0.012, color, { w: 0.03 / s, color });
  });
  const oh = (x, y, s, k = 1) => k > 0.01 && inside(x, y, s, () => [-0.5, 0, 0.5].forEach((q) => ink([[Math.sin(q) * 0.08, Math.cos(q) * 0.08], [Math.sin(q) * (0.08 + 0.13 * k), Math.cos(q) * (0.08 + 0.13 * k)]], { color: TEAL, w: 0.034 / s })));
  const table = (x, y, half, b, a = 0) => {
    ink([[x - half, y], [x, y + 0.01], [x + half, y]], { a, b, w: 0.036 });
    ink([[x - half * 0.72, y], [x - half * 0.76, 0.3]], { a, b: clamp(b * 2 - 1), w: 0.03 });
    ink([[x + half * 0.72, y], [x + half * 0.76, 0.3]], { a, b: clamp(b * 2 - 1), w: 0.03 });
  };
  const child = (x, y, k) => k > 0.01 && inside(x, y, k, () => {
    ink([[-0.12, 0], [-0.12, 0.13], [0.08, 0.16], [0.24, 0.11], [0.25, 0.02], [0.1, -0.01], [-0.12, 0]], { fill: TINT.teal, w: 0.028 });
    dot(-0.17, 0.09, 0.075, PAPER, { w: 0.028 });
  });

  const play = (u, deep = 0) => {
    const me = one(u);
    const it = know(u);
    const steps = (from, to, n = 5) => (u > from && u < to ? Math.abs(Math.sin(((u - from) / (to - from)) * Math.PI * n)) * 0.045 : 0);
    // The floor: the first line there is.
    ink(Array.from({ length: 15 }, (_, i) => [-2.0 + i * 0.285, 0.27]), { b: seg(u, 0, 0.9), a: 0, color: '#9aa6dd', w: 0.022 });

    // ── the table with the child; it goes when it is on film ──
    const work = [seg(u, 7.5, 8.2), seg(u, 0.9, 1.6)];
    if (work[0] < 1) {
      table(0.42, 0.55, 0.46, work[1], work[0]);
      child(0.42, 0.57, seg(u, 1.4, 1.75, quick) * (1 - seg(u, 7.5, 7.8)));
    }
    // ── it is all in their head ──
    const cloud = [seg(u, 5.4, 5.95), seg(u, 1.7, 2.4)];
    if (cloud[0] < 1) {
      inside(-0.62, 2.02, 1 - 0.7 * cloud[0], () => ink(CLOUD, { a: 0, b: cloud[1], k: 1 - cloud[0], fill: PAPER }));
      dot(-0.42, 1.52, 0.045 * seg(u, 1.6, 1.75) * (1 - cloud[0]) + 0.001, PAPER, { w: 0.026 });
      dot(-0.48, 1.44, 0.028 * seg(u, 1.55, 1.7) * (1 - cloud[0]) + 0.001, PAPER, { w: 0.024 });
    }

    // ── their screen: what the camera sees becomes it, and later on the box ──
    const f = frame(u);
    const framed = seg(u, 6.9, 7.4);
    const packed = seg(u, 20.3, 20.7);
    const beam = seg(u, 6.3, 6.7) * (1 - seg(u, 7.4, 7.8));
    if (beam > 0.01) [[-0.05, 1.3, 0.4], [-0.05, 0.54, -0.4]].forEach(([, y]) => ink([[-0.3, 1.15], [mix(-0.3, -0.07, beam), mix(1.15, y, beam)]], { color: TEAL, w: 0.02, k: 0.8 }));
    const boxes = 1 - seg(u, 22.6, 23.1);
    if (framed > 0 && boxes > 0.01) box(f.x, f.y, f.w * boxes, f.h * boxes, { b: framed, fill: framed < 1 || u < 7.5 ? null : PAPER, w: 0.036 });
    if (u > 6.9 && u < 12.6) dot(f.x + f.w / 2 - 0.12, f.y + f.h / 2 - 0.11, 0.03, TEAL, { color: TEAL, k: (u < 8.6 ? (Math.sin(u * 7) > -0.2 ? 1 : 0.1) : 0) });

    // ── the way it goes: drawn as it is done, round and round while it is watched ──
    let round = {};
    if (u < 1.9) round = { b: 0 };
    else if (u < 5.4) round = { b: seg(u, 1.9, 2.75, io) };
    else if (u > 6.25 && u < 7.4) round = { b: seg(u, 6.3, 7.3, io) };
    if (u > 1.9 && boxes > 0.01) knows(it.x, it.y, it.s * boxes, { ...round, k: 1 });
    // Watched alone: a bit on, stop, back, and that once more.
    const watch = span(u, 8.7, 9.0, 19.5, 19.8);
    if (watch > 0.01) {
      const run = u < 10.2 ? seg(u, 9.0, 10.2, (k) => k) * 0.62 : u < 10.9 ? mix(0.62, 0.36, seg(u, 10.2, 10.9)) : 0.36 + 0.58 * clamp((u - 11.1) / 7);
      const [x0, x1, y] = [f.x - f.w / 2 + 0.16, f.x + f.w / 2 - 0.16, f.y - f.h / 2 + 0.12];
      ink([[x0, y], [f.x, y], [x1, y]], { color: '#aeb8e6', w: 0.02, k: watch, b: watch });
      dot(mix(x0, x1, run), y, 0.032, PEN, { k: watch });
      const i = run * 40;
      const p = LOOP[Math.floor(i)];
      dot(it.x + p[0] * it.s, it.y + p[1] * it.s, 0.042, TEAL, { color: TEAL, k: watch });
      const back = span(u, 10.2, 10.3, 10.8, 10.9);
      if (back > 0.01) [0, 0.13].forEach((dx) => ink([[f.x - 0.02 + dx, f.y + 0.1], [f.x - 0.13 + dx, f.y], [f.x - 0.02 + dx, f.y - 0.1], [f.x - 0.02 + dx, f.y + 0.1]], { color: TEAL, k: back, fill: TINT.teal }));
      // That bit. A colleague asks about it, and it is drawn once more.
      const bit = Math.max(span(u, 11.7, 12.2, 13.6, 13.9), span(u, 14.9, 15.5, 19.4, 19.8));
      if (bit > 0.01) knows(it.x, it.y, it.s, { a: 0.36, b: 0.36 + 0.3 * bit, color: TEAL, w: 0.06 });
    }
    oh(me.x + 0.05, me.y + 1.12 * me.s, 1.1, span(u, 11.7, 11.85, 12.2, 12.4));

    // ── who has the idea: with the camera, and off again ──
    const p = { x: mix(2.35, 1.12, seg(u, 3.0, 4.0, io)) + 1.35 * seg(u, 5.5, 6.6, io) };
    if (u > 2.9 && u < 6.7) {
      const has = u < 4.5;
      who({ x: p.x, y: 0.3 + steps(3.0, 4.0) + steps(5.5, 6.6) + 0.1 * span(u, 5.1, 5.2, 5.2, 5.35), s: 0.98, turn: u < 5.5 ? -0.8 : 0.85, tint: TINT.pale, lx: has ? -0.42 : -0.28, ly: has ? 0.56 : 0.34, k: 1, rx: -0.2 + 0.48 * seg(u, 4.4, 4.7), ry: has ? 0.5 : 0.34 });
      if (has) box(p.x - 0.5, 0.88, 0.19, 0.125, { fill: PEN });
      else if (u < 5) {
        const k = seg(u, 4.5, 5.0);
        box(mix(p.x - 0.5, -0.36, k), mix(0.88, 1.15, k) + 0.35 * Math.sin(Math.PI * k), 0.19, 0.125, { fill: PEN });
      }
      asks(p.x, 1.62, 0.9, span(u, 3.3, 3.5, 4.3, 4.5) * (deep ? 0 : 1));
    }

    // ── round the table ──
    // First whoever is there, and then the table: behind them, as one draws that. And it goes before they do.
    const laid = [seg(u, 19.6, 20.1), seg(u, 16.6, 17.2)];
    if (laid[1] > 0 && laid[0] < 1) {
      const { x, y, half, deep: far } = ROUND;
      ink([[x - half, y], [x - half * 0.93, y + far], [x, y + far + 0.01], [x + half * 0.93, y + far], [x + half, y]], { a: laid[0], b: laid[1], w: 0.026 });
      ink([[x - half, y], [x, y + 0.01], [x + half, y]], { a: laid[0], b: laid[1], w: 0.036 });
      // Its legs where one sees them: between who is there.
      [[0.02, -0.03], [0.86, 0.03]].forEach(([lx, out]) => ink([[lx, y], [lx + out, 0.28]], { a: seg(laid[0], 0.3, 0.7), b: seg(laid[1], 0.5, 1), w: 0.03 }));
    }
    if (u > 15.9 && u < 20.6) TABLE.forEach(([x, tint, late], i) => {
      const k = seg(u, 16.0 + late, 16.7 + late) * (1 - seg(u, 19.9 + late * 0.5, 20.4 + late * 0.5));
      const up = span(u, 17.0 + i * 0.35, 17.2 + i * 0.35, 17.7 + i * 0.35, 17.95 + i * 0.35);
      const nods = 0.03 * Math.abs(Math.sin((u - 19) * 8)) * span(u, 19, 19.2, 19.7, 19.8);
      // (Up goes the hand on the side of the screen.)
      who({ x, y: NEAR.y - nods, s: NEAR.s, turn: x < 0.6 ? 0.85 : -0.85, tint, k, ...(x < 0.6 ? { lx: -0.2, ly: 0.38, rx: mix(0.24, 0.34, up), ry: mix(0.38, 0.92, up) } : { lx: mix(-0.24, -0.34, up), ly: mix(0.38, 0.92, up), rx: 0.2, ry: 0.38 }) });
      asks(x, 1.33, 0.8, up);
      // What they make of it: at first every one of them another way up.
      const got = seg(u, 18.0 + i * 0.25, 18.4 + i * 0.25, quick) * (1 - seg(u, 19.7, 20));
      knows(x, 1.36, 0.17 * got + 0.001, { k: got, spin: [2.4, -1.7, 1.2][i] * (1 - seg(u, 18.7 + i * 0.12, 19.3 + i * 0.12, io)), w: 0.026, color: TEAL });
    });

    // ── one colleague ──
    const cx = mix(2.45, 1.82, seg(u, 12.9, 13.7, io));
    if (u > 12.8 && u < 20.6) {
      const table_ = seg(u, 15.8, 16.5, io);
      const points = Math.max(span(u, 14.0, 14.3, 15.0, 15.3), span(u, 15.2, 15.3, 15.5, 15.6));
      const leaves = seg(u, 20.0, 20.5);
      who({ x: mix(cx, 1.3, table_), y: mix(0.3, NEAR.y, table_) + steps(12.9, 13.7, 4), s: mix(0.94, NEAR.s, table_), turn: -0.8, tint: TINT.teal, lx: mix(-0.28, -0.5, points), ly: mix(0.34, 0.92, points), k: 1 - leaves });
      asks(mix(cx, 1.3, table_) + 0.02, 1.62, 0.95, span(u, 13.8, 14.0, 15.1, 15.3));
      oh(cx, 1.45, 1.1, span(u, 15.5, 15.65, 15.85, 16.0));
    }

    // ── it is sent on ──
    if (u > 20.7 && u < 23.5) {
      const bow = seg(u, 20.6, 20.9) * boxes;
      if (bow > 0.01) {
        ink([[0.45, 0.42], [0.45, 0.9]], { color: TEAL, b: bow });
        [-1, 1].forEach((s_) => ink(ring(10, (a) => [0.45 + s_ * (0.09 + 0.08 * Math.cos(a)), 0.98 + 0.045 * Math.sin(a)]), { color: TEAL, b: bow }));
      }
      SENT.forEach(([x, y, tint], i) => {
        const k = seg(u, 21.0 + i * 0.22, 21.8 + i * 0.22, io);
        const here = 1 - seg(u, 22.8, 23.4);
        if (k <= 0 || here <= 0.01) return;
        const [bx, by] = [mix(0.45, x - 0.02, k), mix(0.72, y + 0.62, k) + 0.5 * Math.sin(Math.PI * k)];
        const lands = seg(u, 21.7 + i * 0.22, 22.0 + i * 0.22);
        who({ x: x + 0.34, y, s: 0.62, turn: -0.6, tint, k: seg(u, 20.9 + i * 0.2, 21.6 + i * 0.2) * here, lx: mix(-0.28, -0.36, lands), ly: mix(0.34, 0.86, lands), cam: seg(u, 22.1 + i * 0.15, 22.35 + i * 0.15, quick) * here });
        box(bx, by, 0.26 * here, 0.21 * here, { fill: PAPER });
        knows(bx, by, 0.1 * here, { w: 0.022, color: TEAL });
      });
    }

    // ── and they teach it: a whiteboard, and on that … ──
    const board = seg(u, 23.0, 23.8);
    if (board > 0) {
      const [bx, by, bs] = [0.42, 1.36, 0.44];
      box(bx, by, SHEET.w * bs, SHEET.h * bs, { b: board, fill: PAPER, w: 0.04 });
      [-0.6, 0.6].forEach((x) => ink([[bx + x, by - (SHEET.h * bs) / 2], [bx + x * 1.12, 0.29]], { b: seg(u, 23.5, 23.9) }));
      if (u > 24.1 && deep < 2) inside(bx, by - (SHEET.h * bs) / 2, bs, () => {
        c.beginPath();
        c.rect(-SHEET.w / 2 + 0.05, 0.05, SHEET.w - 0.1, SHEET.h - 0.1);
        c.clip();
        play((u - 24.1) * 1.9, deep + 1);
      });
      // Whoever is watching: we see them from behind, as we see …
      [[-0.32, TINT.teal], [0.46, TINT.pale], [1.24, TINT.mist]].forEach(([x, tint], i) => {
        const k = seg(u, 23.7 + i * 0.2, 24.4 + i * 0.2);
        const hand = i === 1 ? span(u, 25.2, 25.4, 26.1, 26.3) : 0;
        who({ x, y: 0.02 + 0.02 * Math.sin(u * 5 + i * 2) * k, s: 0.72, turn: 2, tint, k, rx: mix(0.28, 0.36, hand), ry: mix(0.34, 1.0, hand) });
      });
    }

    // ── and the one it is about ──
    const cam = seg(u, 4.98, 5.02) * (1 - seg(u, 7.7, 8.0));
    const seat = span(u, 8.8, 9.0, 15.5, 15.8);
    if (seat > 0.01) ink([[me.x - 0.36, 0.72], [me.x - 0.33, 0.43], [me.x + 0.16, 0.39], [me.x + 0.16, 0.29]], { b: seat, w: 0.03 });
    who({ ...me, y: me.y + steps(7.8, 8.7) + steps(15.7, 16.4, 4) + steps(20.1, 20.9, 4) + steps(23, 23.6, 3), k: seg(u, 0.3, 1.5), cam });
    if (cam > 0.5) oh(me.x + 0.3, me.y + 1.12, 0.9, span(u, 5.0, 5.12, 5.3, 5.45));
    // What the hand does while it works; and the hand at the board has a pen.
    if (u > 23.9) ink([[me.x + me.rx * me.s + 0.03, me.y + me.ry * me.s], [me.x + me.rx * me.s + 0.14, me.y + me.ry * me.s + 0.07]], { color: TEAL, w: 0.045 });
  };

  /** Title `n`, written as far as `p`; `small`: 0 over the whole board, 1 in the corner. */
  const title = (n, p, small) => {
    const word = WRITTEN[n];
    const [x0, y0] = [-word.wide / 2, LOW];
    const k = mix(1, CORNER.k, small);
    c.save();
    c.translate(mix(x0, CORNER.x, small), mix(y0, CORNER.y, small));
    c.scale(k, k);
    c.translate(-x0, -y0);
    word.strokes.forEach(({ points, from, till, under }) => p > from && ink(points, { b: clamp((p - from) / (till - from)), w: mix(under ? 0.06 : 0.085, under ? 0.09 : 0.115, small), color: under ? TEAL : PEN, shaky: 0.006 / k }));
    c.restore();
  };

  /** It is being run back: what was there rushes by, and the sign for it in the corner. */
  const rushes = (k, t) => {
    for (let i = 0; i < 9; i += 1) {
      const long = 0.5 + 1.1 * rnd(i * 3.7 + 1);
      const x = ((t * (3.4 + 2.2 * rnd(i * 5.1)) + 7 * rnd(i * 9.3)) % (SHEET.w + 2 * long)) - SHEET.w / 2 - long;
      const y = 0.16 + (SHEET.h - 0.3) * ((i + 0.5 * rnd(i * 2.9)) / 9);
      ink([[x - long / 2, y], [x, y + 0.004], [x + long / 2, y]], { color: '#c3cbf2', w: 0.02, k: 0.75 * k });
    }
  };
  // (Every corner three points close together: a line here goes round its points, and with one of them for a corner they were two drops, or quotation marks.)
  const WEDGE = [[0.2, 0.15], [0, 0], [0.2, -0.15]].flatMap(([x, y], i, all) => {
    const to = ([a, b]) => [mix(x, a, 0.09), mix(y, b, 0.09)];
    return [to(all.at(i - 1)), [x, y], [x, y], to(all[(i + 1) % 3])];
  });
  const sign = (k) => [0, 0.23].forEach((dx) => ink([...WEDGE, WEDGE[0]].map(([x, y]) => [1.52 + dx + x, 2.17 + y]), { color: TEAL, fill: TINT.teal, w: 0.034, shaky: 0.004, k }));

  let last = '';
  return {
    texture,
    canvas,
    titles: TITLES,
    draw(u, { wiped = [], gone = 0, title: now = null, chapter = -1, back = null, boil = null } = {}) {
      const frame_ = Math.floor(clamp(u, 0, LASTS) * RATE + 1e-6);
      const q = now?.q ?? 0;
      const boils = Math.floor((u + q) * RATE * 0.6 + 1e-6); // done, it still lives
      // (While a word is written there are more of them: the line has to keep up with the hand.)
      const key = `${frame_} ${boils} ${wiped.length} ${gone.toFixed(2)} ${chapter} ${now ? Math.floor(q * 24) : ''} ${back ? back.t : ''}`;
      if (key === last) return;
      last = key;
      nth = boil ?? boils;
      line = 0;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, canvas.width, canvas.height);
      if (gone < 1 && u >= 0) {
        c.setTransform(DOTS, 0, 0, -DOTS, canvas.width / 2, canvas.height);
        const comes = now ? seg(q, TITLE.small, TITLE.small + 0.42, quick) : 1;
        const aside = now ? (q < TITLE.small ? -seg(q, 0.08, TITLE.off, falls) : 1 - comes) * (SHEET.w + 0.1) : 0;
        if (Math.abs(aside) < SHEET.w) {
          c.save();
          c.translate(aside, 0);
          if (back) rushes(back.k, back.t);
          play(clamp(frame_ / RATE, 0, LASTS));
          // (The one before goes off with what was under it.)
          if (chapter >= 0 && (!now || q < TITLE.small)) title(chapter, 1, 1);
          if (back) sign(back.k);
          c.restore();
        }
        if (now) title(now.n, along(q), io(clamp((q - TITLE.small) / 0.42)));
        if (wiped.length > 1) {
          c.globalCompositeOperation = 'destination-out';
          c.globalAlpha = 1;
          c.lineWidth = 0.62;
          c.beginPath();
          c.moveTo(...wiped[0]);
          wiped.slice(1).forEach((p) => c.lineTo(...p));
          c.stroke();
        }
      }
      texture.needsUpdate = true;
    },
    dispose: () => texture.dispose(),
  };
}
