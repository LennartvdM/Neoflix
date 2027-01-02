/**
 * rewind.js — the whole story, run back to its beginning.
 *
 * The owner, 2027-01-02: "The rewind must be a 3D animation. It's just that rewinding the entire story at break neck speed is something that's jarring … an animation
 * that looks like it rewinds the entire story, but it's its own self contained animation that also skips loading all that comes with the story."
 *
 * So no scene of the story is in here, and none is loaded for it. It is the same corridor, with every place as a very simple room (`ROOMS`): a few people, one thing, and
 * the one thing that happened there, which is undone as he comes by. One steps back from it, so three rooms are in the picture and nothing flashes past; he runs backwards
 * in the middle of it, where the eye can stay. What he got on the way he loses again: the recording goes back into the camera, the camera back to who offered it. The
 * clocks on the walls go the wrong way. And at the table everybody goes, until there is only the ring on the floor: there the film begins (stage.js, `anew`).
 *
 *   const r = makeRewind()           nothing is made yet
 *   r.steps()                        what there is to make, in turns; `r.made()`
 *   r.lasts(from)                    in seconds, from place `from` (0: the first)
 *   r.draw(from, t)                  → { cam, out }: where the camera is, and how far one has stepped back (0..1); `back`: how near one is to the beginning
 *
 * People are two meshes each and the rooms share them (`folk`), what stands still in a room is one mesh (`bake`), walls and pillars are one draw each. A room out of the
 * window isn't there.
 */
import * as THREE from 'three';
import { HAIR, HEAD, INK, ROLE, ball, clamp, clay, ease, glow, infant, mesh, mix, person, pill, seg, slab, stands } from './kit.js';
import { bake, figure, together } from './scenes/changed-bits.js';
import { FIRST, LINE } from './ring.js';
import { hazed } from './haze.js';
import { crowded } from './outline.js';
import { headset } from './thinker.js';

const WALL = { z: -6.6, d: 0.5, h: 7.4, top: 7.9 }; // (as in building.js)
const [WIDE, FIRST_WIDE] = [4.3, 5.5]; // half of what is open at a place; the first is as it is in the film
const GAP = 3; // and the wall between two
const SEEN = 15; // further off than that a room is not in the picture
const LANE = 2.05; // where he runs, before the rooms
const LASTS = { least: 3.1, each: 0.44, clears: 0.95 }; // in seconds: for a place, for every further one, and for the table to be left alone
const HOME = { x: 0, y: 2.9, z: 12.4, tx: 0, ty: 1.5, tz: 0, fov: 26 };

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const put = (o, x = 0, y = 0, z = 0, turn = 0) => {
  o.position.set(x, y, z);
  o.rotation.y = turn;
  return o;
};
const size = (o, k) => {
  o.visible = k > 0.004;
  o.scale.setScalar(Math.max(k, 0.001));
  return o;
};
/** A thing that goes in a little arc from `a` to `b`. */
const arcs = (o, a, b, k, high = 0.8) => o.position.set(mix(a[0], b[0], k), mix(a[1], b[1], k) + high * Math.sin(Math.PI * k), mix(a[2], b[2], k));

// ── what the rooms share ──
const WHITE = '#f4f7fc';
const stuff = { white: clay(WHITE), sky: clay(INK.sky), slate: clay(INK.slate), iris: clay(INK.iris), mint: clay(INK.mint), teal: clay(INK.teal), nurse: clay(ROLE.nurse), mist: clay(INK.mist), deep: clay('#6f83d8') };
const round = (r, h, material, r2 = r) => mesh(new THREE.CylinderGeometry(r, r2, h, 36), material);
const box = (w, h, d, material, r = 0.06) => slab(w, h, d, material, { r });

const kinds = new Map();
/** Somebody, out of two meshes that all of their kind have. `.sees(x)`: they look after what is at `x` in the room. */
function folk(tone, x, z, turn = 0, { y = 0, s = 1, hair = null } = {}) {
  const key = `${tone} ${hair}`;
  if (!kinds.has(key)) {
    const one = hair ? person({ tone, hair }) : null;
    if (!one) kinds.set(key, figure({ tone }));
    else {
      const { head } = one.parts;
      const at = head.position.clone();
      head.removeFromParent();
      head.position.set(0, 0, 0);
      const g = new THREE.Group();
      g.add(bake(one), bake(head));
      g.children[1].position.copy(at);
      kinds.set(key, g);
    }
  }
  const [body, head] = kinds.get(key).children.filter((o) => o.isMesh && o.name !== 'patch').map((o) => crowded(new THREE.Mesh(o.geometry, o.material)));
  [body, head].forEach((o) => (o.castShadow = o.receiveShadow = true));
  const g = new THREE.Group();
  g.add(body, head);
  stands(g);
  put(g, x, y, z, turn);
  g.scale.setScalar(s);
  head.rotation.order = 'YXZ';
  g.sees = (to, down = 0) => {
    const a = Math.atan2(to - x, LANE - z) - turn;
    const side = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.1, 1.1) * clamp(1.6 - Math.abs(to - x) / 5);
    head.position.set(Math.sin(side) * 0.05, HEAD.y - down * 0.04, Math.cos(side) * 0.03 + down * 0.09);
    head.rotation.set(down * 0.5, side, 0);
  };
  g.sees(x);
  return g;
}

let shot = null;
/** What is on the recording, as one remembers it: a table, a child, two hands. In the colours of film. */
function picture() {
  if (shot) return shot;
  const c = document.createElement('canvas');
  [c.width, c.height] = [384, 250];
  const g = c.getContext('2d');
  const blob = (color, draw) => { g.fillStyle = color; g.beginPath(); draw(); g.fill(); };
  blob('#b7a5bd', () => g.rect(0, 0, 384, 250));
  blob('#a08cab', () => g.rect(0, 0, 384, 84));
  [[70, 62, '#8f7ba0'], [170, 48, '#7f8fc0'], [330, 66, '#8f7ba0']].forEach(([x, y, color]) => blob(color, () => g.arc(x, y, 38, 0, 7)));
  blob('#2f7d6d', () => g.arc(252, 62, 54, 0, 7));
  blob('#b06a3c', () => g.roundRect(92, 150, 206, 70, 26));
  blob('#f3eee6', () => g.roundRect(128, 132, 134, 42, 20));
  blob('#f2c46a', () => g.ellipse(208, 136, 42, 24, 0, 0, 7));
  blob('#eda58a', () => g.arc(160, 134, 24, 0, 7));
  g.lineCap = 'round';
  [[[0, 250, 62, 176], '#3f4f9c', 54], [[62, 176, 112, 150], '#3d9c9a', 38], [[384, 250, 322, 170], '#3f4f9c', 58], [[322, 170, 262, 120], '#3d9c9a', 42]].forEach(([[x0, y0, x1, y1], color, wide]) => {
    Object.assign(g, { strokeStyle: color, lineWidth: wide });
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return (shot = new THREE.MeshBasicMaterial({ map }));
}
/** A screen `w` wide, its middle at 0; `.shows(k)`: how much of a picture there is on it. */
function screen(w, { pole = 0, film = true } = {}) {
  const g = new THREE.Group();
  const h = w * 0.65;
  g.add(box(w, h, 0.12, stuff.white, 0.09), put(mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.88), stuff.dim ??= new THREE.MeshBasicMaterial({ color: '#c3cff0' }), { cast: false, take: false }), 0, 0, 0.068));
  if (pole) g.add(put(pill(0.05, pole - 0.1, stuff.sky), 0, -pole / 2 - h / 2 + 0.05, -0.06), put(round(0.36, 0.06, stuff.sky, 0.4), 0, -pole - h / 2 + 0.03, -0.06));
  if (film) {
    const on = put(mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.88), picture(), { cast: false, take: false }), 0, 0, 0.074);
    g.add(on);
    // (It goes out as an old set does: to a line, and the line to a point.)
    g.shows = (k) => { on.visible = k > 0.01; on.scale.set(Math.max(clamp(k * 3), 0.001), Math.max(clamp(k * 1.5 - 0.48), 0.025), 1); };
  }
  return g;
}
/** A thought: a cloud, flat, with one thing in it. */
function thought(mark) {
  const g = new THREE.Group();
  const cloud = bake(together(...[[0, 0, 0.3], [-0.3, -0.04, 0.22], [0.3, -0.03, 0.23], [0.13, 0.15, 0.22], [-0.15, 0.13, 0.21], [-0.3, -0.42, 0.075], [-0.36, -0.58, 0.05]].map(([x, y, r]) => { const o = ball(r, stuff.white); o.position.set(x, y, 0); o.scale.z = 0.4; return o; })));
  g.add(cloud, mark);
  mark.position.z = 0.14;
  return g;
}
const curl = (material = stuff.deep, k = 1) => {
  const line = new THREE.CatmullRomCurve3([[-0.2, -0.06], [0, 0.1], [0.19, 0.04], [0.06, -0.07], [-0.08, 0.02]].map(([x, y]) => v3(x * k, y * k, 0)));
  return mesh(new THREE.TubeGeometry(line, 40, 0.022 * k, 8), material);
};
const mug = (material) => together(round(0.09, 0.17, material), put(mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 20), material), 0.1, 0, 0));
const desk = (w, d, h = 0.62) => together(put(box(w, 0.08, d, stuff.white, 0.04), 0, h, 0), put(round(0.07, h, stuff.sky), -w * 0.36, h / 2, 0), put(round(0.07, h, stuff.sky), w * 0.36, h / 2, 0));
const plate = (r, h, y) => together(put(round(r, 0.09, stuff.white), 0, y, 0), put(round(0.13, y, stuff.sky, 0.3), 0, y / 2, 0));

/**
 * The places of the story, in their order (../places.js, STORY). Each gives what stands there ({ still, folk, more }) and `back(k, t)`: what was done there, from done (1) to not yet (0).
 * `he` is where he goes by, in the room.
 */
const ROOMS = [
  // At the table. When he is back in his place they go, one after another, and the table last.
  () => {
    const child = bake(infant({ size: 0.95 }));
    const table = bake(together(put(box(1.5, 0.12, 0.72, stuff.white, 0.05), 0, 0.66, 0), put(round(0.14, 0.66, stuff.sky, 0.2), 0, 0.33, 0)));
    put(table, 0.12, 0, 0.3);
    const scope = screen(1.3, { pole: 0.95, film: false });
    put(scope, 2.75, 1.4, -0.6, -0.42);
    scope.add(put(mesh(new THREE.CircleGeometry(0.28, 36), stuff.iris, { cast: false, take: false }), 0, 0, 0.075));
    const all = [folk(ROLE.nurse, 1.25, 0.25, -1), folk(ROLE.guide, 0.42, -0.9, -0.3), folk(ROLE.other, -2, 0.55, 1.35)];
    put(child, 0.16, 0.73, 0.3);
    const order = [scope, all[1], all[2], all[0], child, table];
    return { still: [table, child, scope], folk: all, goes: (t) => order.forEach((o, i) => size(o, 1 - seg(t, 0.06 * i, 0.3 + 0.06 * i, ease.in))) };
  },
  // Who stood beside him, and could only guess.
  () => {
    const clouds = [[-1.7, 2.3], [1.75, 2.2]].map(([x, y], i) => put(thought(curl(i ? stuff.teal : stuff.deep)), x, y, -0.6));
    return { folk: [folk(ROLE.other, -2, -0.7, 0.9), folk(ROLE.nurse, 2.05, -0.8, -0.8), folk(ROLE.guide, 0.2, -2.2, 0.1)], more: clouds, back: (k, t) => clouds.forEach((o, i) => { size(o, ease.land(clamp(k * 1.5 - 0.3 * i)) * 1.15); o.position.y = 2.25 + 0.05 * Math.sin(t * 2 + i); }) };
  },
  // The one who offers the camera: it comes back to them (`camera`, below).
  () => {
    const holds = folk(ROLE.other, -1.3, -0.2, 1.1);
    return { folk: [holds, folk(ROLE.nurse, 2.1, -1.1, -0.6), folk(ROLE.guide, 2.95, -0.7, -0.9)], back: (k) => { holds.position.y = 0.16 * Math.sin(Math.PI * clamp(1 - k)); } };
  },
  // The round: whoever lay in bed sits up for him; and lies down again.
  () => {
    const bed = bake(together(put(box(2.1, 0.16, 0.95, stuff.white, 0.06), 0, 0.52, 0), put(box(0.12, 0.95, 0.95, stuff.sky, 0.05), -1.06, 0.62, 0), put(box(0.12, 0.6, 0.95, stuff.sky, 0.05), 1.06, 0.45, 0), ...[-0.85, 0.85].map((x) => put(round(0.05, 0.46, stuff.slate), x, 0.23, 0.3))));
    put(bed, 0.3, 0, -1.6);
    const lies = new THREE.Group();
    const who = folk('#eef2fa', 0, 0, 0, { hair: HAIR.grey, s: 0.94 });
    lies.add(who);
    put(lies, -0.42, 0.62, -1.6);
    const cover = put(bake(box(1.35, 0.24, 0.98, stuff.nurse, 0.1)), 0.6, 0.68, -1.6);
    return { still: [bed, cover, lies], folk: [folk(ROLE.nurse, 2.5, -1.2, -0.9), folk(ROLE.doctor, -2.5, -1.9, 0.9)], back: (k) => { const up = ease.io(k); who.rotation.set(0, 0.5 * up, 1.42 * (1 - up)); who.position.set(mix(1.02, 0.2, up), mix(0.28, 0, up), 0); } };
  },
  // What was on film: it goes out. (And into the camera on his head: `carries`.)
  () => {
    const big = put(screen(3.3, { pole: 0.55 }), 0, 1.7, -1.9);
    return { still: [big], folk: [folk(ROLE.guide, 2.7, -1.2, -0.7), folk(ROLE.nurse, -2.7, -1.3, 0.7)], back: (k) => big.shows(k) };
  },
  // By himself, at the desk: the chair turns back, the light goes off.
  () => {
    const table = put(bake(desk(2.3, 0.9)), -0.3, 0, -1.5);
    const pc = put(screen(1.35), -0.4, 1.28, -1.65, 0.1);
    const chair = put(bake(together(put(round(0.33, 0.1, stuff.iris), 0, 0.45, 0), put(box(0.6, 0.55, 0.1, stuff.iris, 0.14), 0, 0.85, -0.3), put(round(0.05, 0.42, stuff.slate), 0, 0.22, 0), put(round(0.32, 0.05, stuff.slate), 0, 0.04, 0))), 1.5, 0, -0.9);
    const light = put(bake(together(put(round(0.05, 1.5, stuff.sky), 0, 0.75, 0), put(round(0.14, 0.3, stuff.white, 0.3), 0, 1.6, 0))), -2.5, 0, -1.9);
    const shade = put(mesh(new THREE.CircleGeometry(0.24, 24), glow('#eaf1ff', 0.6), { cast: false, take: false }), -2.5, 1.44, -1.9);
    shade.rotation.x = Math.PI / 2;
    return { still: [table, pc, chair, light, shade], back: (k) => { pc.shows(k); chair.rotation.y = -2.4 + 6 * ease.io(k); shade.visible = k > 0.4; } };
  },
  // The notes he made come off the screen, and lie in a pile.
  () => {
    const big = put(screen(2.5, { pole: 0.75 }), -0.5, 1.62, -1.8);
    const notes = Array.from({ length: 5 }, (_, i) => box(0.4, 0.4, 0.03, [stuff.mint, stuff.iris, stuff.white][i % 3], 0.05));
    const pile = put(bake(desk(0.9, 0.7, 0.55)), 2.1, 0, -1.1);
    big.shows(1);
    return { still: [big, pile], more: notes, back: (k) => notes.forEach((o, i) => { const u = ease.io(clamp(k * 2 - 0.2 * i)); arcs(o, [2.1, 0.62 + 0.035 * i, -1.1], [0.95, 2.25 - 0.36 * i, -1.66], u, 0.9); o.rotation.set(mix(-Math.PI / 2, 0, u), 0, mix(0.3 * i, 0.06 * (i % 2 ? 1 : -1), u) + 3 * Math.sin(Math.PI * u)); }) };
  },
  // With a colleague, and coffee: that goes back into the pot.
  () => {
    const table = put(bake(plate(0.85, 0, 0.62)), 0.1, 0, -1.3);
    const cups = [stuff.iris, stuff.nurse].map((m, i) => put(bake(mug(m)), 0, 0, 0, i));
    const pot = put(bake(together(round(0.2, 0.44, stuff.sky, 0.24), put(ball(0.07, stuff.slate), 0, 0.27, 0))), 0.1, 0.9, -1.5);
    const pc = put(screen(1.5, { pole: 0.9 }), -2.3, 1.45, -2.1, 0.35);
    pc.shows(1);
    return { still: [table, pot, pc], more: cups, folk: [folk(ROLE.nurse, 1.55, -1.1, -1.1), folk(ROLE.guide, -1.2, -1.5, 1.2)], back: (k) => cups.forEach((o, i) => { arcs(o, [0.1, 0.95, -1.5], i ? [1.02, 0.95, -0.72] : [-0.68, 0.95, -0.85], ease.io(clamp(k * 1.5 - 0.3 * i)), 0.5); size(o, clamp(k * 5 - i)); }) };
  },
  // The board with the plan: card after card comes off it.
  () => {
    const board = bake(together(box(3.5, 2.1, 0.1, stuff.white, 0.08), ...[-1.35, -0.45, 0.45, 1.35].map((x) => put(box(0.6, 0.07, 0.03, stuff.sky, 0.03), x, 0.88, 0.07)), ...[-1.6, 1.6].map((x) => put(pill(0.045, 1.3, stuff.sky), x, -1.55, -0.05))));
    put(board, 0, 1.95, -1.9);
    const cards = Array.from({ length: 9 }, (_, i) => box(0.66, 0.34, 0.05, [stuff.iris, stuff.nurse, stuff.sky, stuff.deep][(i * 3) % 4], 0.07));
    const at = cards.map((_, i) => [-1.35 + 0.9 * ((i * 3) % 4), 2.5 - 0.5 * Math.floor(i / 3) - 0.1, -1.8]);
    return { still: [board], more: cards, folk: [folk(ROLE.guide, -2.5, -1.1, 0.8)], back: (k) => cards.forEach((o, i) => { const u = ease.io(clamp(k * 2.2 - 0.13 * i)); arcs(o, [-1.5 + 0.35 * i, 0.05, -0.7], at[i], u, 0.3); o.rotation.x = mix(-Math.PI / 2, 0, u); o.rotation.z = 2.5 * Math.sin(Math.PI * u); }) };
  },
  // Round the table: what they made of it goes back into their heads.
  () => {
    const table = put(bake(plate(1.35, 0, 0.5)), 0, 0, -0.9);
    const big = put(screen(1.9, { pole: 1.05 }), 0, 2.15, -2.9);
    big.shows(1);
    const seats = [[-1.9, -0.9, 1.3, ROLE.guide], [-1.15, -2.1, 0.6, ROLE.other], [1.15, -2.1, -0.6, ROLE.nurse], [1.9, -0.9, -1.3, ROLE.doctor]];
    const clouds = seats.map(([x, z], i) => put(thought(curl([stuff.deep, stuff.teal][i % 2])), x * 1.08, 2.05 + (i % 3 ? 0.35 : 0), z));
    return { still: [table, big], folk: seats.map(([x, z, turn, tone]) => folk(tone, x, z, turn)), more: clouds, back: (k, t) => clouds.forEach((o, i) => { const u = ease.io(clamp(k * 2 - 0.25 * i)); size(o, 0.9 * u); o.position.y = mix(1.1, 2.05 + (i % 3 ? 0.35 : 0), u) + 0.03 * Math.sin(t * 2 + i); }) };
  },
  // The parcel, and the world it went round: both the other way.
  () => {
    const world = new THREE.Group();
    world.add(bake(together(ball(0.72, stuff.iris), ...[[0.5, 0.35, 0.34], [-0.45, 0.1, 0.5], [0.1, -0.45, 0.48], [-0.1, 0.5, -0.45], [0.5, -0.2, -0.42], [-0.55, -0.25, -0.3]].map(([x, y, z], i) => { const o = ball(0.24 + 0.04 * (i % 3), stuff.white); o.position.set(x * 0.86, y * 0.86, z * 0.86); return o; }))));
    put(world, 0.1, 3.05, -2);
    const table = put(bake(plate(1, 0, 0.55)), 0, 0, -1);
    const parcel = new THREE.Group();
    const inside = put(screen(1.1), 0, 0, 0.1);
    inside.shows(1);
    const [wrap, band, bow] = [box(1.25, 0.84, 0.3, stuff.white, 0.05), box(0.13, 0.88, 0.34, stuff.teal, 0.02), together(...[-1, 1].map((s) => { const o = mesh(new THREE.TorusGeometry(0.12, 0.035, 10, 24), stuff.teal); o.position.set(0.12 * s, 0.5, 0); o.rotation.z = 0.5 * s; return o; }))];
    parcel.add(inside, wrap, band, bow);
    put(parcel, 0, 1.03, -0.9);
    return { still: [table, parcel, world], folk: [folk(ROLE.guide, -1.75, -0.8, 1.2), folk(ROLE.nurse, 1.75, -0.9, -1.2)], back: (k, t) => { world.rotation.y = -t * 2.2; [wrap, band].forEach((o, i) => { const u = clamp(k * 2 - 0.5 * i); o.visible = u > 0.01; o.scale.set(1, Math.max(u, 0.001), 1); }); size(bow, clamp(k * 3 - 2)); } };
  },
  // The other rooms of the hospital: one goes back behind the next.
  () => {
    const cells = [['#8fa0e6', ROLE.doctor], ['#9ad2d6', ROLE.nurse], ['#a7b4e2', ROLE.guide]].map(([color, tone], i) => {
      const g = new THREE.Group();
      const w = 1.75;
      const deep = clay(color);
      g.add(bake(together(put(box(w, 1.75, 0.08, deep, 0.06), 0, 0.95, -0.55), ...[-1, 1].map((s) => put(box(0.12, 1.85, 1.1, stuff.white, 0.05), (s * w) / 2, 0.95, 0)), put(box(w + 0.12, 0.12, 1.1, stuff.white, 0.05), 0, 1.87, 0), put(box(w + 0.12, 0.12, 1.1, stuff.white, 0.05), 0, 0.03, 0))), folk(tone, -0.32, 0, 0.5, { y: 0.09, s: 0.82 }), folk(i === 1 ? ROLE.family : ROLE.other, 0.38, -0.1, -0.5, { y: 0.09, s: 0.74, hair: i === 1 ? HAIR.dark : null }));
      return g;
    });
    return { still: cells, back: (k) => cells.forEach((o, i) => o.position.set(mix(0, (i - 1) * 2.25, ease.io(clamp(k * 1.5 - 0.15 * i))), i === 1 ? 0 : mix(0, 0.02, k), -1.5 - 0.02 * i - (i === 1 ? 0 : mix(1.3, 0, ease.io(k))))) };
  },
  // The class: the line on the whiteboard goes back into the pen.
  () => {
    const board = put(bake(together(box(3.7, 2.1, 0.1, stuff.white, 0.08), put(box(3.5, 0.06, 0.16, stuff.sky, 0.03), 0, -1.04, 0.06), ...[-1.7, 1.7].map((x) => put(pill(0.045, 1.3, stuff.sky), x, -1.55, -0.05)))), 0, 2.05, -2.4);
    const way = new THREE.CatmullRomCurve3([[-1.5, -0.5], [-1.05, 0.5], [-0.55, -0.3], [0, 0.55], [0.45, -0.2], [0.95, 0.4], [1.5, 0.05]].map(([x, y]) => v3(x, 2.05 + y, -2.32)));
    const line = mesh(new THREE.TubeGeometry(way, 160, 0.034, 8), stuff.deep, { cast: false });
    const all = line.geometry.index.count;
    const pen = put(bake(together(pill(0.04, 0.26, stuff.iris))), 0, 0, 0);
    pen.rotation.set(0.6, 0, -0.5);
    return { still: [board, line, pen], folk: [folk(ROLE.nurse, -1.5, -0.4, Math.PI - 0.3), folk(ROLE.other, 0, -0.2, Math.PI), folk(ROLE.guide, 1.5, -0.4, Math.PI + 0.3)], back: (k) => { const u = ease.sine(clamp(k)); line.geometry.setDrawRange(0, Math.floor((all * u) / 48) * 48); way.getPoint(u, pen.position); pen.position.add(v3(0.07, 0.14, 0.1)); } };
  },
  // And where it goes on already: a hall, somebody by themselves, two and a tablet.
  () => {
    const steps = put(bake(together(...[0, 1].map((i) => put(box(2.6, 0.3 * (i + 1), 0.7, stuff.white, 0.05), 0, 0.15 * (i + 1), -0.7 * i)))), 1.5, 0, 0.1);
    const big = put(screen(1.7, { pole: 1.4 }), 1.5, 2.75, -2.6);
    const tablet = put(screen(0.75), -2.6, 0.95, 0.25, 0.1);
    tablet.rotation.x = -0.4;
    const rows = [0, 1].flatMap((n) => [-0.85, 0, 0.85].map((x, i) => folk([ROLE.guide, ROLE.doctor, ROLE.nurse][(i + n) % 3], 1.5 + x + 0.2 * n, 0.1 - 0.7 * n, Math.PI, { y: 0.3 * (n + 1), s: 0.82 })));
    return { still: [steps, big, tablet], folk: [...rows, folk(ROLE.family, -3.15, -0.15, 0.5, { s: 0.9, hair: HAIR.dark }), folk(ROLE.doctor, -2.05, -0.2, -0.5, { s: 0.9 })], back: (k) => { big.shows(k); tablet.shows(clamp(k * 1.4)); } };
  },
];
export const PLACES = ROOMS.length;

/** Where each of them is: the first at 0, and on to the right. */
const AT = ROOMS.map((_, i) => (i ? FIRST_WIDE + GAP + WIDE + (i - 1) * (2 * WIDE + GAP) : 0));
const [HOLDER, ON_FILM] = [2, 4]; // where the camera was offered, and where the recording was first seen

export function makeRewind() {
  const group = new THREE.Group();
  const rooms = [];
  let hall = null;
  let him = null;
  let camera = null;
  let carried = null;
  let clocks = null;

  /** The corridor: as many walls as there are places, and every part of them one draw. */
  const makesHall = () => {
    hall = new THREE.Group();
    const walls = AT.map((x, i) => [x + (i ? WIDE : FIRST_WIDE), GAP]);
    walls.unshift([-FIRST_WIDE - 14, 14]);
    const many = (geometry, material, rows) => {
      const o = new THREE.InstancedMesh(geometry, hazed(material), rows.length);
      const m = new THREE.Matrix4();
      rows.forEach(([x, y, z, sx, sy, sz], i) => o.setMatrixAt(i, m.makeScale(sx, sy, sz).setPosition(x, y, z)));
      o.frustumCulled = false;
      hall.add(o);
      return o;
    };
    const unit = new THREE.BoxGeometry(1, 1, 1);
    const front = WALL.z + WALL.d / 2;
    const mid = walls.map(([x, l]) => [x + l / 2, l]);
    many(unit, clay('#c6d2e6'), mid.map(([x, l]) => [x, WALL.h / 2, WALL.z, l, WALL.h, WALL.d]));
    many(unit, clay('#cfd8f8'), mid.map(([x, l]) => [x, 0.41, front + 0.02, l, 0.82, 0.06]));
    many(unit, clay(WHITE), mid.map(([x, l]) => [x, (WALL.h + WALL.top) / 2, WALL.z, l - 0.3, WALL.top - WALL.h, WALL.d + 0.2]));
    many(new THREE.CylinderGeometry(0.375, 0.375, 1, 20), clay(WHITE), walls.flatMap(([x, l]) => [x, x + l]).slice(1).map((x) => [x, WALL.top / 2, WALL.z, 1, WALL.top, 1]));
    const doors = mid.slice(1);
    const same = (o) => o.geometry;
    many(same(slab(1.6, 2.75, 0.2, stuff.white, { r: 0.22 })), clay(WHITE), doors.map(([x]) => [x, 1.37, front + 0.04, 1, 1, 1]));
    many(same(slab(1.28, 2.5, 0.12, stuff.white, { r: 0.13 })), clay('#dbe2fb'), doors.map(([x]) => [x, 1.28, front + 0.12, 1, 1, 1]));
    // The clocks. One pair of hands for all of them: it is the same time everywhere.
    const face = new THREE.CylinderGeometry(0.56, 0.56, 0.1, 40).rotateX(Math.PI / 2);
    many(face, clay(INK.iris), doors.map(([x]) => [x, 4.1, front + 0.08, 1.16, 1.16, 1]));
    many(face, clay('#ffffff'), doors.map(([x]) => [x, 4.1, front + 0.12, 1, 1, 1]));
    const ink = clay(INK.slate);
    const hand = (l, w) => many(new THREE.BoxGeometry(w, l, 0.04).translate(0, l / 2 - 0.05, 0), ink, doors.map(([x]) => [x, 4.1, front + 0.2, 1, 1, 1]));
    const hands = [hand(0.46, 0.07), hand(0.3, 0.09)];
    const [m, q, one, z] = [new THREE.Matrix4(), new THREE.Quaternion(), v3(1, 1, 1), v3(0, 0, 1)];
    clocks = (turns) => hands.forEach((o, n) => {
      q.setFromAxisAngle(z, turns * Math.PI * 2 * (n ? 1 / 12 : 1) + 0.9 * n);
      doors.forEach(([x], i) => o.setMatrixAt(i, m.compose(v3(x, 4.1, front + 0.19 + 0.02 * n), q, one)));
      o.instanceMatrix.needsUpdate = true;
    });
    // And the line on the floor, with its rings.
    const paint = new THREE.MeshBasicMaterial({ color: '#ffffff', depthWrite: false });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(AT.at(-1) + 24, 0.11).rotateX(-Math.PI / 2), paint);
    line.position.set(AT.at(-1) / 2, 0.012, LINE.z);
    const rings = new THREE.InstancedMesh(new THREE.RingGeometry(LINE.r - LINE.half, LINE.r + LINE.half, 96).rotateX(-Math.PI / 2), paint, AT.length);
    AT.forEach((x, i) => rings.setMatrixAt(i, m.makeTranslation(x, LINE.y, LINE.z - LINE.r)));
    rings.frustumCulled = false;
    [line, rings].forEach((o) => { o.renderOrder = -60; hall.add(o); });
    hall.line = line;
    group.add(hall);
  };
  const makesHim = () => {
    him = person({ tone: ROLE.doctor });
    camera = headset();
    carried = screen(1.75);
    carried.shows(1);
    group.add(him, camera, carried);
  };
  const makesRoom = (i) => {
    const { still = [], folk: who = [], more = [], back = () => {}, goes = null } = ROOMS[i]();
    const g = new THREE.Group();
    g.add(...still, ...who, ...more);
    g.position.x = AT[i];
    g.visible = false;
    rooms[i] = { g, who, back, goes };
    group.add(g);
  };
  const all = [makesHall, makesHim, ...ROOMS.map((_, i) => () => makesRoom(i))];
  let made = 0;
  const makes = (n = all.length) => { while (made < Math.min(n, all.length)) { all[made](); made += 1; } };

  const clears = (from) => api.lasts(from) - LASTS.clears; // he is in his place then
  const spot = v3(0, 0, 0);
  const api = {
    group,
    made: () => made === all.length,
    steps: () => all.map((_, i) => () => makes(i + 1)),
    makes: () => makes(),
    lasts: (from) => LASTS.least + LASTS.each * (from - 1),
    draw(from, t) {
      makes();
      const arrives = clears(from);
      // Slowly off, at one pace, and slowly in.
      const a = 0.3;
      const k = clamp((t - 0.15) / (arrives - 0.15));
      const on = k < a ? (k * k) / (2 * a) / (1 - a) : k > 1 - a ? 1 - ((1 - k) * (1 - k)) / (2 * a) / (1 - a) : (k - a / 2) / (1 - a);
      const x = AT[from] * (1 - on);
      const pace = k > 0 && k < 1 ? Math.min(k / a, (1 - k) / a, 1) : 0; // how hard he runs
      group.position.x = -x;
      clocks(x / 7.5); // (so it stands still when he does)

      rooms.forEach(({ g, who, back, goes }, i) => {
        const off = AT[i] - x;
        g.visible = Math.abs(off) < SEEN && i <= from + 1;
        if (!g.visible) return;
        // As he comes by, from just before to just past.
        back(i > from ? 0 : clamp(0.5 - (off - 0.6) / 5.4), t);
        who.forEach((o) => o.sees(-off));
        goes?.(Math.max(0, t - arrives));
      });
      hall.line.visible = x > 0.05;

      // Him: on his way back, quite literally.
      const last = ease.io(clamp(1 - x / 5)); // to his place at the table
      const step = t * 11.5;
      const gone = seg(t, arrives + 0.12, arrives + 0.5, ease.in);
      const peeks = pace * clamp(Math.sin(t * 1.25 - 0.6) * 4 - 2.4); // over his shoulder: where are we going?
      him.position.set(x - 0.62 * last, 0.1 * pace * Math.abs(Math.sin(step)), mix(LANE, 0.72, last));
      him.rotation.y = mix(1.12, 0.95, last);
      him.rotation.z = 0.06 * pace * Math.sin(step);
      him.look(mix(0.1, 0, last) - 1.25 * peeks, 0.25 * last).lean(0.75 * pace);
      const holds = 1 - seg(-x, -AT[ON_FILM] - 2.4, -AT[ON_FILM] + 1.2, ease.io); // the recording over his head, until it is in the camera
      const swing = 0.3 * pace * Math.sin(step);
      him.hands([mix(-0.42, -0.5, holds), mix(0.55, 1.32, holds), mix(0.14 + swing, 0.05, holds)], [mix(0.42, 0.5, holds), mix(0.55, 1.32, holds), mix(0.14 - swing, 0.05, holds)]);
      him.scale.setScalar(Math.max(1 - gone, 0.001));
      him.visible = gone < 0.996;
      him.updateMatrixWorld(true);
      // The recording.
      size(carried, holds * (from >= ON_FILM ? 1 : 0));
      him.parts.head.getWorldPosition(spot);
      carried.position.set(spot.x + x, spot.y + mix(0.3, 1.18, holds), spot.z + mix(0.3, 0.02, holds));
      carried.rotation.set(-0.08, 0.1 * holds, him.rotation.z * 1.6);
      // The camera: on his forehead, until whoever gave it has it again.
      const has = from > HOLDER ? 1 : 0;
      const given = seg(-x, -AT[HOLDER] - 1.6, -AT[HOLDER] + 2.2, ease.io);
      camera.visible = has > 0;
      if (has) {
        if (given <= 0) {
          him.parts.head.add(camera);
          camera.position.set(0, 0, 0);
          camera.rotation.set(0, 0, 0);
        } else {
          group.add(camera);
          const to = [AT[HOLDER] - 0.92, 0.35, 0.05];
          arcs(camera, [spot.x + x + 0.1, spot.y, spot.z + 0.05], to, given, 0.9);
          camera.rotation.set(0, mix(him.rotation.y, 0.4, given) - 6.28 * given, 0);
        }
        camera.lit(given > 0 ? 1 - given : 1);
      }

      const out = Math.min(ease.sine(clamp(t / 1.15)), 1 - ease.io(clamp((t - arrives + 1.5) / 1.75)));
      const end = ease.io(clamp((t - arrives + 1.5) / 1.75));
      const cam = {};
      for (const f in HOME) cam[f] = mix(HOME[f], FIRST[f] ?? HOME[f], end);
      // (Whoever holds it is a little late.)
      const late = 0.55 * pace * (1 - end);
      cam.x += late;
      cam.tx += late;
      return { cam, out, end };
    },
    dispose() {
      group.traverse((o) => { o.geometry?.dispose(); [o.material].flat().forEach((m) => m?.dispose()); if (o.isInstancedMesh) o.dispose(); });
    },
  };
  return api;
}
