/**
 * What do you record? How many cameras there are, and what each of them sees.
 *
 * (The owner, 2026-12-23, of a frame that went over a pale room: "This slide
 * is also very abstract. I don't understand it … clearer would be if you show
 * the FoV lines like you did with the first person transition, only now the
 * FOV's from multiple points merge together into a single collage … Feel free
 * to build an entirely new scene.")
 *
 * JOURNEY. The screen is pushed in, past the bed, to behind it. The room is
 * there: a child, four people at work round it, a trolley, a monitor.
 * PLACE. Out of every camera comes what it sees, as out of the one on his
 * forehead (rounds.js): four lines, and a frame where they end. Along them we
 * go in: through the lens, and the window is what it sees. Then we draw back,
 * and that was a picture on the screen. Then the next. ("The sight line funnels
 * should move in and out of it like the first person transition … not just as
 * a secondary screen.") Some that come later let go of their lines and fly
 * there. Some are close, some have everybody in them. The room is always the
 * same; the answer is in the cameras.
 *   Leiden        puts it together (the owner, 2026-12-24: "This slide should be about assembling
 *                 footage to enrich it, like by adding monitor data. BUT then you can use that same scene to
 *                 convey the point from Leiden in regards to privacy"). The one on the hands; under it what
 *                 the monitor says, in the same seconds: with every squeeze of the balloon its line
 *                 comes up; beside it the one that sees the room, with a voice. Then what anybody could be
 *                 recognised in goes out of focus, and away; the hands, and what they did, stay (`COMPOSED`).
 *   Vienna        that one and the glasses, and one piece of the work after
 *                 another: some stay behind as a picture. A long list.
 *   Philadelphia  one straight over the bed, everybody, and the monitor.
 *   Melbourne     one, small. A hand holds it up to the bracket on the bed, and
 *                 it leaps on. Wide: it has the monitor in it. It gets warm, and they wait.
 * What the monitor says goes along everywhere: it comes off its glass, and up.
 *
 * WHO IS THERE has a post, as on the bridge of a ship (the owner, 2026-12-23: "the overview
 * camera earns its role better if the assistants are walking around the place (but disciplined
 * and purposeful and restrained, only moving when they need to but still not positioned in a
 * huddle. More like the bridge of a navy vessel on their stations)"). One at the head and one
 * across from them have their hands on the child, and stay. The others are at the counter, at the
 * trolley, at the monitor, and with the log, at the back; most face their own work. One errand at
 * a time (`WATCH`): to bring something, to write down what the monitor says, to ask what
 * that was, to call out a number. Each has their own lane, and is back at their post after it.
 *
 * (The owner, 2026-12-23, of the first of these: "the right idea but too
 * convoluted. The overhanging monitor screen should be much larger even to the
 * point where it goes behind the navbar. The multiple viewpoint funnels are
 * intersecting and creating a jumble so make them take turns … make sure that
 * lifesign scanner providing data is also included … remove the tripods and
 * arms … it'd be nice if the collage cycled in like a dynamic split screen that
 * so many reconstructions use.") So: the screen hangs from the ceiling and is as
 * large as it gets; one pair of lines at a time; and when all pictures are there
 * they come and go on it (`split`): one, a few beside it, another one.
 *
 * What is on the screen is not drawn for it: `record` puts the film's own
 * camera where theirs is, and looks. One picture at a time, so it costs one
 * small picture a frame. A picture that is ready stays as it was; if it was never
 * made (you came in later) it is made as yet, at its own moment (`pose`).
 *
 * All places in the room are in its own measure, `K` of the film's.
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads as leads_ } from '../pointing.js'; // (`leads` here: whose picture is the largest)
import { TRACE } from '../trace.js';
import { picture } from '../cel.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { headcam } from '../headcam.js';
import { BOX, HOME, makeHero } from '../hero.js';
import { monitored, placed } from '../carry.js';
import { brings } from '../brings.js';
import { BROW, headset } from '../thinker.js';
import { grasp, hold as lays, poses } from '../acting.js';
import { improv, settles } from '../improv.js';
import { INK, ROLE, ball, breath, clamp, clay, ease, grow, mesh, mix, motes, person, pill, rim, rnd, seg, slab, span, v3 } from '../kit.js';
import { PEOPLE as WEARS, THINGS as ROOM_, colour, daylit, develops, inColour } from '../footage.js';
import { chat } from './asks.js';

const JOURNEY = 6.4;
const TURNS = 3; // seconds a passage between two units takes
/** Who goes there does not take the screen along. */
const EMPTY_HANDED = ['fork', 'yours'];
const LEAVES = 1.25; // of which the unit you leave has so many, to come out of what you were in
const WAITS = 1.3; // and the cameras of the next begin then
const K = 0.76;
const SIZE = 1.52; // of the people
const BACK = -3.2;
const HANGS = { x: 0.12, y: 4.36, z: -2.1, s: 2.2 }; // the screen, over their heads: so large that its top is behind the bar

/** The monitor's lines, on its own glass. */
function drawnOn(material, extra, now) {
  material.onBeforeCompile = (s) => {
    s.uniforms.fNow = now;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOwn;').replace('#include <project_vertex>', '#include <project_vertex>\nvOwn=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOwn; uniform float fNow;').replace('#include <color_fragment>', `#include <color_fragment>\nvec3 own=diffuseColor.rgb; ${extra}\ndiffuseColor.rgb=own;`);
  };
  material.customProgramCacheKey = () => 'recorded monitor';
  return material;
}

/** The same form with fewer triangles: what is baked is small in the picture, and there is much of it. */
const lighter = ({ type, parameters: p }) => {
  if (type === 'CapsuleGeometry') return new THREE.CapsuleGeometry(p.radius, p.height ?? p.length, 5, 14);
  if (type === 'SphereGeometry') return new THREE.SphereGeometry(p.radius, 28, 18);
  return null;
};
/** Everything in a group as one mesh, each part in its own colour. */
function bake(group, material) {
  group.updateMatrixWorld(true);
  const parts = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const form = lighter(o.geometry) ?? o.geometry;
    const g = form.index ? form.toNonIndexed() : form.clone();
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    g.applyMatrix4(o.matrixWorld);
    const c = o.material.color;
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) c.toArray(colors, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(g);
    o.material.dispose();
  });
  return mesh(mergeGeometries(parts), material);
}
const put = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
const all = (...parts) => new THREE.Group().add(...parts);
const rod = (r, h, material, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 28), material);
/** A soft tube along points. */
const tube = (points, r, material) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => v3(...p))), 40, r, 10), material);


// ── the things of the work ───────────────────────────────────────────
const slabBall = (r, long, color) => {
  const b = ball(r, clay(color));
  b.scale.set(long, 1, 1);
  return b;
};
const ring = (r, thick, material) => mesh(new THREE.TorusGeometry(r, thick, 12, 48), material);
const [WHITE, SKY, IRIS, MINT, TEAL, DEEP] = [INK.porcelain, INK.sky, INK.iris, INK.mint, INK.teal, INK.indigo];
/** The things of the work, in the order in which Vienna films them: what you know at once first, those are seen from close by. */
const BRING = [
  // Fluids: a bag and what drips from it.
  () => all(put(slab(0.42, 0.52, 0.16, clay(WHITE), { r: 0.1 }), 0, 0.12, 0), put(slab(0.34, 0.27, 0.19, clay(MINT), { r: 0.08 }), 0, 0.02, 0), put(rod(0.045, 0.14, clay(IRIS)), 0, -0.2, 0), put(ring(0.07, 0.024, clay(IRIS)), 0, 0.45, 0)),
  // A puncture: a slender syringe.
  () => all(put(all(rod(0.1, 0.44, clay(WHITE)), put(rod(0.105, 0.2, clay(TEAL)), 0, -0.1, 0), put(rod(0.03, 0.26, clay(IRIS)), 0, 0.34, 0), put(rod(0.12, 0.04, clay(IRIS)), 0, 0.48, 0), put(rod(0.15, 0.035, clay(WHITE)), 0, 0.22, 0), put(rod(0.014, 0.26, clay(INK.slate)), 0, -0.34, 0)), 0, 0.04, 0, 0, 0, 1.0)),
  // The first care: a stethoscope.
  () => all(tube([[-0.26, 0.34, 0], [-0.24, 0.08, 0], [0, -0.1, 0.02], [0.24, 0.08, 0], [0.26, 0.34, 0]], 0.032, clay(DEEP)), tube([[0, -0.1, 0.02], [0.05, -0.22, 0.06], [0.3, -0.24, 0.08], [0.48, -0.08, 0.06]], 0.032, clay(DEEP)), put(rod(0.12, 0.07, clay(MINT)), 0.5, 0, 0.06, Math.PI / 2), put(ball(0.05, clay(WHITE)), -0.26, 0.36, 0), put(ball(0.05, clay(WHITE)), 0.26, 0.36, 0)),
  // A line: a little tap, a soft tube, and the two wings it is stuck down with.
  // (It was a coil of three rings. The owner: "These large gyroscope things read poorly".)
  () => all(
    put(all(rod(0.085, 0.26, clay(WHITE)), put(rod(0.1, 0.05, clay(IRIS)), 0, 0.15, 0), put(rod(0.035, 0.3, clay(IRIS), 0.035), 0, 0.02, 0, Math.PI / 2)), -0.3, 0.12, 0),
    tube([[-0.3, 0, 0], [-0.29, -0.2, 0.02], [-0.08, -0.27, 0.04], [0.06, -0.08, 0.04], [0.2, 0.04, 0.03], [0.34, -0.08, 0.02]], 0.032, clay(TEAL)),
    put(slab(0.32, 0.17, 0.05, clay(MINT), { r: 0.024 }), 0.38, -0.13, 0.02, 0, 0, -0.7), put(ball(0.055, clay(IRIS)), 0.37, -0.12, 0.05),
  ),
  // Drainage: a bottle.
  () => all(put(rod(0.2, 0.36, clay(WHITE)), 0, 0.02, 0), put(rod(0.206, 0.16, clay(TEAL)), 0, -0.07, 0), put(rod(0.1, 0.1, clay(IRIS)), 0, 0.25, 0), tube([[0, 0.28, 0], [0.02, 0.46, 0], [0.26, 0.44, 0], [0.34, 0.18, 0.02], [0.42, -0.1, 0.02]], 0.026, clay(IRIS))),
  // Surgery: the lamp.
  () => all(put(all(rod(0.42, 0.1, clay(WHITE), 0.3), put(rod(0.36, 0.03, clay(SKY)), 0, -0.06, 0), ...[0, 1, 2, 3, 4].map((i) => put(ball(0.075, clay(MINT)), Math.sin(i * 1.257) * 0.23, -0.07, Math.cos(i * 1.257) * 0.23)), put(rod(0.03, 0.16, clay(IRIS)), 0, -0.12, 0)), 0, 0.12, 0, -0.95)),
];

// ── who is there ─────────────────────────────────────────────────────
const PEOPLE = [
  { at: [-1.03, -1.42], turn: 0.28, tone: ROLE.doctor, lean: 0.5 }, // at the head
  { at: [0.92, -1.52], turn: -0.28, tone: ROLE.nurse, lean: 0.5 }, // across from them
  { at: [-3.0, -1.0], turn: -1.57, tone: ROLE.nurse, lean: 0.15 }, // at the counter
  { at: [2.65, -0.62], turn: 0.05, tone: ROLE.doctor, lean: 0.05 }, // at the trolley
  { at: [2.55, -2.1], turn: 1.3, tone: '#93a5cf', lean: 0.05 }, // at the monitor
  { at: [-2.1, -2.5], turn: 0.9, tone: ROLE.other, lean: 0.05 }, // with the log
];
/** What they get up for: where they are, `v` seconds into it (`r`: which way they face, never the long way round). */
const BEDSIDE = { x: -2.26, z: -0.12, r: 1.5 }; // (beside whoever is at the head, not in them)
const at_ = (i) => ({ x: PEOPLE[i].at[0], z: PEOPLE[i].at[1], r: PEOPLE[i].turn });
const ERRANDS = {
  // From the counter: something for whoever is at the head, a hand on the child, and back.
  brings: { who: 2, lasts: 8.6, way: poses([[0, at_(2)], [1.1, { r: -1.57 }], [1.7, { r: 1.17 }], [1.5, { x: -3.0, z: -1.0 }], [2.9, BEDSIDE], [6.0, { r: BEDSIDE.r }], [6.3, { x: BEDSIDE.x, z: BEDSIDE.z }], [6.7, { r: -1.9 }], [7.7, at_(2)]]) },
  // Along the back to the monitor; what it says is written down; and back.
  logs: { who: 5, lasts: 12, way: poses([[0, at_(5)], [0.6, { r: 1.57 }], [0.5, { x: -2.1, z: -2.5 }], [2.2, { z: -2.62 }], [4.1, { x: 1.25, z: -2.65 }], [4.0, { r: 1.57 }], [4.5, { r: 0.9 }], [7.5, { r: 0.9 }], [8.1, { r: -1.57 }], [7.9, { x: 1.25, z: -2.65 }], [9.8, { z: -2.62 }], [11.3, { x: -2.1, z: -2.5 }], [11.2, { r: -1.57 }], [11.9, { r: 0.9 }]]) },
  // A step up to whoever is at the head: what was that? It is written down.
  asks: { who: 5, lasts: 6, way: poses([[0, at_(5)], [0.4, { x: -2.1, z: -2.5 }], [1.2, { x: -2.0, z: -1.9, r: 1.05 }], [4.6, { x: -2.0, z: -1.9, r: 1.05 }], [5.5, at_(5)]]) },
  // Not a step: a number, called out to the head of the bed.
  calls: { who: 4, lasts: 3.2, way: poses([[0, at_(4)]]) },
};
const WATCH = improv(Object.fromEntries(Object.entries(ERRANDS).map(([name, { lasts }]) => [name, [lasts, lasts]])), { seed: 6, pause: [0.3, 1.5], first: 'brings' });
/** `x`, `y`, `z` as whoever stands like `s` has it. */
const from_ = (s, x, y, z) => [s.x + x * Math.cos(s.r) + z * Math.sin(s.r), y, s.z - x * Math.sin(s.r) + z * Math.cos(s.r)];
/** What is lying on the counter, and who takes it along. */
const COUNTER = { x: -3.98, y: 0.68, z: -1.0 };
const TRAY = [COUNTER.x + 0.2, COUNTER.y + 0.05, COUNTER.z + 0.05];
/** Where the child's face is, and where each lays their hands (left, right). */
const FACE = [-0.32, 1.23, -0.13]; // (on the child as it is since 2026-12-28, its head is larger)
const TOUCH = [
  [[-0.72, 1.42, -0.3], [-0.24, 1.3, -0.3]], // round the balloon, and the cup on the face
  [[0.42, 1.18, -0.36], [0.1, 1.24, -0.16]],
  [[-0.72, 1.02, 0.3], [-0.78, 1.02, -0.06]], // only when they have come to the bed
];
const CHILD = [0, 1.14, -0.1];
/** The bracket on the bed: what Melbourne's camera is caught by. */
const POST = { x: -1.42, z: 0.5, tall: 2.3 };
const DOCK = v3(POST.x + 0.2, POST.tall + 0.06, POST.z);
/** How it gets there, by whoever stands at the bed, turned to it: out from under their head, and up before them at arm's length (their right, height, ahead). */
const TO_DOCK = Math.atan2(DOCK.x - BEDSIDE.x, DOCK.z - BEDSIDE.z);
const LIFTS = new THREE.CatmullRomCurve3([v3(0.1, 0.5, 0.25), v3(0.08, 0.45, 1.02), v3(0.04, 1.4, 1.06), v3(0.02, DOCK.y - 0.02, 1.08)]);
const SCREENED = { x: 3.95, y: 2.0, z: -1.85, ry: -0.5 }; // the monitor's face
const TROLLEY = { x: 2.85, y: 0.62, z: 0.62 };
/** Where thing `i` lies on it. */
const lies = (i) => [TROLLEY.x + ((i % 3) - 1) * 0.46, TROLLEY.y + 0.14, TROLLEY.z + (i < 3 ? -0.17 : 0.2)];

// ── the cameras ──────────────────────────────────────────────────────
// Where it is, what it looks at, how wide it is open (the tangent of half its
// height), where its frame is, on the way there; `up`: what is up in the picture.
const [LEFT, RIGHT, WORN, SMALL, ROOM, SIGNAL] = [0, 1, 2, 3, 4, 5];
const RATIO = 1.5;
const HANDS = [-0.06, 1.16, 0.12];
const CLOSE = (s, open) => ({ at: [s * 2.2, 2.62, 1.95], to: CHILD, open, ends: 0.94, on: 1 });
const AWAY = (s) => ({ ...CLOSE(s, 0.2), on: 0 }); // not in this unit
/** High up, from the ceiling, wide: everybody is in it, and how they work together (the owner: "wide-angled room shots purely to show coordination of the entire crew"). */
const OVERSEES = { at: [1.7, 7.0, 5.6], to: [-0.3, 0.9, -1.2], open: 0.39, ends: 0.5 };
/** The two near the bed, in each unit. */
const ARMS = [
  [{ ...CLOSE(-1, 0.2), to: HANDS }, AWAY(1)], // hands only: no faces, as they say; and the other one is that of the room
  [{ ...CLOSE(-1, 0.42), to: [0.25, 1.3, -0.3] }, CLOSE(1, 0.27)],
  [AWAY(-1), { at: [0, 2.74, -0.2], to: [0, 1.0, -0.27], open: 0.5, ends: 0.9, up: [0, 0, -1], on: 1 }],
  [AWAY(-1), AWAY(1)],
];
const BLEND = (a, b, k) => {
  const line = (f) => a[f].map((v, i) => mix(v, b[f][i], k));
  return { at: line('at'), to: line('to'), open: mix(a.open, b.open, k), ends: mix(a.ends, b.ends, k), on: mix(a.on, b.on, k), up: (a.up || b.up) && (a.up ?? [0, 1, 0]).map((v, i) => mix(v, (b.up ?? [0, 1, 0])[i], k)) };
};

// ── what is on the screen, and when ──────────────────────────────────
const OPENS = 0.9; // the lines come out
const SHOWS = [0.7, 1.15]; // the picture comes in the frame
const FLIES = [1.15, 2.35]; // up it goes
/** Vienna's list: every so many seconds the next thing. In what part of that it is held there, and is in the picture. */
const EACH = 2.9;
const SNAP = 0.56;
const THINGS = 6;
const FROM = 10.4; // the first
/** Now and then, after `first`: gives how far in it one is (0..lasts), or -1. */
function sometimes(s, { first, lasts, every: [a, b], seed }) {
  let at = first;
  for (let n = 0; n < 4000; n += 1) {
    if (s < at) return [-1, n];
    if (s < at + lasts) return [s - at, n];
    at += lasts + mix(a, b, rnd(seed + n * 1.7));
  }
  return [-1, 0];
}
const LINE = { first: 9.6, lasts: 13, every: [9, 17], seed: 3 };
const HOT = { first: 12.5, lasts: 8.4, every: [15, 26], seed: 8 };
/** Which thing is at work at second `s` of a unit, and how far (0..1); `n`: the how manieth. */
const works = (u, s) => {
  if (u === 0) {
    const [q] = sometimes(s, LINE);
    return q < 0 ? null : { i: 0, k: clamp((q - 0.2) / 9.4) };
  }
  if (u !== 1 || s < FROM) return null;
  const n = Math.floor((s - FROM) / EACH);
  const k = (s - FROM) / EACH - n;
  if (n < THINGS) return { i: n, k, n };
  // All of it is on there. Now and then something once more.
  const m = Math.floor((s - FROM - THINGS * EACH) / 5.2);
  return m % 2 || rnd(m) < 0.3 ? null : { i: Math.floor(rnd(m * 2.9) * THINGS), k: clamp((s - FROM - THINGS * EACH - m * 5.2) / 4.2), n: THINGS + m };
};
/**
 * We go in with it: the lines come out, along them we go into the lens, and
 * for so long (`dive`) there is nothing but what it sees. Then we draw back,
 * and that was a picture on the screen.
 */
const IN = [0.7, 2.2];
const OUT = 1.5;
const outAt = (shot) => IN[1] + shot.dive;
/** The pictures of a unit: which camera, from when; `held`: the second it stays at; without `dive` it goes up to the screen by itself. One after another. */
const KEPT = 3; // of Vienna's list so many stay as a picture, from the third
const shot_ = (n) => FROM + n * EACH + EACH * SNAP;
const SHOTS = [
  [{ cam: LEFT, from: 0.6, dive: 1.9 }, { cam: SIGNAL, from: 5.9, drawn: 1 }, { cam: ROOM, from: 11.4, dive: 3.6, says: 1 }],
  [{ cam: ROOM, from: 0.6, dive: 3.6, says: 1 }, { cam: WORN, from: 8.1, dive: 3, says: 1 }, { cam: SIGNAL, from: 14.6, drawn: 1 },
    ...Array.from({ length: KEPT }, (_, i) => ({ cam: [LEFT, RIGHT, ROOM][i], from: shot_(i + 2) - 1, held: shot_(i + 2) + 0.2, thing: i + 2 }))],
  [{ cam: RIGHT, from: 0.6, dive: 2.4, says: 1 }, { cam: ROOM, from: 6.8, dive: 4.6, says: 1 }, { cam: SIGNAL, from: 15, drawn: 1 }],
  [{ cam: SMALL, from: 2.2, dive: 3, says: 1 }, { cam: SIGNAL, from: 9.2, drawn: 1 }],
];
const MANY = Math.max(...SHOTS.map((s) => s.length));
/** So many pictures on one screen, 1 by 1: [x, y, w, h] of each, from its middle. */
const SIDE = 0.36;
const laid = (n, big = 0) => {
  if (n === 1) return [[0, 0, 1, 1]];
  if (n === 2) return [[-SIDE / 2, 0, 1 - SIDE, 1], [(1 - SIDE) / 2, 0, SIDE, 1]].map(([x, y, w, h]) => (big ? [-x, y, w, h] : [x, y, w, h])).slice(0, 2);
  if (n > 4) return Array.from({ length: n }, (_, i) => [((i % 3) + 0.5) / 3 - 0.5, (i < 3 ? 1 : -1) * 0.25, 1 / 3, 0.5]);
  // One large, and the others in a column beside it.
  const m = n - 1;
  return [[(big ? 1 : -1) * (SIDE / 2), 0, 1 - SIDE, 1], ...Array.from({ length: m }, (_, i) => [(big ? -1 : 1) * ((1 - SIDE) / 2), 0.5 - (i + 0.5) / m, SIDE, 1 / m])];
};
const LAID = Array.from({ length: MANY + 1 }, (_, n) => (n ? laid(n) : []));
/** Leiden's: the hands and the room side by side, and under both, as wide as they are, what the monitor said. */
const UNDER = 0.28;
const HIGH = [0.5 - (1 - UNDER) / 2, 1 - UNDER];
const LINES = [0, UNDER / 2 - 0.5, 1, UNDER];
const COMPOSED = [[], [[0, 0, 1, 1]], [[0, HIGH[0], 1, HIGH[1]], LINES], [[-0.24, HIGH[0], 0.52, HIGH[1]], LINES, [0.26, HIGH[0], 0.48, HIGH[1]]]];
/** The room's picture has gone, to its side. */
const ALONE = [COMPOSED[2][0], LINES, [0.5 + 0.0005, HIGH[0], 0.001, HIGH[1]]];
const laidIn = (u, m) => (u ? LAID : COMPOSED)[m];
/**
 * And once it is all there, `s` seconds ago: together; out of focus, what has faces in it; without that;
 * and together again. Never for as long as the time before.
 */
const together_ = (s) => {
  let at = 0;
  for (let n = 0; ; n += 1) {
    const [all_, soft, alone] = [mix(7, 10, rnd(n * 3.7 + 2)), mix(4.6, 6, rnd(n * 5.1 + 3)), mix(6, 9, rnd(n * 7.9 + 4))];
    const k = s - at;
    if (k < all_ + soft + alone) {
      const goes = seg(k, all_ + soft, all_ + soft + GO, ease.io);
      const back = n ? 1 - seg(k, 0, GO, ease.io) : 0;
      const off = Math.max(goes, back);
      return {
        at: COMPOSED[3].map((to, i) => to.map((v, j) => mix(v, ALONE[i][j], off))),
        soft: n && k < 1 ? 0 : seg(k, all_, all_ + 0.9, ease.sine),
        part: k < all_ ? 0 : 1,
        // The lines come first here too: the room's a little before it is there again.
        lead: k < all_ ? { one: 2, k: n ? seg(k, -0.3, 0.4) : 1 - seg(k, all_ - 0.4, all_) } : { one: 0, k: seg(k, all_ + 0.2, all_ + 0.9) * (1 - seg(k, all_ + soft + alone - 0.5, all_ + soft + alone)) },
      };
    }
    at += all_ + soft + alone;
  }
};
/** How far whoever stands like `s` has to turn to see `to`. */
function swingTo(s, to) {
  return ((Math.atan2(to[0] - s.x, to[1] - s.z) - s.r + Math.PI * 5) % (Math.PI * 2)) - Math.PI;
}
/** How far a picture is at second `s` (`q`), and whether we go in with it. */
const far = (shot, s) => ({ q: s - shot.from, dives: shot.dive != null });

/**
 * The split screen, once all pictures are there: `s` seconds since then. One
 * fills it; it makes room, and others are beside it; one of those, or it
 * again, takes it all. Every time others, now on this side, now on that.
 * Nothing crosses: the window over a wall of pictures goes from the one to all
 * and on to another, and what falls outside is cut off.
 * Gives where each of the `m` pictures is (`at`); whose lines are out is `leads`.
 */
const [ONE, FEW, GO] = [5.2, 6.4, 1.15];
const ROUND = ONE + FEW + 2 * GO;
const NOTHING = [0, 0, 0, 0];
const heads_ = (m, n) => {
  // Who has it all in round n: never the same twice.
  let at = 0;
  for (let i = 1; i <= n; i += 1) at = (at + 1 + Math.floor(rnd(i * 5.3 + m) * (m - 1.01))) % m;
  return at;
};
const wall = (m, n) => {
  if (n < 0) return LAID[m]; // as they had come
  const [a, b] = [heads_(m, n), heads_(m, n + 1)];
  const others = Array.from({ length: m }, (_, i) => i).filter((i) => i !== a && i !== b);
  const third = m > 2 && rnd(n * 3.1 + m) < 0.75 ? [others[Math.floor(rnd(n * 7.7) * (others.length - 0.01))]] : [];
  const who = [a, ...(rnd(n * 1.9) < 0.5 ? [b, ...third] : [...third, b])];
  const at = laid(who.length, n % 2);
  return Array.from({ length: m }, (_, i) => (who.includes(i) ? at[who.indexOf(i)] : NOTHING));
};
const FULL = [0, 0, 1, 1];
const split = (m, s) => {
  // First all of them, for a while; then round after round.
  const n = Math.floor((s - FEW) / ROUND);
  const k = s < FEW ? 0 : s - FEW - n * ROUND;
  const at = s < FEW ? wall(m, -1) : null;
  if (at) return { at };
  const who = heads_(m, n);
  const into = seg(k, 0, GO, ease.io);
  const opens = seg(k, GO + ONE, GO * 2 + ONE, ease.io);
  const tiles = wall(m, into < 1 ? n - 1 : n);
  const [from, to] = [into < 1 ? into : 1 - opens, tiles[who]];
  const view = FULL.map((v, i) => mix(v, to[i], from));
  const cut = (mid, size, v, w) => {
    const [lo, hi] = [clamp((mid - size / 2 - v) / w + 0.5), clamp((mid + size / 2 - v) / w + 0.5)];
    return [(lo + hi) / 2 - 0.5, hi - lo];
  };
  return {
    at: tiles.map(([x, y, w, h]) => {
      const [[cx, cw], [cy, ch]] = [cut(x, w, view[0], view[2]), cut(y, h, view[1], view[3])];
      return cw > 0.001 && ch > 0.001 ? [cx, cy, cw, ch] : NOTHING;
    }),
  };
};
/**
 * Whose lines are out meanwhile: always of the camera that has the largest picture, and **the lines come first**. (The
 * owner, 2026-12-24: the "fov funnel appearance" dragged "behind what's shown on screen".) It lights up, and
 * from there its picture begins to grow; the one before went out just ahead of it.
 */
const LEAD = 0.3;
const largest = (m) => LAID[m].reduce((best, [, , w, h], i) => (w * h > LAID[m][best][2] * LAID[m][best][3] + 0.001 ? i : best), 0);
const leads = (m, s) => {
  const n = Math.floor((s - FEW + LEAD) / ROUND); // the round whose lines these are
  const since = s - FEW + LEAD - n * ROUND;
  const [is, next] = [n < 0 ? largest(m) : heads_(m, n), heads_(m, n + 1)];
  const was = n < 0 ? -1 : n === 0 ? largest(m) : heads_(m, n - 1);
  const until = (n < 0 ? FEW - LEAD - s : ROUND - since);
  return { one: is, k: (n < 0 || was === is ? 1 : seg(since, 0, 0.7)) * (is === next ? 1 : seg(until, 0, 0.35)) };
};
/** When they are all there. */
const READY = SHOTS.map((of) => Math.max(...of.map((s) => s.from + (s.dive == null ? mix(...FLIES, 0.8) : IN[1] + s.dive + OUT - 1.2)))); // (not before the last one has its place: the others make room for it)
/** Which we are in at second `s`: { n, k: on the way in, o: on the way out }, 0..1. */
const divesAt = (u, s) => {
  for (let n = 0; n < SHOTS[u].length; n += 1) {
    const shot = SHOTS[u][n];
    const { q, dives } = far(shot, s);
    if (dives && q > IN[0] && q < outAt(shot) + OUT) return { n, k: clamp((q - IN[0]) / (IN[1] - IN[0])), o: clamp((q - outAt(shot)) / OUT) };
  }
  return null;
};

// ── what the eye sees of that ────────────────────────────────────────
/** Four faces of light from a lens to a frame, as in rounds.js; 1 long, half `1` wide and high: scaled to what it sees. */
function beam() {
  const g = new THREE.Group();
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...corners.flatMap(([x, y]) => [x, y, -1])], 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, ...corners.flatMap(() => [1, 1, 1, 0.3])], 4));
  geo.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  const light = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK.mint, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  const ink = new THREE.MeshBasicMaterial({ color: INK.teal, transparent: true, depthWrite: false });
  const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), ink, 8);
  rods.frustumCulled = light.frustumCulled = false;
  light.renderOrder = 3;
  g.add(light, rods);
  const [o, a, b] = [new THREE.Object3D(), v3(), v3()];
  const rod = (n, r) => {
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.scale.set(r, Math.max(a.distanceTo(b), 1e-4), r);
    o.quaternion.setFromUnitVectors(o.up, b.sub(a).normalize());
    o.updateMatrix();
    rods.setMatrixAt(n, o.matrix);
  };
  /** `w`, `h`: half its frame, `long` away; `k` how much of it there is. */
  g.show = (w, h, long, k, much) => {
    g.visible = k > 0.01 && much > 0.01;
    if (!g.visible) return;
    const l = long * k;
    light.scale.set(w * k, h * k, l);
    light.material.opacity = 0.34 * much;
    ink.opacity = 0.35 + 0.5 * much;
    corners.forEach(([x, y], i) => {
      const [x2, y2] = corners[(i + 1) % 4];
      a.set(0, 0, 0);
      rod(i, 0.009, b.set(x * w * k, y * h * k, -l));
      a.set(x * w * k, y * h * k, -l);
      rod(4 + i, 0.02, b.set(x2 * w * k, y2 * h * k, -l));
    });
    rods.instanceMatrix.needsUpdate = true;
  };
  g.fade = (k) => {
    light.material.opacity *= k;
    ink.opacity *= k;
  };
  return g;
}

const PAPER = new THREE.Color('#e6edf8');
/** A picture: whatever its size, what is on it keeps its shape. */
function pane(target) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { map: { value: target.texture }, size: { value: new THREE.Vector2(1, 1) }, there: { value: 0 }, lit: { value: 0 }, pale: { value: 0 }, says: { value: 0 }, soft: { value: 0 }, drawn: { value: 0 }, heat: { value: 0 }, level: { value: 0 }, lifts: { value: 0 }, clock: { value: 0 }, paper: { value: PAPER }, rim: { value: new THREE.Color(INK.mint) }, line: { value: new THREE.Color('#ffffff') }, ink: { value: new THREE.Color(INK.indigo) }, teal: { value: new THREE.Color(INK.teal) } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 ink,teal; uniform vec2 size; uniform float there,lit,pale,says,soft,drawn,heat,level,lifts,clock; uniform vec3 paper,rim,line; varying vec2 vU;
      ${TRACE}
      float edge(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
      void main(){
        vec2 p=(vU-.5)*size; float w=fwidth(p.y)*1.2; float r=min(.09,.25*min(size.x,size.y));
        float d=edge(p,size*.5,r); float in_=1.-smoothstep(-w,w,d);
        float a=size.x/size.y; vec2 u=(vU-.5)*(a>${RATIO.toFixed(2)}?vec2(1.,${RATIO.toFixed(2)}/a):vec2(a/${RATIO.toFixed(2)},1.))+.5; u.y+=lifts*.5*max(1.-${RATIO.toFixed(2)}/a,0.); // (what is cut off, below: the hands are at the top)
        vec3 c=texture2D(map,u).rgb;
        // Out of focus: nobody to be recognised.
        if(soft>.01){ vec3 all_=vec3(0.); for(int i=0;i<32;i++){ float f=float(i)+.5; float g=f*2.39996; all_+=texture2D(map,u+soft*.062*sqrt(f/32.)*vec2(cos(g)/${RATIO.toFixed(2)},sin(g))).rgb; } c=mix(mix(c,all_/32.,min(soft*4.,1.)),paper,.16*soft); }
        // What the monitor says, written down as it comes: a hand squeezes, and the line goes up (as the balloon does).
        if(drawn>.01){
          c=mix(c,trace(p,size,clock,w,1.,paper,rim,teal,ink),drawn);
        }
        c=mix(c,paper,pale);
        // Too warm: a thermometer over a picture that stands still.
        if(heat>.01){
          vec2 q=p/(.3*min(size.x,size.y))+vec2(0.,.45); // (its top is behind the bar)
          float v=w/(.3*min(size.x,size.y));
          float plate=length(q)-1.*heat;
          float tube=length(q-vec2(-.12,clamp(q.y,-.42,.52)))-.17; float bulb=length(q-vec2(-.12,-.46))-.29;
          float glass=min(tube,bulb);
          float top=mix(-.3,.52,level); float full=min(length(q-vec2(-.12,clamp(q.y,-.42,top)))-.085,length(q-vec2(-.12,-.46))-.2);
          float marks=min(min(edge(q-vec2(.27,.46),vec2(.12,.03),.03),edge(q-vec2(.23,.2),vec2(.08,.03),.03)),edge(q-vec2(.27,-.06),vec2(.12,.03),.03));
          vec3 on=vec3(1.); on=mix(on,rim,1.-smoothstep(-v,v,abs(glass)-.028)); on=mix(on,rim,1.-smoothstep(-v,v,marks)); on=mix(on,mix(teal,ink,level),1.-smoothstep(-v,v,full));
          on=mix(on,rim,1.-smoothstep(-v,v,abs(plate+.04)-.03));
          c=mix(c,on,(1.-smoothstep(-v,v,plate))*smoothstep(.1,.5,heat));
        }
        float i=floor(p.x/.045+.5); float said=.3+.7*smoothstep(-.3,.3,sin(clock*1.1)+.6*sin(clock*2.7+1.));
        float tall=(.008+.055*said*abs(sin(clock*7.+i*1.9)*sin(clock*4.3+i*.8)))*(1.-abs(i)/7.);
        float bar=edge(vec2(p.x-i*.045,p.y+size.y*.5-.13),vec2(.011,max(tall,.011)),.011);
        c=mix(c,line,(1.-smoothstep(0.,w,bar))*step(abs(i),5.5)*.95*says);
        c=mix(c,mix(line,rim,lit),smoothstep(-.028-.016*lit-w,-.028-.016*lit,d));
        float all=in_*there; if(all<.004) discard;
        gl_FragColor=vec4(c,all);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 6;
  m.visible = false;
  return m;
}

const GAP = 0.05;
const FILLS = 0.75; // so much of the picture's height is that frame, when we are in it (at 0.84 its line ran through the last word of the text)
/** What one of them sees, as large as the window; `all` 1: also what is outside its frame. On the side of the words it is paler. */
function whole(target) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { map: { value: target.texture }, mid: { value: new THREE.Vector2() }, size: { value: new THREE.Vector2() }, frame: { value: new THREE.Vector2() }, all: { value: 1 }, there: { value: 0 }, line: { value: 0 }, side: { value: 0 }, soft: { value: 0 }, paper: { value: PAPER }, rim: { value: new THREE.Color(INK.mint) } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 mid,size,frame; uniform float all,there,line,side,soft; uniform vec3 paper,rim; varying vec2 vU;
      void main(){
        vec2 p=(vU-mid)*size; float r=.05*frame.y; vec2 q=abs(p)-frame*.5+r;
        float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r; float w=1.2*fwidth(p.y);
        float in_=1.-smoothstep(-w,w,d);
        vec3 c=texture2D(map,vU).rgb;
        c=mix(c,paper,(1.-in_)*.38*line);
        c=mix(c,paper,side*.8*(1.-min(smoothstep(.16,.36,vU.x),1.-.85*smoothstep(.55,.95,vU.x)*smoothstep(.4,.85,vU.y))));
        c=mix(c,rim,line*(1.-smoothstep(.007*frame.y-w,.007*frame.y+w,abs(d+.004*frame.y))));
        vec2 e=min(vU,1.-vU); float out_=all*mix(1.,smoothstep(0.,.3,e.x)*smoothstep(0.,.3,e.y),soft); float a=there*mix(out_,1.,in_); if(a<.004) discard;
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 9;
  m.visible = false;
  return m;
}

export default function recorded({ scene }) {
  const group = new THREE.Group();
  const room = new THREE.Group();
  room.scale.setScalar(K);
  group.add(room);
  const film = headcam(scene);
  const by = brings(scene, group);
  const stuff = clay('#ffffff', { vertexColors: true });

  // ── the room ──
  const work = makeHero();
  work.remove(...work.children.filter((it) => it.isLight));
  const foot = bake(all(put(rod(0.26, 0.6, clay(WHITE), 0.2), 0, 0.32, 0), put(rod(0.62, 0.09, clay(SKY), 0.56), 0, 0.05, 0), put(slab(1.3, 0.5, 0.08, clay(SKY), { r: 0.2 }), 0, 0.64, 0, Math.PI / 2)), stuff);
  foot.position.z = -0.2;
  const post = bake(all(tube([[0.5, -1.36, -0.2], [0.14, -1.36, -0.04], [0, -1.24, 0], [0, -0.9, 0], [0, 0, 0]], 0.04, clay(SKY)), put(slab(0.36, 0.26, 0.07, clay(IRIS), { r: 0.08 }), 0, 0, 0, 0, Math.PI / 2 - 0.25)), stuff);
  post.position.set(POST.x, POST.tall - 0.02, POST.z);
  const beat = { value: 0 };
  const monitor = leads_(gives(new THREE.Group(), 'rocks'), 'monitor', { from: SCREENED.y - 0.6 });
  const stand = bake(all(put(rod(0.045, 1.7, clay(WHITE)), 0, 0.9, 0), put(rod(0.42, 0.08, clay(SKY), 0.36), 0, 0.05, 0)), stuff);
  const face = new THREE.Group();
  const shell = bake(all(slab(1.36, 0.98, 0.16, clay(WHITE), { r: 0.18 })), stuff);
  const glass = mesh(
    new THREE.PlaneGeometry(1.14, 0.76),
    drawnOn(
      clay('#dbe5fb', { roughness: 0.35 }),
      `{ vec2 p=vOwn.xy; vec2 b=abs(p)-vec2(.57,.38)+.1; if(length(max(b,0.))-.1>0.) discard;
        float w=0.; for(int i=0;i<2;i++){ float f=float(i); float x=p.x*(f<.5?7.:16.)-fNow*(f<.5?1.4:2.6);
          float y=(f<.5? .1*sin(x)+.02*sin(x*2.+.6) : .035+.075*pow(.5+.5*sin(x),7.)) +(f<.5?.13:-.2);
          float s=(f<.5?.7:1.)*(f<.5?.115:.16); float l=1.-smoothstep(.012,.026,abs(p.y-y)/sqrt(1.+pow(s*5.,2.)*.5));
          own=mix(own,f<.5?vec3(.07,.44,.5):vec3(.16,.2,.75),l*smoothstep(.55,.42,abs(p.x))); w=max(w,l);} }`,
      beat
    ),
    { cast: false }
  );
  glass.position.z = 0.083;
  // A monitor has no lines; its edge lights up instead, when what it says is the largest.
  const edge = rim(1.27, 0.89, 0.02, 0.05, new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0, depthWrite: false }), { r: 0.13, bevel: 0.005 });
  edge.castShadow = edge.receiveShadow = false;
  edge.position.z = 0.095;
  face.add(shell, glass, edge);
  face.position.y = SCREENED.y;
  monitor.add(stand, face);
  monitor.position.set(SCREENED.x, 0, SCREENED.z);
  monitor.rotation.y = SCREENED.ry;
  const trolley = bake(all(
    put(slab(1.5, 0.85, 0.07, clay(WHITE), { r: 0.12 }), 0, TROLLEY.y - 0.04, 0, Math.PI / 2),
    put(slab(1.36, 0.74, 0.05, clay(SKY), { r: 0.1 }), 0, 0.42, 0, Math.PI / 2),
    ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [put(rod(0.03, 0.86, clay(SKY)), x * 0.64, 0.52, z * 0.32), put(ball(0.075, clay(INK.slate)), x * 0.64, 0.075, z * 0.32)]))
  ), stuff);
  trolley.position.set(TROLLEY.x, 0, TROLLEY.z);
  const counter = bake(all(
    put(slab(1.9, 0.58, 0.72, clay('#dbe4f7'), { r: 0.08 }), 0, 0.29, 0, 0, Math.PI / 2), put(slab(2.0, 0.82, 0.07, clay(WHITE), { r: 0.08 }), 0, COUNTER.y - 0.05, 0, Math.PI / 2, 0, Math.PI / 2),
    put(rod(0.1, 0.34, clay(MINT)), -0.12, 1.2, -0.72), put(rod(0.045, 0.1, clay(IRIS)), -0.12, 1.42, -0.72), put(rod(0.08, 0.26, clay(WHITE)), 0.06, 1.16, -0.5), put(rod(0.04, 0.08, clay(TEAL)), 0.06, 1.33, -0.5), put(slab(0.34, 0.26, 0.3, clay(SKY), { r: 0.05 }), -0.08, 1.17, 0.66),
  ), stuff);
  counter.position.set(COUNTER.x, 0, COUNTER.z);
  const tray = bake(all(put(slab(0.5, 0.34, 0.05, clay(SKY), { r: 0.08 }), 0, 0, 0, Math.PI / 2), put(rod(0.05, 0.16, clay(WHITE)), -0.12, 0.1, 0), put(rod(0.03, 0.05, clay(IRIS)), -0.12, 0.2, 0), put(rod(0.05, 0.16, clay(MINT)), 0.1, 0.1, 0.02), put(rod(0.03, 0.05, clay(IRIS)), 0.1, 0.2, 0.02)), stuff);
  const log = bake(all(slab(0.5, 0.66, 0.04, clay(IRIS), { r: 0.05 }), put(slab(0.42, 0.54, 0.02, clay(WHITE), { r: 0.02 }), 0, -0.03, 0.026), put(slab(0.2, 0.07, 0.05, clay(SKY), { r: 0.02 }), 0, 0.3, 0.02), ...[0.12, 0.02, -0.08].map((y, n) => put(slab(0.3 - 0.07 * n, 0.022, 0.012, clay(INK.slate), { r: 0.008 }), -0.02 - 0.035 * n, y, 0.04))), stuff);
  log.rotation.order = 'YXZ';
  const things = BRING.map((make) => bake(make(), stuff));
  const people = PEOPLE.map(({ tone }) => person({ tone }).mask());
  const gloves = clay('#86d6e0'); // hands that are at work have them on; and on a white child they are to be seen
  people.forEach((p) => (p.parts.left.material = p.parts.right.material = gloves));
  const mask = new THREE.Group();
  const cup = bake(all(put(rod(0.15, 0.12, clay(TEAL), 0.07), 0, 0.06, 0), put(rod(0.05, 0.16, clay(WHITE)), 0, 0.18, 0)), stuff);
  const balloon = bake(all(put(slabBall(0.17, 1.5, MINT), 0, 0, 0)), stuff);
  mask.add(cup, balloon);
  mask.position.set(...FACE);
  room.add(work, foot, post, monitor, trolley, counter, tray, log, mask, ...things, ...people);

  // ── the cameras: two near the bed, one that sees the room, the glasses, a small one ──
  const body = () => {
    const m = bake(
      all(slab(0.52, 0.38, 0.26, clay(WHITE), { r: 0.1 }), put(rod(0.13, 0.1, clay(IRIS)), 0, 0, 0.15, Math.PI / 2), put(rod(0.095, 0.03, clay(INK.slate)), 0, 0, 0.2, Math.PI / 2), put(ball(0.035, clay(MINT)), -0.19, 0.11, 0.12), ...[-1, 1].map((s) => put(rod(0.075, 0.05, clay(DEEP)), s * 0.12, 0, -0.15, Math.PI / 2))),
      stuff
    );
    room.add(leads_(gives(m, 'nudges'), 'camera'));
    return m;
  };
  const heads = [body(), body(), body()];
  const small = body();
  // What the screen hangs on.
  const cords = [-1, 1].map(() => rod(0.03, 9, clay(SKY)));
  group.add(...cords);
  const glasses = headset();
  people[3].parts.head.add(glasses); // whoever brings the things: so you see your own hands do it
  const wisps = motes(18, '#ffffff', 0.09);
  Object.assign(wisps.material, { transparent: true, opacity: 0.55, depthWrite: false });
  wisps.castShadow = false;
  const said = chat(1.05);
  room.add(wisps, said);

  // ── what they see ──
  const beams = [0, 1, 2, 3, 4].map(() => beam());
  room.add(...beams);
  const targets = Array.from({ length: MANY }, () => picture(768, 512));
  const panes = targets.map((o) => pane(o));
  group.add(...panes);
  // The one we are in: as large as the window.
  const wide = picture(4, 4);
  const filled = whole(wide);
  filled.material.uniforms.paper = { value: new THREE.Color(colour('air')) };
  group.add(filled);
  let window_ = null; // the stage's, as it was last recorded for
  let dive = null; // { cam, k, o, rect, … }
  // By name, for scripts/travelling-motion.mjs.
  [['camera', heads], ['small camera', [small]], ['thing', things], ['mask', [mask]], ['tray', [tray]], ['log', [log]], ['picture', panes], ['window', [filled]]].forEach(([name, them]) => them.forEach((it) => (it.name = name)));

  const eyes = new THREE.PerspectiveCamera(30, RATIO, 0.12, 60);
  eyes.matrixAutoUpdate = false;
  const looks = Array.from({ length: 6 }, () => ({ at: v3(), to: v3(), up: v3(0, 1, 0), open: 0.3, ends: 1, long: 1, on: 1, turn: new THREE.Quaternion() }));
  const [a, b, c, d, to, dir, back, held] = Array.from({ length: 8 }, () => v3());
  const waited = {};
  const [m4, q4, o] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Object3D()];
  const sets = (n, { at, to, open, ends, up, on = 1 }) => {
    const l = looks[n];
    l.at.set(...at);
    l.to.set(...to);
    l.up.set(...(up ?? [0, 1, 0])).normalize();
    l.long = l.at.distanceTo(l.to) * ends;
    l.open = open;
    l.on = on;
    l.turn.setFromRotationMatrix(m4.lookAt(l.at, l.to, l.up));
  };

  /** Everybody and everything where it is in state `s`. */
  const pose = ({ unit, prev, since, prevSince, clock, is, k, was, watch }) => {
    const own = (u) => (u === unit ? since : u === prev ? prevSince : -9);
    const secs = own(unit);
    beat.value = clock;
    work.draw({ ...HOME, y: 1.62, s: 1.24, box: 0, glass: 0, hands: 0, light: 0 }, clock);

    // What is being done: somebody takes a thing, holds it there, and lays it back.
    const now = was && was.goes < 1 ? works(prev, was.at) : works(unit, secs);
    const stops = was && was.goes < 1 ? 1 - ease.sine(was.goes) : 1;
    const there = now ? span(now.k, 0.12, 0.4, 0.72, 0.96) * stops : 0;
    const takes = now ? span(now.k, 0, 0.13, 0.95, 1) * stops : 0;
    const holds = a.set(0, 0, 0);
    things.forEach((thing, i) => {
      const [x, y, z] = lies(i);
      const mine = now?.i === i ? there : 0;
      const at = [0.46, 1.4, 0.3]; // at the child, not before anybody's eyes: as large there as on the trolley, and to be seen from the room as well
      thing.position.set(mix(x, at[0], mine), mix(y, at[1], mine) + 0.04 * Math.sin(Math.PI * mine), mix(z, at[2], mine) + 0.85 * Math.sin(Math.PI * mine));
      thing.rotation.set(-1.2 * (1 - mine), (1.1 + 0.1 * Math.sin(clock * 1.3)) * mine, 0); // turned to who holds it, and to us
      thing.scale.setScalar(mix(0.6, 0.74, mine));
      if (now?.i === i) holds.copy(thing.position);
    });

    held.copy(holds);

    // Melbourne's camera: somebody holds it up to the post, and it leaps.
    const has = is[3] > 0 ? clamp(own(3) / 2.2) * (prev === 3 ? 1 - clamp(since / 1.2) : 1) : 0;
    const raised = seg(has, 0.1, 0.72, ease.sine);
    const shows = seg(has, 0.05, 0.3) * (1 - seg(has, 0.92, 1)); // the hand is at it
    const caught = seg(has, 0.8, 0.9, ease.in);
    const [hot_, times] = own(3) >= 0 ? sometimes(own(3), HOT) : [-1, 0];
    const hot = hot_ < 0 ? 0 : hot_;
    const warm = span(hot, 0.2, 2.2, 5.6, 6.6) * is[3];
    const waits_ = span(hot, 1.6, 2.4, 6.2, 7) * is[3];

    const breath_ = breath(clock);
    // What is going on besides, one thing at a time.
    const it = WATCH(Math.max(watch, 0));
    const errand = it.is && ERRANDS[it.is];
    const v = it.k;
    const does = (name) => it.is === name;
    // (Melbourne: they are wanted at the camera, and what they were on their way for waits.)
    const wanted = is[3] * Math.max(seg(own(3), -1.3, -0.1) * (1 - seg(own(3), 3.2, 4.6)), span(hot, 0.5, 1.8, 6.4, 7.8));
    const carries = does('brings') ? span(v, 0.7, 1.1, 7.8, 8.2) * (1 - wanted) : 0;
    const offers = does('brings') ? span(v, 2.9, 3.4, 4.5, 5.0) * (1 - wanted) : 0;
    const writes = does('logs') ? span(v, 4.8, 5.2, 6.9, 7.3) : does('asks') ? span(v, 2.5, 2.8, 4.1, 4.4) : 0;
    const calls = does('calls') ? span(v, 0.3, 0.7, 2.2, 2.7) : 0;
    const asked = does('asks') ? span(v, 1.1, 1.5, 2.3, 2.7) : 0;
    const nods = does('calls') ? span(v, 1.2, 1.45, 1.55, 1.8) + 0.7 * span(v, 1.8, 2.0, 2.1, 2.4) : does('brings') ? span(v, 3.7, 3.95, 4.05, 4.4) : 0;
    people.forEach((p, i) => {
      const { at: post_, turn, lean } = PEOPLE[i];
      const [turns, bends, busy_] = settles(clock, { seed: 40 + i, every: [1.8, 5], takes: 0.8, many: 3 });
      const waits = clamp(waits_ * 1.4 - i * 0.07);
      const fetches = i === 3 ? takes : 0;
      const works_ = 1 - waits;
      const s = { x: post_[0], z: post_[1], r: turn };
      let walks = 0;
      if (errand?.who === i) {
        Object.assign(s, errand.way(v));
        const [m, n] = [errand.way(v - 0.05), errand.way(v + 0.05)];
        walks = clamp(Math.hypot(n.x - m.x, n.z - m.z) / 0.1 / 0.7);
      }
      const steps = i === 3 ? seg(there, 0, 0.8, ease.sine) : 0; // from the trolley towards the bed
      Object.assign(s, { x: s.x - 0.8 * steps, z: s.z + 0.1 * steps });
      const near = i < 2 ? 1 : i === 2 ? mix(does('brings') ? span(v, 2.7, 3.3, 5.6, 6.1) : 0, 1, wanted) : 0; // how far their hands are with the child
      if (i === 2) {
        for (const f of ['x', 'z', 'r']) s[f] = mix(s[f], BEDSIDE[f], wanted);
        walks = Math.max(walks * (1 - wanted), 4 * wanted * (1 - wanted));
      }
      const at = [s.x, s.z];
      p.scale.setScalar(SIZE);
      const step = (s.x + s.z) * 3.4;
      p.position.set(at[0], 0.05 * Math.abs(Math.sin(step)) * walks, at[1]);
      const toThing = Math.atan2(holds.x - at[0], holds.z - at[1]);
      // To the camera that has given up they all look, and wait; who has their back to it turns round.
      b.set(DOCK.x - at[0], 0, DOCK.z - at[1]);
      const round = ((Math.atan2(b.x, b.z) - s.r + Math.PI * 5) % (Math.PI * 2)) - Math.PI;
      if (i > 1) s.r += (round - clamp(round, -0.6, 0.6)) * waits;
      p.rotation.set(0, mix(s.r, toThing, fetches) + (i === 2 ? (TO_DOCK - s.r) * shows : 0), 0);
      p.lean((lean + 0.12 * bends) * works_ + 0.1 * fetches * (1 - there) + (i === 2 ? 0.12 * near : 0)).bob(clock, i);
      p.rotation.z = 0.045 * Math.sin(step) * walks;
      const aside = clamp(((Math.atan2(b.x, b.z) - p.rotation.y + Math.PI * 5) % (Math.PI * 2)) - Math.PI, -1.1, 1.1);
      // Down at their work; up when they walk, when they call, when they are called.
      const heeds = i === 0 ? Math.max(offers, calls, asked) : i === 1 ? calls : 0;
      const down = i < 2 ? 0.55 - 0.35 * heeds + 0.3 * nods * (i === 0 ? 1 : 0) : i === 2 ? mix(0.4, 0.5, near) : i === 3 ? 0.45 : i === 4 ? 0.02 : mix(0.42 * clamp(0.5 + 1.2 * turns), 0.5 * clamp(0.6 + Math.sin(v * 1.9)), clamp(writes));
      const side = i === 0 ? -0.75 * offers + 0.8 * calls - 0.95 * asked : i === 1 ? 0.9 * calls : i === 4 ? clamp(swingTo(s, PEOPLE[0].at), -1.3, 1.3) * calls : 0;
      p.look(mix((i > 3 ? 0.12 : 0.22) * turns * works_ * (1 - walks) + side, aside, waits), 2 * mix(down * (1 - 0.85 * walks) - 0.1 * fetches, -0.12, waits));
      p.parts.head.position.y -= 0.06 * works_ * (1 - walks);
      const busy = 1.4 * busy_ * works_;
      const one = { x: at[0], z: at[1], turn: p.rotation.y, lean: p.rotation.x / 0.3 };
      const on = ([x, y, z], more = 0) => grasp(one, [x, y, z + more], SIZE);
      const [hl, hr] = TOUCH[Math.min(i, 2)];
      const rest = [[-0.4, 0.55, 0.14], [0.4, 0.55, 0.14]];
      const me = { x: at[0], z: at[1], r: p.rotation.y };
      let [l, r] = [on(hl, i ? 0.05 * busy : 0), on(hr, i ? 0.05 * busy : 0)];
      if (i === 2) {
        // At the counter; with the tray; and at the child.
        const post2 = 1 - clamp(Math.hypot(at[0] - post_[0], at[1] - post_[1]) / 0.3);
        const own_ = [lays(rest[0], [[post2 * works_, on([COUNTER.x + 0.28, COUNTER.y + 0.09, COUNTER.z - 0.42 + 0.07 * busy])]]), lays(rest[1], [[post2 * works_, on([COUNTER.x + 0.24, COUNTER.y + 0.09, COUNTER.z + 0.34 + 0.09 * busy])]])];
        const held_ = from_(me, 0.12, 0.68, 1.12);
        c.set(-1.3, 0.98, -0.2);
        tray.position.set(...TRAY.map((w, n) => mix(w, mix(held_[n], c.getComponent(n), offers), carries)));
        tray.rotation.y = mix(Math.PI / 2, me.r, carries);
        const edge = (d_) => on(from_({ x: tray.position.x, z: tray.position.z, r: me.r }, d_, tray.position.y - 0.02, 0));
        [l, r] = [lays(own_[0], [[carries * (1 - near), edge(-0.27)], [near, l]]), lays(own_[1], [[near * wanted, r], [carries, edge(0.27)]])];
      }
      if (i === 3) {
        // Behind the trolley, until something is needed.
        [l, r] = [on([TROLLEY.x - 0.55 + 0.1 * busy, TROLLEY.y + 0.1, TROLLEY.z - 0.3]), on([TROLLEY.x + 0.2, TROLLEY.y + 0.1, TROLLEY.z - 0.24 + 0.08 * busy])];
        l = lays(l, [[there, on([0.72, 1.05, 0.12])]]);
        r = lays(r, [[takes, on([holds.x + 0.12, holds.y - 0.15, holds.z - 0.06])]]);
      }
      if (i === 4) {
        l = lays(rest[0], [[calls, [-0.42, 1.12 + 0.05 * Math.sin(v * 5), 0.28]]]);
        r = lays(rest[1], [[works_ * clamp(0.5 + 1.3 * turns), on([3.32, 1.68, -2.0])]]);
      }
      if (i === 5) {
        log.position.set(...from_(me, -0.1, 0.74, 0.8));
        log.rotation.set(-0.75, me.r + Math.PI, 0); // turned to who has it
        l = on(from_(me, -0.36, 0.68, 0.78));
        r = lays(on(from_(me, 0.17, 0.66, 0.78)), [[writes, on(from_(me, -0.05 + 0.1 * Math.sin(v * 7), 0.84 - 0.05 * seg(v, 5, 7), 0.7))]]);
      }
      if (i === 2) {
        const fans = span(hot, 2.6, 3.2, 5.2, 5.8) * is[3] * (times % 2 ? 0 : 1);
        const wind = 0.16 * Math.sin(clock * 7.5);
        const mine = { x: at[0], z: at[1], r: TO_DOCK };
        LIFTS.getPoint(raised, c);
        const carried = from_(mine, c.x, c.y, c.z);
        const under = from_(mine, c.x + 0.1, c.y - 0.2, c.z - 0.12);
        c.set(...carried);
        r = lays(r, [[shows, on(under)], [fans, on([DOCK.x - 0.42 + wind * 0.4, DOCK.y + 0.05, DOCK.z + 0.35 + wind])]]);
      }
      p.hands(lays(l, [[i < 2 || i === 5 ? 0 : waits * 0.8, rest[0]]]), lays(r, [[i === 3 || i === 4 ? waits * 0.8 : 0, rest[1]]]));
    });
    balloon.position.set(-0.2, 0.32, -0.12);
    balloon.scale.set(1 + 0.05 * breath_, 1 - 0.28 * breath_, 1 - 0.2 * breath_);

    grow(post, seg(is[3], 0.1, 0.9));

    // Where they are, and where they look.
    const from = prev ?? unit;
    ARMS[unit].forEach((spec, n) => sets(n, k < 1 ? BLEND(ARMS[from][n], spec, k) : spec));
    const head = people[3].parts.head;
    head.updateWorldMatrix(true, false);
    d.set(0.045, BROW.y, BROW.z + 0.1).applyMatrix4(head.matrixWorld);
    room.worldToLocal(d);
    // (Whoever wears it looks where something is being done.)
    const [gx, gy] = settles(clock, { seed: 61, every: [1.2, 3.2], takes: 0.5, many: 2 });
    sets(WORN, { at: d.toArray(), to: [mix(TROLLEY.x - 0.1, held.x - 0.25 * there, takes) + 0.1 * gx, mix(1.05, held.y - 0.2, takes) + 0.05 * gy, mix(TROLLEY.z - 0.05, held.z - 0.1, takes)], open: 0.72, ends: 0.95 });
    small.visible = has > 0.001;
    small.position.copy(c).lerp(DOCK, caught);
    sets(SMALL, { at: DOCK.toArray(), to: [1.2, 0.98, -0.5], open: 0.74, ends: 0.72 });
    small.quaternion.copy(looks[SMALL].turn).multiply(q4.setFromAxisAngle(o.up, Math.PI));
    small.quaternion.slerp(q4.set(0, 0, 0, 1), 1 - seg(has, 0.5, 0.9));
    small.scale.setScalar(0.92 * (1 + warm * (0.16 + 0.02 * Math.sin(clock * 2.2))));
    const [sx, cx] = [Math.sin(SCREENED.ry), Math.cos(SCREENED.ry)];
    sets(SIGNAL, { at: [SCREENED.x + sx * 1.1, SCREENED.y, SCREENED.z + cx * 1.1], to: [SCREENED.x, SCREENED.y, SCREENED.z], open: 0.33, ends: 0.91 });

    sets(ROOM, { ...OVERSEES, on: 1 - is[3] });
    heads.forEach((h, n) => {
      const l = looks[n < 2 ? n : ROOM];
      h.position.copy(l.at);
      h.quaternion.copy(l.turn).multiply(q4.setFromAxisAngle(o.up, Math.PI));
      grow(h, l.on, 0.95);
    });
    wisps.set((i, p) => {
      const q = (((clock / 3.2 + i / 18) % 1) + 1) % 1;
      p.copy(small.position);
      p.x += (rnd(i) - 0.5) * (0.4 + q * 0.7) + Math.sin(q * 5 + i) * 0.1;
      p.y += 0.2 + q * 1.1;
      p.z += 0.1 + q * 0.6 + (rnd(i + 4) - 0.5) * 0.2;
      return warm * Math.sin(Math.PI * q) * (0.6 + rnd(i + 2) * 0.8);
    });
    return { warm, level: span(hot, 0.5, 2.4, 4.0, 6.2) * is[3], now };
  };

  // ── the pictures ──
  let state = null;
  let gone = 0; // when it was last on
  const slots = []; // per picture: { shot, unit, q, rect, there, … }
  const made = panes.map(() => ({ what: null, when: -9 }));
  let looked = -9;
  let turn = 0;
  const screen = { mid: v3(), turn: new THREE.Quaternion(), x: 1, y: 1 };

  const fronts = (box) => {
    screen.turn.setFromEuler(o.rotation.set(box.rx, box.ry, box.rz));
    screen.mid.set(0, 0, (BOX.d / 2 + 0.045) * box.s).applyQuaternion(screen.turn).add(a.set(box.x, box.y, box.z)).sub(group.position);
    screen.x = (BOX.w - 0.3) * box.s;
    screen.y = (BOX.h - 0.3) * box.s;
  };
  /** The picture we are in: right before our eyes; and on the way out where it belongs, on the screen, at first past its own edges. */
  const hangs = (cam) => {
    filled.visible = !!dive && dive.there > 0.004 && !!window_;
    if (!filled.visible) return;
    const { w, h, x, y, tall } = window_;
    const u = filled.material.uniforms;
    const [tw, th] = dive.size;
    let unit = th / (FILLS * tall); // of one pixel, on the screen
    if (dive.o > 0) {
      filled.quaternion.copy(screen.turn);
      a.set(dive.rect[0] * screen.x, dive.rect[1] * screen.y, 0.05).applyQuaternion(screen.turn).add(screen.mid);
    } else {
      b.set(cam.x, cam.y, cam.z);
      filled.quaternion.setFromRotationMatrix(m4.lookAt(b, c.set(cam.tx, cam.ty, cam.tz), o.up.set(0, 1, 0)));
      unit = (2 * Math.tan((cam.fov * Math.PI) / 360)) / tall;
      a.set(0, 0, -1).applyQuaternion(filled.quaternion).add(b).sub(group.position);
    }
    filled.position.set((w / 2 - x) * unit, (y - h / 2) * unit, 0).applyQuaternion(filled.quaternion).add(a);
    filled.scale.set(w * unit, h * unit, 1);
    u.mid.value.set(x / w, 1 - y / h);
    // In pixels: the frame of the lens, which on the way out becomes that of its place there.
    const high = FILLS * tall;
    u.size.value.set(w, h);
    u.frame.value.set(mix(high * RATIO, (high * tw) / th, dive.shapes), high);
    u.all.value = dive.all;
    u.there.value = dive.there;
    u.line.value = dive.line;
    u.side.value = dive.aside;
    u.soft.value = seg(dive.o, 0, 0.12);
    filled.material.depthTest = dive.all < 0.01;
  };

  // On film all of this has its own colours: for as long as a picture of it is made (footage.js).
  let develop = null;
  let coloured = true;
  const develops_ = () => {
    const [sky, key] = ['isHemisphereLight', 'isDirectionalLight'].map((is) => scene.children.find((o_) => o_[is]));
    const { child } = work.parts;
    const whole_ = [
      develops(room, { ...ROOM_, '#dbe5fb': 'white', '#dbe4f7': 'wood' }, { skip: (o_) => o_ === child || o_ === mask || people.includes(o_) }),
      develops(mask, { ...ROOM_, [TEAL]: 'mask', [MINT]: 'leaf' }),
      ...people.map((p) => develops(p, WEARS)),
      develops(child, { [INK.porcelain]: 'towel', '#ffffff': 'baby', [INK.mint]: 'hat' }, { skip: (o_) => o_ === child.parts.heart }),
      develops(child.parts.heart, { [INK.mint]: 'heart' }),
      daylit(scene, { sky, key }, { air: 'floorLit' }),
    ];
    return (yes) => whole_.forEach((o_) => o_(yes));
  };
  const lens = {
    ...film,
    of: 'recorded', on: false, whole: false,
    scene, camera: eyes, target: targets[0],
    covers: () => (dive?.there ? dive.there * dive.all : film.holds(group) ? film.covers() : 0),
    record(renderer, cel, stage, ratio, shadows, clock) {
      window_ = stage;
      if (lens.film) film.record(renderer, cel, stage, ratio, shadows, clock, { need: lens.others ? [true, true, true, true] : [true], first: false });
      if (!state) return;
      const other = coloured !== inColour();
      if (other) filled.material.uniforms.paper.value.set(colour('air'));
      coloured = inColour();
      const skips = other || clock - looked > 0.4; // not every moment is drawn (a still, a strip): then all of them, now
      looked = clock;
      // The one that was longest ago goes first; what was never made as well.
      const due = slots.filter((s) => s.q > 0 && !s.past && (other || made[s.n].what !== s.what || (s.live && clock - made[s.n].when > 0.001)));
      if (dive && !skips) while (due.length > 1 || (due.length && (turn += 1) % 2)) due.splice(due.findIndex((p) => p.n !== dive.n) < 0 ? 0 : due.findIndex((p) => p.n !== dive.n), 1);
      due.sort((p, r) => (made[p.n].what === p.what ? made[p.n].when : -99) - (made[r.n].what === r.what ? made[r.n].when : -99));
      const inside = dive && dive.there > 0 && !dive.stays;
      if (!due.length && !inside) return;
      const hidden = [...panes, ...beams, said, wisps, ...heads, ...cords, small, glasses, filled, ...scene.children.filter((o_) => o_ !== group && !o_.isLight && !o_.isMesh)].filter((o_) => o_.visible);
      hidden.forEach((o_) => (o_.visible = false));
      const [was, behind] = [renderer.shadowMap.autoUpdate, scene.background];
      renderer.shadowMap.autoUpdate = false;
      scene.background = PAPER;
      develop ??= develops_();
      develop(true);
      const stands = (l) => {
        room.updateWorldMatrix(true, true);
        eyes.position.copy(l.at).applyMatrix4(room.matrixWorld);
        eyes.quaternion.copy(l.turn);
        eyes.updateMatrix();
        eyes.matrixWorldNeedsUpdate = true;
      };
      const were = room.visible;
      room.visible = true;
      if (inside) {
        const { w, h, x, y, tall } = stage;
        const size = [Math.max(4, Math.round(w * ratio)), Math.max(4, Math.round(h * ratio))];
        if (wide.width !== size[0] || wide.height !== size[1]) wide.setSize(...size);
        stands(looks[dive.cam]);
        eyes.fov = (Math.atan(dive.open) * 360) / Math.PI;
        eyes.aspect = 1.55;
        eyes.setViewOffset(tall * 1.55, tall, (tall * 1.55) / 2 - x, tall / 2 - y, w, h);
        cel.render(scene, eyes, wide);
        eyes.clearViewOffset();
        eyes.aspect = RATIO;
      }
      due.slice(0, skips ? due.length : 1).forEach((s) => {
        const late = s.held != null && Math.abs(state.since - s.held) > 0.2;
        if (late) pose({ ...state, since: s.held, prev: null, was: null, k: 1, is: [0, 1, 0, 0] });
        if (late) hidden.forEach((o_) => (o_.visible = false)); // (the pose shows them again)
        const l = looks[s.shot.cam];
        stands(l);
        eyes.fov = (Math.atan(l.open) * 360) / Math.PI;
        eyes.updateProjectionMatrix();
        cel.render(scene, eyes, targets[s.n]);
        if (late) {
          pose(state);
          hidden.forEach((o_) => (o_.visible = false));
        }
        Object.assign(made[s.n], { what: s.what, when: clock });
      });
      develop(false);
      room.visible = were;
      room.updateWorldMatrix(true, true);
      renderer.setRenderTarget(null);
      renderer.shadowMap.autoUpdate = was;
      scene.background = behind;
      hidden.forEach((o_) => (o_.visible = true));
    },
    hang(box, cam) {
      if (film.holds(group)) film.hang(box, cam);
      // On the front of the screen, wherever that is.
      fronts(box);
      hangs(cam);
      room.updateWorldMatrix(true, false);
      panes.forEach((p, n) => {
        const s = slots.find((s_) => s_.n === n);
        p.visible = !!s && s.there > 0.004 && made[n].what === s.what;
        if (!p.visible) return;
        const l = looks[s.shot.cam];
        const fly = s.flies ? seg(s.q, ...FLIES) : 1;
        const [w, h] = [Math.max(s.rect[2] * screen.x - GAP, 0.001), Math.max(s.rect[3] * screen.y - GAP, 0.001)];
        const [w0, h0] = [l.long * l.open * RATIO * 2 * K, l.long * l.open * 2 * K];
        a.set(0, 0, -l.long).applyQuaternion(l.turn).add(l.at).multiplyScalar(K).add(room.position); // in its frame
        b.set(s.rect[0] * screen.x, s.rect[1] * screen.y, 0.004 * n).applyQuaternion(screen.turn).add(screen.mid);
        p.position.lerpVectors(a, b, fly);
        // Nearer to us on the way: over their heads, not through them.
        const over = Math.sin(Math.PI * fly);
        p.position.z += 1.5 * over;
        p.position.y += 0.25 * over;
        p.quaternion.copy(l.turn).slerp(screen.turn, s.flies ? seg(s.q, FLIES[0], mix(...FLIES, 0.7)) : 1);
        const [pw, ph] = [mix(w0, w, fly), mix(h0, h, fly)];
        p.scale.set(pw, ph, 1);
        const u = p.material.uniforms;
        u.size.value.set(pw, ph);
        u.there.value = s.there * (s.flies ? seg(s.q, ...SHOWS) : 1);
        u.lit.value = Math.max(1 - fly, s.lit);
        u.pale.value = s.pale;
        u.says.value = s.says * fly;
        u.soft.value = s.soft;
        [u.heat.value, u.level.value] = s.heat ?? [0, 0];
        u.lifts.value = s.what === '0:0' ? 1 : 0;
        u.drawn.value = s.shot.drawn ? seg(fly, 0.45, 1) : 0;
        if (!s.stands) u.clock.value = state.clock;
      });
    },
    dispose() {
      [...targets, wide].forEach((o_) => o_.dispose());
      film.dispose();
    },
  };

  let only = false;
  let remains = []; // what is on the screen, for who goes on before there is anything new
  const flying = (shot, q) => shot.dive == null && q < FLIES[1];
  /** What unit `u` had on the screen at its second `s`, as it stays there after somebody goes on to the next. */
  const stayed = (u, s, there, blurs_) => {
    const at = divesAt(u, s);
    const blurs = at && at.k < 1 ? 1 : blurs_; // (not all the way in yet: then it went out of focus while we drew back)
    const has = SHOTS[u].map((shot, n) => (at?.n === n ? at.k > 0.6 : shot.dive == null ? s - shot.from > FLIES[1] : s > outAt(shot) + shot.from));
    const many = has.filter(Boolean).length;
    const ready = s - READY[u];
    const rects = ready > 0 ? (u ? split(SHOTS[u].length, ready) : together_(ready)).at : laidIn(u, many);
    return SHOTS[u].flatMap((shot, n) => (has[n] && rects[n]?.[2] ? [{ n, shot, q: 99, past: true, flies: false, held: null, live: false, what: `${u}:${n}`, rect: rects[n], there, lit: 0, soft: at?.n === n ? blurs : 1, pale: (shot.drawn ? 0.7 : 0.3) * (at?.n === n ? blurs : 1), says: 0 }] : [])); // (the one you were in: only now)
  };

  return {
    group,
    lens,
    journey: JOURNEY,
    turn: TURNS,
    still: (u) => JOURNEY + [22.2, 22.2, 20.1, 23][u], // all that is recorded, together on the screen
    update(now) {
      const { t, entered = t, unit, prev, since, prevSince = since, out, left, clock, hero, cam, away = 0, tells = {}, to: heading } = now;
      const again = t - entered > 0.5; // from the other side
      // The cameras' own seconds: they begin once you are there, and after a passage once they are.
      if (!left) waited[unit] = prev == null ? 0 : WAITS;
      const was = prev == null ? null : { at: prevSince - since - (waited[prev] ?? 0), goes: clamp(since / 1.1) };
      const k = prev == null ? 1 : seg(since, 0.5, 2.1, ease.sine);
      const is = [0, 1, 2, 3].map((u) => (u === unit ? k : u === prev ? 1 - k : 0));
      room.position.x = away;
      state = { unit, prev, since: since - (waited[unit] ?? 0), prevSince, clock, is, k, was, watch: t - 5 }; // (`watch`: from when the screen hangs; till then everybody stays where he expects them)
      const { warm, level } = pose(state);
      const secs = state.since;

      // ── the screen: pushed in, and it stays behind the bed ──
      if (!left) gone = clock;
      const stays = left && EMPTY_HANDED.includes(heading);
      // The next has it; or nobody, and then all of it stays up there. What was on the screen goes only when the next picture is behind it (carry.js, `SHOWS`): never an empty screen.
      const goes = stays ? 0 : seg(clock - gone, 0.8, 1.25);
      const quits = stays ? 0 : seg(clock - gone, 0, 0.5); // the lines of the cameras, and what is on its way there
      const comes = seg(t, 0.2, 3.2, ease.sine);
      // Low while he pushes it, round the back of whoever is at their post (BACK); and up it goes, on its pole, over their heads.
      const rises = seg(t, 3.7, 4.9, ease.land);
      const { x, y, z, s: size_ } = HANGS;
      const at = { x: mix(0.9, x, comes), y: mix(1.95, y, rises), z: mix(mix(-0.45, BACK, seg(t, 2.4, 3.2, ease.sine)), z, rises), s: mix(1.2, size_, rises) };
      Object.assign(hero, placed(at), { stand: 1 - seg(t, 3.5, 4.3) });
      by.goes(now, hero, { stops: 3.3 });
      // Two cords come down for it, and take it up; the ceiling is far above what we see.
      const down = again ? 1 : seg(t, 2.6, 3.7, ease.sine);
      cords.forEach((it, n) => {
        it.visible = !left && down > 0.001;
        it.position.set(at.x + (n ? 1 : -1) * 1.1 * at.s, mix(at.y + 9, at.y + (BOX.h / 2) * at.s - 0.05, down) + 4.5, at.z - 0.1);
      });
      const home = { x: 0, y: 3, z: 11.9, tx: 0, ty: 2.5, tz: 0, fov: 26 };
      Object.assign(cam, home);

      // The recording that was on it goes on until the cameras have theirs.
      // From a place that had none (the fork, an address), it comes up as he wheels it in.
      const came = left || (again ? entered > 1.2 : t > 5) ? 0 : film.take(group) * (again ? 1 : 1 - seg(t, 0.15, 1));
      const holds = film.holds(group);
      const first = SHOTS[unit][0].from; // it goes on until we are in the first of them
      // (Going back too it dissolves: never a cut.)
      const melt = again ? Math.max(came, seg(entered, 0.7, 1.15)) : Math.max(came, seg(secs, first + 1.3, first + 2), prev == null || only ? 0 : seg(since, 0, 0.6));
      if (!left) only = (prev == null || only) && melt < 0.5; // all there is on the screen as yet: then it stays, for whoever goes on to the next unit
      lens.film = holds && melt < 0.995 && !left;
      lens.others = t < 3;
      if (holds && !left) {
        film.on(clock);
        film.show({ melt, lit: 0, says: 0, noted: 3 * (1 - seg(t, 0.2, 0.9)), monitor: again ? monitored(unit) : 0 }); // (from the other side it is in it already)
      }
      lens.on = lens.film || !left || goes < 1;

      // ── what each sees ──
      const old = prev != null && since < LEAVES ? prev : null;
      const u = old ?? unit;
      const s_ = old == null ? secs : was.at;
      const in_ = left ? null : divesAt(u, s_);
      const fades = old == null ? (again && !left ? seg(entered, 0, 0.7) : 1) : 1 - (in_ ? seg(since, 0.85, LEAVES) : seg(since, 0, 0.6));
      // Its pictures stay up, out of focus, until we are in the first camera of the next unit: never an empty screen.
      const stay = prev == null || (secs - first - IN[0]) / (IN[1] - IN[0]) > 0.84 ? 0 : 1;
      const blur = prev == null ? 0 : seg(since, 0.05, 0.75, ease.sine);
      const list = SHOTS[u];
      const how = list.map((shot) => far(shot, s_));
      if (in_ && old != null) {
        // You go on while in there: then out of it first.
        if (in_.k < 1) in_.k *= 1 - seg(since, 0, 0.8, ease.sine);
        else in_.o = mix(in_.o, 1, clamp(since / 0.95));
      }
      // How long it is on the screen: one we go in with, from when we draw back.
      const from_ = left || old != null ? divesAt(u, s_) : null; // left while we were in there: then what it sees hangs there already
      const inside = (n) => from_?.n === n && from_.k > 0.6 && (left || !from_.o);
      const qs = how.map(({ q, dives }, n) => (!dives ? q : inside(n) ? 1 : in_?.n === n ? (in_.o > 0 ? in_.o * OUT : -1) : q - outAt(list[n])));
      // The last one that came makes room for itself.
      const began = qs.filter((q) => q > 0).length;
      const last = qs.reduce((m, q, n) => (q > 0 ? n : m), 0);
      const room_ = !began ? 0 : how[last].dives ? 1 : seg(qs[last], mix(...FLIES, 0.1), mix(...FLIES, 0.8), ease.sine);
      // And when they are all there, they take turns.
      const ready = s_ - READY[u];
      const now_ = ready > 0 ? (u ? split(list.length, ready) : together_(ready)) : null;
      const lead = now_ && (now_.lead ?? leads(list.length, ready));
      if (!left) tells.now = u !== unit || u ? -1 : s_ < 0.6 ? -1 : (now_?.part ?? 0);
      slots.length = 0;
      const opens = beams.map(() => 0);
      let signals = 0;
      const hot_ = u === 3 && warm > 0.35; // Melbourne's only camera is too warm: what it had stands still (it was an empty screen, and nobody knew why)
      list.forEach((shot, n) => {
        const q = qs[n];
        if (q > 0) {
          const full = now_ ? now_.at[n] : laidIn(u, began)[n];
          const before = now_ || n === last ? full : laidIn(u, began - 1)[n];
          const live = shot.held == null;
          const rect = full.map((v, i) => mix(before[i], v, room_));
          slots.push({ n, shot, q, flies: !how[n].dives, held: shot.held ?? null, live: live && !left && rect[2] > 0 && !hot_, stands: hot_, what: `${u}:${n}`, rect, there: (in_?.n === n && !inside(n)) || !rect[2] ? 0 : (old != null && !flying(shot, q) ? 1 : fades) * (1 - (!how[n].dives && flying(shot, q) ? quits : goes)), lit: 0, soft: Math.max(n === 2 && !u ? (now_?.soft ?? 0) : 0, old == null ? 0 : blur), pale: Math.max(u === 3 ? 0.55 * warm : 0, old == null ? 0 : blur * (shot.drawn ? 0.7 : 0.3)), says: shot.says && !(u === 3 && warm > 0.5) ? 1 : 0 });
        }
        // Its lines: out before we go in, and until the next one lights up. Never two at once.
        const next = list[n + 1];
        const goes_ = next ? 1 - seg(s_, next.from - 0.5, next.from - 0.05) : 1;
        const first = seg(how[n].q, 0, OPENS) * goes_;
        const k_ = !now_ ? first : shot.held != null ? 0 : lead.one === n ? (n === last ? lead.k : lead.k * seg(ready, 0.35, 0.9)) : first * (1 - seg(ready, 0, 0.35));
        if (shot.cam === SIGNAL) {
          signals = k_ * fades * (1 - quits);
          return;
        }
        opens[shot.cam] = Math.max(opens[shot.cam], k_ * fades * (1 - quits) * (shot.cam === SMALL ? 1 - warm : 1));
      });
      if (u === 3 && warm > 0.01 && slots.length) slots.reduce((m, o_) => (o_.rect[2] * o_.rect[3] > m.rect[2] * m.rect[3] ? o_ : m)).heat = [warm, level]; // (on the largest)
      if (old == null && stay) slots.push(...stayed(prev, was.at, 1 - goes, seg(since, LEAVES, LEAVES + 0.6, ease.sine)));
      // Through a unit that had nothing on the screen yet: what was there before it stays.
      const seen = slots.filter((o_) => o_.there > 0.5 && made[o_.n].what === o_.what);
      if (!left && prev != null && !stay) remains = [];
      else if (!left && seen.length) remains = seen.map((o_) => ({ ...o_, q: 99, past: true, flies: false, held: null, live: false, stands: true, lit: 0, says: 0, there: 1, soft: 1, pale: o_.shot.drawn ? 0.7 : 0.3, heat: null }));
      else if (!left && prev != null && remains.length) slots.splice(0, slots.length, ...remains);
      edge.material.opacity = signals;
      edge.visible = signals > 0.01;
      beams.forEach((g, n) => {
        const l = looks[n];
        g.position.copy(l.at);
        g.quaternion.copy(l.turn);
        g.show(l.long * l.open * RATIO, l.long * l.open, l.long, seg(opens[n], 0, 0.6), opens[n]);
      });

      // ── in, and out again ──
      dive = null;
      if (in_) {
        const l = looks[list[in_.n].cam];
        fronts(hero);
        const place = in_.n;
        const rect = laidIn(u, place + 1)[place];
        const size = [rect[2] * screen.x - GAP, rect[3] * screen.y - GAP];
        const open = (l.open * Math.min(1, RATIO / (size[0] / size[1]))) / FILLS;
        const inside = in_.k >= 1;
        const o_ = in_.o;
        dive = {
          n: in_.n, cam: list[in_.n].cam, o: o_, rect, size, open, stays: old != null,
          there: inside ? 1 : seg(in_.k, 0.6, 0.84, ease.sine), all: 1 - seg(o_, 0.03, 0.5, ease.sine), shapes: seg(o_, 0, 0.45, ease.sine),
          line: inside ? 1 - seg(o_, 0.7, 1) : seg(in_.k, 0.6, 0.84), aside: window_ && window_.h > window_.w ? 0 : 1 - seg(o_, 0, 0.4),
        };
        if (!inside) {
          // Along the lines: first behind it, then into it.
          const g = ease.io(in_.k);
          to.copy(l.at).multiplyScalar(K);
          dir.copy(l.to).sub(l.at).normalize();
          back.copy(to).addScaledVector(dir, -1.2);
          back.y += 0.55 * (1 - Math.abs(dir.y));
          const mixes = (f, i) => mix(mix(home[f], back.getComponent(i), g), mix(back.getComponent(i), to.getComponent(i), g), g);
          const looksAt = ease.sine(clamp(in_.k * 1.25));
          Object.assign(cam, {
            x: mixes('x', 0), y: mixes('y', 1), z: mixes('z', 2),
            tx: mix(home.tx, l.to.x * K, looksAt), ty: mix(home.ty, l.to.y * K, looksAt), tz: mix(home.tz, l.to.z * K, looksAt),
            fov: mix(home.fov, (Math.atan(open) * 360) / Math.PI, seg(in_.k, 0.35, 1)), dives: seg(in_.k, 0, 0.3),
          });
        } else {
          // Out: from right before its place on the screen.
          const g = seg(o_, 0, 1);
          back.set(rect[0] * screen.x, rect[1] * screen.y, 0).applyQuaternion(screen.turn).add(screen.mid);
          const off = size[1] / FILLS / 2 / Math.tan((home.fov * Math.PI) / 360);
          Object.assign(cam, { x: mix(back.x, home.x, g), y: mix(back.y, home.y, g), z: mix(back.z + 0.05 + off, home.z, g), tx: mix(back.x, home.tx, g), ty: mix(back.y, home.ty, g), tz: mix(back.z, home.tz, g), dives: 1 });
        }
      }
      // Its body, and the lines before our eyes, make way for who comes in.
      const passes = dive && dive.o === 0 ? seg(in_.k, 0.42, 0.62) : 0;
      if (passes) {
        const body_ = [heads[0], heads[1], null, small, heads[2]][dive.cam];
        body_?.scale.multiplyScalar(Math.max(1 - passes, 0.001));
        beams[dive.cam].fade(1 - passes);
      }
      lens.whole = !!dive && dive.there === 1 && dive.all === 1;
      room.visible = !lens.whole;
      glasses.lit(opens[WORN]);
      const wears = is[1];
      glasses.visible = wears > 0.01;
      glasses.scale.setScalar(Math.max(wears, 0.01));

      // ── voices: where there is sound ──
      const n = Math.floor(clock / 6.2);
      const talks = rnd(n * 5.1) > 0.35 ? span(clock / 6.2 - n, 0.1, 0.16, 0.5, 0.56) : 0;
      const heard = u === 0 ? opens[ROOM] : fades * seg(secs, 3, 4) * (1 - warm);
      said.say(a.copy(people[2].position).add(b.set(-0.95, 2.3, 0.2)), talks * heard * (1 - out));
    },
  };
}
