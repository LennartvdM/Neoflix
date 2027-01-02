/**
 * building.js — where the film takes place: one long building. The
 * recording travels along its corridor, and every sentence and every
 * question is a place where the wall opens (the owner, 2026-12-22, about
 * a road that only waved: "it's just following a sine wave without
 * arriving anywhere").
 *
 * The recording and the camera stay where they are and the building goes
 * by. A next question is further along the corridor; another unit is
 * another floor, and the building goes up or down past you. The corridor
 * is laid out as you set off, and as long as the journey needs (`LONG`):
 * that is the magic in the distance. What you came past stays where it
 * was, so going back you meet it again. Some places are near (`near` in a scene): round the corner, at walking pace.
 *
 *   .put(name, unit)              be there
 *   .go(name, t, seconds, wait)   travel there, from wherever it is now (after `wait`, if it stands still); `race`: with somebody who is in a hurry too (and whether they are)
 *   .lift(unit, t, seconds)       to another floor
 *   .draw(t)
 *   .away(name)                   how far off that place is now, along x
 * Some scenes happen in a room we were in already (`roomOf` in world.js): then it stands still.
 *
 * Everything in it is quiet: it is what you travel through, not what you
 * look at: it stands in a light haze (haze.js). Who is about (passers.js) looks up as the recording comes by.
 */
import * as THREE from 'three';
import { LINE } from './ring.js';
import { GROUND, clamp, clay, ease, glow, INK, mesh, mix, person, rnd, ROLE, slab } from './kit.js';
import { hazed } from './haze.js';
import { sideOf } from '../captions.js';
import { SCENES, roomOf } from '../world.js';
import { KINDS, passer } from './passers.js';

export const LONG = 30; // from one place to the next, unless it is near (`go`, `long`)
const MORE = 3; // how much further it is when words stand on the wall at both ends, or there is no room for anybody in between
const OPEN = 5.5; // half of what is open at a place
const WALL = { z: -6.6, d: 0.5, h: 7.4 };
const FLOOR = 7.9; // from one floor to the next
const ABOUT = 7; // how many are on their way between two places
const FREE = [-5.5, -1.6]; // the floor they have, from the ones along the wall to where the screen comes by
/** Between the questions the recording is pushed along, and whoever does that goes round the back of it: there they leave him that much. (He walked through a bed, a child, a colleague.) */
const PUSHED = -3.5;
const WORDS = { left: 8.6, right: 5.8 }; // how much of the wall is for the words, on their side of a place (to the right the window ends sooner)
const SEEN = [-14, 11]; // what of it can be in the picture

const OFTEN = Object.keys(KINDS).filter((kind) => !KINDS[kind].rare); // who may be about anywhere
const [story, asked] = [SCENES.story.filter((name) => roomOf(name) === name), SCENES.questions];
const ORDER = [...story.slice(0, -1), ...asked, story[story.length - 1]];
const TONES = ['#8296f0', '#74bcc6', '#a9bbdf', '#6f7fa8'];
const pale = (c, k) => new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k);
/** Sets off gently, goes on at one pace, arrives gently. */
const cruise = (k, a = 0.32) => {
  const all = 1 - a;
  if (k < a) return (k * k) / (2 * a) / all;
  if (k > 1 - a) return 1 - ((1 - k) * (1 - k)) / (2 * a) / all;
  return (k - a / 2) / all;
};

/** Not as if on rails: from beat to beat, a little faster and slower, a good second each. (It was more, while the camera was nailed to him: operator.js.) (`k` stays the same at both ends.) */
const strides = (k, secs) => {
  const n = Math.max(Math.round(secs / 1.15), 1);
  return k - (0.18 * Math.sin(2 * Math.PI * n * k)) / (2 * Math.PI * n);
};

/** One thing that moves along one axis, and can be sent elsewhere under way without a jolt. */
function traveller(at = 0) {
  let [from, to, t0, secs, v0] = [at, at, 0, 1, 0];
  let rides = false; // not on foot
  const where = (t) => {
    const k = clamp((t - t0) / secs);
    return from + (to - from) * (rides ? ease.ride(k) : strides(cruise(k), secs)) + v0 * secs * k * (1 - k) ** 2;
  };
  return {
    where,
    get to() {
      return to;
    },
    get from() {
      return from;
    },
    put(x) {
      [from, to, v0] = [x, x, 0];
    },
    send(x, t, s, wait = 0, ride = false) {
      const v = (where(t) - where(t - 0.01)) / 0.01;
      // Someone may have to pick something up first; not if we are under way.
      [from, to, t0, secs, v0] = [where(t), x, t + (Math.abs(v) < 0.01 ? wait : 0), s, v];
      rides = ride;
    },
  };
}

/** Numbers on the wall, as in any hospital: the questions' own. */
const signs = {};
function sign(n) {
  if (signs[n]) return signs[n];
  const c = document.createElement('canvas');
  [c.width, c.height] = [512, 384];
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.font = '600 330px "Space Grotesk", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(n).padStart(2, '0'), 256, 206);
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 4;
  return (signs[n] = map);
}

/** What there is along the wall between two places: `passed` are the questions in between, each its own door, if there is room for them. */
function along(seg, floor) {
  if (seg.b - seg.a < 2 * OPEN + 2) return []; // one hall: there is no wall between them
  const near = seg.b - seg.a < LONG - 1;
  // Where the words stand beside a place nothing hangs on the wall, and nobody is about before it (WORDS):
  // to the left of it at the end, to the right of it at the beginning. The last place stands furthest to the right in the window.
  const [from_, to_] = seg.names.map((name) => sideOf(name, floor));
  const a = seg.a + OPEN + (from_ === 'right' ? WORDS.right : 1.6);
  const b = seg.b - OPEN - (near ? 1.6 : seg.last ? 11 : to_ === 'left' ? WORDS.left : 4.6);
  const r = (n) => rnd(seg.seed * 31 + floor * 7.3 + n);
  const fits = Math.floor((b - a) / 2.2); // (a door is 1.75 wide)
  const passed = seg.passed.length > fits ? [] : seg.passed; // all of them or none: from the fork to the end there were eight, into each other
  const count = near ? 0 : Math.max(Math.min(3, fits), passed.length); // (near, all the wall there is is for the words)
  const gap = (b - a) / count;
  const things = [];
  const start = Math.floor(r(1) * 3);
  for (let i = 0; i < count; i += 1) {
    const x = a + gap * (i + 0.5);
    const n = passed.find((p, j) => Math.floor(((j + 0.5) * count) / passed.length) === i);
    if (n) things.push({ kind: 'door', x, n, ajar: 0 });
    else if ((i + start) % 3 === 1) things.push({ kind: 'window', x });
    else things.push({ kind: 'door', x, n: null, ajar: (i + start) % 3 === 2 ? 1 : 0 });
    if (i % 2 === 0 && !seg.race) things.push({ kind: 'person', x: x + (r(i + 9) - 0.5) * 0.5 + gap * 0.5, z: WALL.z + 0.78 + r(i + 5) * 0.14, who: Math.floor(r(i + 3) * 3), n: i });
  }
  if (seg.race && !near) {
    // Nobody else is about, then.
    const { t, way, which } = seg.race;
    HURRIES[(which - 1) % HURRIES.length].forEach((o) => things.push({ ...o, kind: 'passer', race: { ...o, t, way, a: way > 0 ? seg.a : seg.b } }));
    return things;
  }
  // And who is on their way: one of a kind, each on a piece of floor of their own, which nobody
  // else reaches, not even with a wheel (scripts/travelling-clips.mjs). The largest first.
  const nearest = seg.names.some((name) => asked.includes(name)) ? PUSHED : FREE[1];
  const who = OFTEN;
  const from = Math.floor(r(40) * who.length);
  // Near, they are about at the place itself, well behind who stands there.
  // (Not with a bed; and not who could be taken for the one it is about.)
  const [starts, ends] = near ? [seg.b - OPEN + 0.6, seg.b + OPEN - 0.5] : [a, b];
  const till = (kind, z) => (near && !(KINDS[kind].takes[1] < 0.8 && kind !== 'doctor' && z < -3.6) ? starts : ends);
  const all = Array.from({ length: ABOUT }, (_, i) => ({ i, kind: who[(from + i * 2) % who.length] }));
  const room = ({ kind }) => KINDS[kind].takes[0] * KINDS[kind].takes[1];
  const taken = [];
  for (const { i, kind } of all.sort((p, q) => room(q) - room(p))) {
    const { pace, takes: [wide, long] } = KINDS[kind];
    const places = [];
    for (const far of pace ? [5, 4, 3, 2.2, 1.5] : [0]) {
      for (let z = FREE[0] + wide; z <= nearest - wide + 0.01; z += 0.2) {
        for (let lo = starts + long; lo + far <= till(kind, z) - long; lo += 0.5) {
          const floor_ = [lo - long, lo + far + long, z - wide, z + wide];
          if (taken.every((o) => o[0] >= floor_[1] || o[1] <= floor_[0] || o[2] >= floor_[3] || o[3] <= floor_[2])) places.push({ lo, hi: lo + far, z, floor_ });
        }
      }
      if (places.length) break;
    }
    if (!places.length) continue; // (it is busy enough)
    const { floor_, ...at } = places[Math.floor(r(i + 60) * places.length)];
    taken.push(floor_);
    things.push({ kind: 'passer', who: kind, pace, ...at, at: r(i + 50) * 2, way: r(i + 70) < 0.5 ? 1 : -1, once: long > 1.2 });
  }
  return things;
}
/**
 * Who is in a hurry, on some of the rides by a link (stage.js, `HURRY`): so far from the place one leaves, so many metres a second. One overtakes them halfway,
 * for a moment, and forgets them; and when one has arrived they come by behind the scene. (They raced along with the ride first: that is over before it is seen.)
 */
const HURRIES = [
  // Two wheelchairs, neck and neck; and the one behind gets there first.
  [{ who: 'wheelchair', z: -4.85, from: 12.2, pace: 4.9 }, { who: 'wheelchair', z: -3.45, from: 9.6, pace: 5.9 }],
  // A family on its way to see the baby, balloon and all.
  [{ who: 'kids', z: -4.3, from: 11.4, pace: 4.4 }],
  // And the next time there is only the balloon, and who is after it.
  [{ who: 'loose', z: -4.3, from: 11.4, pace: 4.1 }],
];
const PAST = LONG + 12; // then they are gone
function races({ t, way, a, from, pace }, clock) {
  const d = pace * (clock - t);
  // (Their steps are longer when they run: at the pace of who walks it was a blur.)
  return { x: from + d < PAST ? a + way * (from + d) : Infinity, d: d * 0.5, turn: (way * Math.PI) / 2 };
}
/** Where someone on their way is, at `clock`: they turn round at the ends. What is long goes one way, and has arrived. */
function strolls(o, clock) {
  if (o.race) return races(o.race, clock);
  const { lo, hi, at, way, pace, once } = o;
  const long = hi - lo;
  if (once && pace) {
    const gone = pace * Math.max(0, clock - (o.since ??= clock));
    const d = gone < long - 0.6 ? gone : long - 0.6 * Math.exp(-(gone - long + 0.6) / 0.6);
    return { x: way > 0 ? lo + d : hi - d, d, turn: (way * Math.PI) / 2 };
  }
  if (!pace) return { x: lo + (at / 2) * long, d: 0, turn: 0.5 };
  const d = at * long + (way > 0 ? 0 : long) + pace * clock;
  const u = (d / long) % 2;
  const back = u > 1;
  const left = (back ? 2 - u : 1 - u) * long; // to where they turn
  const since = (back ? u - 1 : u) * long;
  const half = Math.max(0, 1 - left / 0.5) * 0.5 - Math.max(0, 1 - since / 0.5) * 0.5;
  return { x: lo + (back ? 2 - u : u) * long, d, turn: (back ? -1 : 1) * Math.PI * 0.5 + Math.PI * half };
}

/** One floor of it, with a stock of parts that are put where they are needed. */
function storey(line) {
  const g = new THREE.Group();
  const cut = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.001)]; // under the floor there is nothing to see
  const stuff = (m) => hazed(Object.assign(m, { clippingPlanes: cut }));
  const clear = (m) => Object.assign(m, { clippingPlanes: cut }); // the windows: no haze
  const wallStuff = stuff(clay('#c6d2e6'));
  const white = stuff(clay('#f4f7fc'));
  const band = stuff(clay('#ffffff'));
  const rail = stuff(clay('#ffffff'));
  const leaf = stuff(clay('#ffffff'));
  const light = stuff(glow('#ffffff', 0.35));
  const day = clear(glow('#cfe0fb', 0.25));
  const sash = clear(clay('#f4f7fc'));
  const box = new THREE.BoxGeometry(1, 1, 1);
  const post = new THREE.CylinderGeometry(WALL.d / 2, WALL.d / 2, 1, 20);
  const bar = new THREE.CylinderGeometry(0.055, 0.055, 1, 12).rotateZ(Math.PI / 2);
  const still = { cast: false, take: false }; // (what takes a shadow also throws one, with this kind)
  /** The same shape every time, and what it is made of: nine doors are one door. */
  const same = (make) => {
    let first = null;
    return () => (first ? first.clone() : (first = make()));
  };
  const stock = (n, make) => {
    const all = Array.from({ length: n }, () => {
      const o = make();
      g.add(o);
      return o;
    });
    let used = 0;
    return {
      begin() {
        used = 0;
      },
      next() {
        const o = all[used];
        if (o) o.visible = true;
        used += 1;
        return o;
      },
      end() {
        for (let i = used; i < n; i += 1) all[i].visible = false;
      },
    };
  };
  const front = WALL.z + WALL.d / 2;
  const walls = stock(3, () => {
    const w = new THREE.Group();
    const face = mesh(box, wallStuff, still);
    const low = mesh(box, band, still);
    const top = mesh(box, white, still);
    const hold = mesh(bar, rail, still);
    const ends = [mesh(post, white, still), mesh(post, white, still)];
    w.add(face, low, top, hold, ...ends);
    w.lay = (x0, x1) => {
      const [m, l] = [(x0 + x1) / 2, x1 - x0];
      face.scale.set(l, WALL.h, WALL.d);
      face.position.set(m, WALL.h / 2, WALL.z);
      low.scale.set(l, 0.82, 0.06);
      low.position.set(m, 0.41, front + 0.02);
      top.scale.set(l, FLOOR - WALL.h, WALL.d + 0.24);
      top.position.set(m, (WALL.h + FLOOR) / 2, WALL.z);
      hold.scale.set(l - 0.5, 1, 1);
      hold.position.set(m, 1.02, front + 0.13);
      ends.forEach((e, i) => {
        e.scale.set(1.5, FLOOR, 1.5);
        e.position.set(i ? x1 : x0, FLOOR / 2, WALL.z);
      });
    };
    return w;
  });
  const [frames, insides, wings, sashes, panes] = [
    () => slab(1.75, 2.85, 0.3, white, { r: 0.24 }), () => slab(1.36, 2.6, 0.06, light, { r: 0.14 }), () => slab(1.36, 2.6, 0.08, leaf, { r: 0.14 }),
    () => slab(2.3, 1.6, 0.24, sash, { r: 0.3 }), () => slab(1.95, 1.25, 0.06, day, { r: 0.2 }),
  ].map(same);
  const doors = stock(9, () => {
    const d = new THREE.Group();
    const frame = frames();
    frame.position.set(0, 1.42, front);
    const inside = insides();
    inside.position.set(0, 1.32, front + 0.14);
    const hinge = new THREE.Group();
    hinge.position.set(-0.68, 1.32, front + 0.18);
    const wing = wings();
    wing.position.x = 0.68;
    const eye = mesh(new THREE.CircleGeometry(0.24, 32), light, still);
    eye.position.set(0.68, 0.45, 0.06);
    const number = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.825), stuff(new THREE.MeshBasicMaterial({ transparent: true, color: '#4a5f9e', depthWrite: false })));
    number.position.set(0.68, 0.42, 0.065);
    hinge.add(wing, eye, number);
    d.add(frame, inside, hinge);
    [frame, inside, wing].forEach((m) => (m.castShadow = m.receiveShadow = false));
    d.set = (n, open) => {
      number.visible = !!n;
      eye.visible = !n;
      if (n) number.material.map = sign(n);
      hinge.rotation.y = -open * 0.95;
    };
    return d;
  });
  const windows = stock(4, () => {
    const w = new THREE.Group();
    const frame = sashes();
    const pane = panes();
    pane.position.z = 0.12;
    [frame, pane].forEach((m) => (m.castShadow = m.receiveShadow = false));
    w.add(frame, pane);
    w.position.set(0, 2.35, front);
    return w;
  });
  const numbers = stock(3, () => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.03), stuff(new THREE.MeshBasicMaterial({ transparent: true, color: '#93a5ec', depthWrite: false })));
    m.position.z = front + 0.02;
    return m;
  });
  const people = stock(5, () => {
    const p = person({ tone: ROLE.doctor, size: 1.02 });
    p.traverse((o) => o.material && o.material !== GROUND && stuff(o.material));
    return p;
  });
  const paint = stuff(clay('#ffffff', { vertexColors: true }));
  const about = Object.fromEntries(OFTEN.map((kind) => [kind, stock(2, () => passer(kind, paint))]));
  const parts = [walls, doors, windows, numbers, people, ...Object.values(about)];
  const who = [ROLE.doctor, ROLE.nurse, ROLE.guide];
  let toned = null;
  g.draw = ({ at, stops, segs, floor, t }) => {
    if (toned !== floor) {
      toned = floor;
      band.color.copy(pale(TONES[floor], 0.45));
      rail.color.copy(pale(TONES[floor], 0.1));
      leaf.color.copy(pale(TONES[floor], 0.72));
    }
    parts.forEach((p) => p.begin());
    const seen = (x, r = 0) => x - at > SEEN[0] - r && x - at < SEEN[1] + r;
    // The wall: from one opening to the next, and on past the last.
    [null, ...stops].forEach((s, i) => {
      const x0 = s ? s.x + OPEN : at + SEEN[0] - 8;
      const n = stops[i];
      const x1 = n ? n.x - OPEN : at + SEEN[1] + 8;
      if (x1 - x0 < 1 || x1 < at + SEEN[0] || x0 > at + SEEN[1]) return;
      walls.next()?.lay(Math.max(x0, at - 30) - at, Math.min(x1, at + 30) - at);
    });
    stops.forEach((s, i) => {
      const mid = s.x - OPEN - 1.8;
      if (!s.n || !seen(mid, 2)) return;
      if (i && s.x - stops[i - 1].x < 2 * OPEN + 4) return; // in one hall there is no wall for it
      const m = numbers.next();
      if (!m) return;
      m.position.x = mid - at;
      m.position.y = 3.5;
      m.material.map = sign(s.n);
      // It tells you where you are passing. Once you are there the wall is for the words.
      m.material.opacity = clamp((Math.abs(s.x - at) - 0.6) / 4);
    });
    segs.forEach((seg) => {
      (seg.things[floor] ||= along(seg, floor)).forEach((o) => {
        if (o.kind === 'passer') {
          const s = strolls(o, t);
          if (!seen(s.x, 1.5)) return;
          if (!about[o.who]) parts.push((about[o.who] = stock(1, () => passer(o.who, paint)))); // (somebody rare: made when they come)
          const p = about[o.who].next();
          if (!p) return;
          p.position.set(s.x - at, 0, o.z);
          p.rotation.y = s.turn;
          const to = Math.atan2(at - s.x, -o.z) - s.turn;
          const side = Math.atan2(Math.sin(to), Math.cos(to));
          p.act({ d: s.d, clock: t, look: Math.abs(side) < 2 ? side * 0.8 : 0, wall: Math.sin(s.turn) });
          return;
        }
        if (!seen(o.x, 1.5)) return;
        const x = o.x - at;
        if (o.kind === 'door') {
          const d = doors.next();
          if (!d) return;
          d.position.x = x;
          d.set(o.n, o.ajar);
        } else if (o.kind === 'window') {
          const w = windows.next();
          if (w) w.position.x = x;
        } else {
          const p = people.next();
          if (!p) return;
          if (p.userData.who !== o.who) p.tone(who[(p.userData.who = o.who)]);
          p.position.set(x, 0, o.z);
          // They look at what comes by, and after it.
          const turn = Math.atan2(-x, -o.z);
          p.rotation.y = turn * 0.45;
          p.look(clamp(turn * 0.55, -1, 1), 0).bob(t, o.n + o.who * 3);
        }
      });
    });
    parts.forEach((p) => p.end());
  };
  return g;
}

export function makeBuilding() {
  const group = new THREE.Group();
  group.userData.building = true;
  const [here, other] = [storey(), storey()];
  // The line on the floor, and the ring it runs into at every place. They are paint: before all that stands there, and nothing is ever behind them. (They lay a finger's breadth
  // above the floor, as a thing, and came through the line round whoever stood on them. The owner, 2026-12-28: "See how the outline still intersects with assets? (white ring on the floor)")
  const paint = new THREE.MeshBasicMaterial({ color: '#ffffff', depthWrite: false });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.11).rotateX(-Math.PI / 2), paint);
  line.material = paint.clone();
  Object.assign(line.material, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor }); // (see-through, and yet not drawn last, as `transparent` is)
  line.position.set(0, 0.012, LINE.z);
  const ringShape = new THREE.RingGeometry(LINE.r - LINE.half, LINE.r + LINE.half, 120).rotateX(-Math.PI / 2);
  const rings = [0, 1, 2].map(() => new THREE.Mesh(ringShape, paint));
  [line, ...rings].forEach((o) => (o.renderOrder = -60)); // (also before the little rooms: niche.js)
  group.add(here, other, line, ...rings);

  const x = traveller();
  const y = traveller();
  let stops = []; // the places laid out, from left to right: { name, n, x }
  let segs = []; // what is between them
  let target = null;
  let unit = 0;
  let was = 0; // the floor you left
  let rose = 0; // all the way up and down there has been
  let seed = 1;
  const numberOf = (name) => (asked.includes(name) ? asked.indexOf(name) + 1 : null);
  const add = (name, at) => {
    const s = { name, n: numberOf(name), x: at };
    stops = [...stops, s].sort((a, b) => a.x - b.x);
    return s;
  };

  const api = {
    group,
    put(name_, u) {
      const name = roomOf(name_);
      [stops, segs] = [[], []];
      target = add(name, 0);
      x.put(0);
      y.put(0);
      unit = u;
      was = u;
    },
    go(name_, t, seconds, wait, long = LONG, on = false, race = false, ride = false) {
      const name = roomOf(name_);
      if (!target) return api.put(name, unit);
      const [i, j] = [ORDER.indexOf(target.name), ORDER.indexOf(name)];
      // On is to the right, wherever it was on the drawing: from the last question to one that was passed over is on as well. (Only the story begins at its beginning.)
      const way = j < i && !(on && j > 0) ? -1 : 1;
      if (i === j) return false;
      const at = stops.indexOf(target);
      const next = stops[at + way];
      const there = next?.name === name; // the way there is still there, with who is on it
      if (there) target = next;
      else {
        const keep = stops.filter((s) => (s.x - target.x) * way <= 0 && Math.abs(s.x - target.x) < LONG * 1.5);
        segs = segs.filter((s) => (s.a + s.b - 2 * target.x) * way < 0 && Math.abs(s.a - target.x) < LONG * 1.5);
        stops = keep.filter((s) => s.name !== name); // (a place there is one of)
        const names = way > 0 ? [target.name, name] : [name, target.name];
        // Words on the wall at both ends: then it is further, or there would be nobody in between.
        const both = long === LONG && sideOf(names[0], unit) === 'right' && sideOf(names[1], unit) === 'left';
        const to = target.x + way * (both ? LONG + MORE : long);
        const passed = asked.filter((q) => (ORDER.indexOf(q) - i) * way > 0 && (ORDER.indexOf(q) - j) * way < 0).map(numberOf);
        seed += 1;
        segs.push({ a: Math.min(to, target.x), b: Math.max(to, target.x), names, passed: way > 0 ? passed : passed.sort((a, b) => a - b), seed, last: (way > 0 ? name : target.name) === ORDER.at(-1), race: race && { t, way, which: race }, things: {} });
        target = add(name, to);
      }
      x.send(target.x, t, seconds, wait, ride);
      return !!race && !there;
    },
    lift(u, t, seconds) {
      if (u === unit) return;
      const way = ((u - unit + 6) % 4) - 2 || 1;
      was = unit;
      unit = u;
      // The floors count from the one you are going to.
      const from = -Math.sign(way) * FLOOR;
      rose += y.where(t) - from;
      y.put(from);
      y.send(0, t, seconds);
    },
    /** Is it to the left of where we are going now? */
    before: (name) => !!target && ORDER.indexOf(roomOf(name)) < ORDER.indexOf(target.name),
    /** Where the one we follow is in it, at any second; and from where to where they are going. */
    where: (t) => x.where(t),
    rise: (t) => y.where(t) + rose,
    trip: () => ({ from: x.from, to: x.to }),
    away(name) {
      const s = stops.find((p) => p.name === roomOf(name));
      return s ? s.x - at.x : null;
    },
    /** All there are now, from left to right, and how far off each is: [{ name, x }] (giants.js). */
    places: () => stops.map((s) => ({ name: s.name, x: s.x - at.x })),
    draw(t) {
      at.x = x.where(t);
      const high = y.where(t); // how far the floor you go to is still off
      const base = { at: at.x, stops, segs, t };
      here.position.y = -high;
      here.draw({ ...base, floor: unit });
      other.visible = Math.abs(high) > 0.01;
      if (other.visible) {
        other.position.y = -high + Math.sign(high) * FLOOR;
        other.draw({ ...base, floor: was });
      }
      // It leads from place to place: once there, the ring is enough.
      const off = Math.min(...stops.map((s) => Math.abs(s.x - at.x)));
      line.material.opacity = clamp(off / 5);
      line.visible = off > 0.02;
      rings.forEach((r, i) => {
        r.visible = !!stops[i] && Math.abs(stops[i].x - at.x) < 16;
        if (r.visible) r.position.set(stops[i].x - at.x, LINE.y, LINE.z - LINE.r);
      });
    },
  };
  const at = { x: 0 };
  return api;
}
