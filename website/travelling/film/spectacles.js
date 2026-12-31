/**
 * spectacles.js: what the lawyer has on his nose (lawyer.js). "Give him annoying glasses" (the owner, 2026-12-31). Two pairs went before these: one as if drawn with a pen ("wrong rendering
 * style"), and one that was all rim ("those look like swimming goggles, produce a sheet of various glasses from which to select first"). So here is a drawer of them, by number, and `WORN` is
 * the one he has on. The sheet: `node scripts/film-strip.mjs … offer --worn 3`.
 *
 *   const specs = spectacles(n)      a group for on a head, or null
 *   specs.slides(k, up)              0 where they belong, 1 down on his nose, if he had one; `up` (0..1): just pushed back, and then they gleam
 */
import * as THREE from 'three';
import { HEAD, ball, clamp, clay, mesh, mix, v3 } from './kit.js';

/** None, until the owner has picked one. */
export const WORN = null;

const DARK = '#4a5270';
const SLATE = '#6d7898';
const STEEL = '#a9b4cc';
/** A rounded something: `n` 1 is a circle, less is squarer; `f`: what is done to a point of it afterwards. */
const oval = (w, h, n = 1, f = (x, y) => [x, y]) => Array.from({ length: 48 }, (_, i) => {
  const [c, s] = [Math.cos((i / 48) * Math.PI * 2), Math.sin((i / 48) * Math.PI * 2)];
  return f(w * Math.sign(c) * Math.abs(c) ** n, h * Math.sign(s) * Math.abs(s) ** n);
});
/**
 * `rim`: how thick; `brow`: its upper half that much thicker; `half`: only that upper half; `apart`: from the middle to the middle of a glass; `y`: how high; `tip`: how far down they come;
 * `arms`: how thick, 0 none; `one`: only over his one eye; `chain`: a cord round his neck; `bars`: how many bridges.
 */
export const KINDS = {
  1: { name: 'Round wire', shape: oval(0.095, 0.095), rim: 0.0085, tone: SLATE, apart: 0.125, arms: 0.008 },
  2: { name: 'Round horn-rimmed', shape: oval(0.1, 0.098), rim: 0.017, tone: DARK, apart: 0.135, arms: 0.012 },
  3: { name: 'Half-moons', shape: oval(0.095, 0.075, 1, (x, y) => [x, Math.min(y, 0.012)]), rim: 0.0095, tone: SLATE, apart: 0.12, y: 0.02, arms: 0.008, tip: 1.2 },
  4: { name: 'Half-moons on a cord', shape: oval(0.095, 0.07, 0.8, (x, y) => [x, Math.min(y, 0.014)]), rim: 0.012, tone: DARK, apart: 0.12, y: 0.02, arms: 0.009, chain: true, tip: 1.2 },
  5: { name: 'Narrow readers', shape: oval(0.1, 0.045, 0.5), rim: 0.012, tone: DARK, apart: 0.128, y: 0.04, arms: 0.01 },
  6: { name: 'Browline', shape: oval(0.102, 0.08, 0.7), rim: 0.0075, brow: 0.02, tone: DARK, under: STEEL, apart: 0.133, arms: 0.012 },
  7: { name: 'Big square', shape: oval(0.118, 0.092, 0.42), rim: 0.019, tone: DARK, apart: 0.15, arms: 0.015 },
  8: { name: 'Eighties aviator', shape: oval(0.12, 0.105, 0.82, (x, y) => [x * (1 + 0.55 * Math.max(0, y)) + (y < 0 ? -y * 0.22 : 0), y * (y < 0 ? 1.1 : 0.75)]), rim: 0.0085, tone: SLATE, apart: 0.145, arms: 0.008, bars: 2 },
  9: { name: 'Pince-nez', shape: oval(0.082, 0.074), rim: 0.0095, tone: SLATE, apart: 0.1, y: 0.05, arms: 0 },
  10: { name: 'Monocle', shape: oval(0.105, 0.105), rim: 0.013, tone: SLATE, apart: 0.145, arms: 0, one: true, chain: true },
  11: { name: 'Owl', shape: oval(0.148, 0.145), rim: 0.0125, tone: DARK, apart: 0.175, y: 0.07, arms: 0.01 },
  12: { name: 'Tiny, at the tip', shape: oval(0.062, 0.046), rim: 0.01, tone: DARK, apart: 0.082, y: -0.02, arms: 0.008, tip: 1.3 },
};

const tube = (points, r, stuff, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed, 'catmullrom', 0.5), points.length * 3, r, 10, closed), stuff);

export function spectacles(n = WORN) {
  const kind = KINDS[n];
  if (!kind) return null;
  const { shape, rim, brow, tone, under = tone, apart, y = 0.09, arms, tip = 1, one = false, chain = false, bars = 1 } = kind;
  const g = new THREE.Group();
  const [stuff, thin] = [clay(tone), clay(under)];
  const pane = new THREE.MeshBasicMaterial({ color: '#c9dcf6', transparent: true, opacity: 0.5, depthWrite: false });
  const light = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false });
  const r = HEAD.r;
  const front = Math.sqrt(r * r - apart * apart - y * y) + 0.045;
  const wide = Math.max(...shape.map(([x]) => x));
  const gleams = [];
  for (const side of one ? [1] : [-1, 1]) {
    const eye = new THREE.Group();
    // (Drawn for his left eye, on our right; the other is its mirror image.)
    const points = shape.map(([a, b]) => v3(a * side, b, 0));
    eye.add(tube(points, rim, thin, true));
    if (brow) {
      const upper = points.slice(1, 24);
      eye.add(tube(upper, brow, stuff), ...[upper[0], upper.at(-1)].map((at) => { const o = ball(brow, stuff); o.position.copy(at); return o; }));
    }
    const flat = new THREE.Shape(points.map((p) => new THREE.Vector2(p.x, p.y)));
    const glass = new THREE.Mesh(new THREE.ShapeGeometry(flat), pane);
    // What shines in it: a strip across, cut off by the glass.
    const top = Math.max(...shape.map(([, b]) => b));
    const foot = Math.min(...shape.map(([, b]) => b));
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.02, (top - foot) * 0.62), light);
    strip.rotation.z = -0.42;
    strip.position.set(-wide * 0.42, (top + foot) / 2 + (top - foot) * 0.06, 0.004);
    strip.renderOrder = 1;
    gleams.push([strip, wide]);
    eye.add(glass, strip);
    eye.position.set(side * apart, y, front);
    eye.rotation.set(-0.05, side * 0.16, 0);
    g.add(eye);
    if (arms) {
      // From the outer end of the rim to behind his ear: along his head, and not round it like a strap.
      const from = v3(side * (apart + wide * 0.98), y + (brow ? 0.045 : 0.02), front - 0.03);
      const ear = v3(side * r * 1.0, y + 0.03, -0.03);
      g.add(tube([from, v3(side * r * 0.86, y + 0.03, r * 0.56), v3(side * r * 0.985, y + 0.03, r * 0.22), ear], arms, stuff));
    }
  }
  if (!one) {
    const gap = apart - wide;
    for (let i = 0; i < bars; i += 1) {
      const up = y + 0.012 + i * 0.05 + (brow ? 0.035 : 0);
      const out = gap + (i ? 0.04 : 0.012); // (the second one goes on into the rims, that are round there)
      g.add(tube([v3(-out, up, front), v3(0, up + (i ? 0.004 : 0.018), front + 0.012), v3(out, up, front)], Math.max(rim * 0.95, brow ? 0.012 : 0), stuff));
    }
  }
  if (chain) {
    // Down from the end of it, along his cheek.
    const c = (side) => { const x0 = side * (apart + wide); return tube([v3(x0, y, front - 0.02), v3(side * r * 0.86, y - 0.12, r * 0.5), v3(side * r * 0.82, y - 0.27, r * 0.36), v3(side * r * 0.6, -r * 0.86, r * 0.1)], 0.0065, thin); };
    g.add(...(one ? [c(1)] : [c(-1), c(1)]));
  }
  g.rotation.z = one ? 0 : 0.05;
  g.slides = (k, up = 0) => {
    g.rotation.x = 0.2 * tip * clamp(k);
    const glints = up > 0 && up < 1 ? up : 0;
    gleams.forEach(([o, w]) => { o.position.x = mix(-w * 0.42, w * 0.42, glints); });
  };
  g.slides(0.4);
  return g;
}
