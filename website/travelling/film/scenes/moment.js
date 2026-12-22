/**
 * In your head: "The best of what you know happens in your head. Nobody
 * else can see it."
 *
 * The first thing anyone sees. Someone at work, bent over a child; the
 * hand draws a thread, and it is gone as it goes. Above them, in a
 * thought, is all of it: what they see, where the hand goes, and there
 * the thread stays.
 *
 * They are not alone (the owner, 2026-12-22: "a team of assistants and
 * probably an intern, they're not all looking on his hands but are behind
 * him or around him which emphasises that they rarely get a glimpse of what
 * he himself is doing").
 *
 * THE PIECE, once, in seconds after arriving:
 * 1 to 7. The pale one, behind that back, wants to see it. On their toes over
 * the shoulder: the shoulder goes up too. Down, under the elbow: so does the
 * elbow. Then they jump, and jump higher; their head comes up right beside
 * all of it, in the thought, and they don't see that either. They look at us.
 * 7 to 9.4. What they do all see is the endoscope's picture ("visible to the
 * staff but without context of his hands and his own notes it doesn't yet
 * become valuable"): round, and with nothing beside it. Three heads to the one
 * side, three heads to the other.
 * 9.5 to 17. A hand comes out over the table, and wants something. Nobody
 * looked up, nobody said what. The ring? No. The other thing, then. And when
 * it is done with, the hand comes back with it, and trusts that there will be
 * a tray. There is, just.
 * After that they work, and the others look now here, now there.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clay, ease, glow, grow, hoop, mesh, mix, person, pill, seg, slab, span, thread, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps } from '../handheld.js';
import { thinker } from '../thinker.js';
import { work } from '../work.js';
import { EASY, from, since, springs, stands, toward } from './troupe.js';

/** The endoscope's own screen: a tunnel, seen from the end of a tube. */
const SCOPE = { x: 2.75, y: 1.5, z: -0.7, turn: -0.45 };
function scope() {
  const g = new THREE.Group();
  const white = clay('#f3f6fc');
  const body = slab(1.24, 0.98, 0.12, white, { r: 0.13 });
  const glass = slab(1.08, 0.82, 0.04, clay('#aebcf0'), { r: 0.09, bevel: 0.01 });
  glass.position.z = 0.055;
  const rings = [0.36, 0.29, 0.22, 0.15, 0.09].map((r, i) => {
    const o = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#eaf1ff').lerp(new THREE.Color(INK.iris), i * 0.23) }));
    o.position.z = 0.081 + i * 0.002;
    g.add(o);
    return o;
  });
  const pole = pill(0.04, SCOPE.y - 0.5, clay(INK.sky));
  pole.position.set(0, -SCOPE.y / 2, -0.08);
  const foot = mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 44), clay(INK.sky));
  foot.position.set(0, -SCOPE.y + 0.03, -0.08);
  const rec = ball(0.028, glow(INK.mint, 0.9));
  rec.position.set(0.46, 0.33, 0.085);
  g.add(body, glass, pole, foot, rec);
  g.position.set(SCOPE.x, SCOPE.y, SCOPE.z);
  g.rotation.y = SCOPE.turn;
  /** It goes where the hand goes; but who would know. */
  g.sees = (clock) => {
    const u = (clock / 6.5) * Math.PI * 2;
    rings.forEach((o, i) => {
      const k = i / 4;
      o.position.x = 0.13 * k * Math.sin(u);
      o.position.y = 0.09 * k * Math.sin(u * 2 + 0.7);
      o.scale.setScalar(1 + 0.05 * Math.sin(clock * 1.9 - i));
    });
  };
  return g;
}

const JOURNEY = 2.4;
const DONE = 17.4;
const LOOP = 12;
const { out: quick, in: falls, land } = ease;
/** Who stands there. One looks across the table, one has what is needed, one is behind that back. */
const [ACROSS, HOLDS, BEHIND] = [
  { x: 1.22, z: 0.3, turn: -1.0, tone: ROLE.nurse, lean: 0.3 },
  { x: 0.42, z: -0.85, turn: -0.35, tone: ROLE.guide, lean: 0.12 },
  { x: -1.85, z: 0.55, turn: 1.4, tone: ROLE.other, lean: 0.1 },
];
const TEAM = [ACROSS, HOLDS, BEHIND];
/** Where the hand comes and asks: over the table, between two heads. And where it works with what it gets. */
const ASKS = v3(-0.07, 1.36, -0.1);
const WORKS = v3(0.14, 1.27, 0.86);
const UP = 1.0; // the tray, when it is needed
const LONG = 0.165; // from the middle of the instrument to where a hand has it

/** What comes on top of how they stand at the table: they are in the way, and never know it. */
const back = poses([
  [2.0, { tall: 1, roll: 0, lean: 0 }], [2.45, { tall: 1.1, lean: -0.15 }, quick], [2.95, { tall: 1.09, lean: -0.12 }],
  [3.4, { tall: 0.88, lean: 0.35 }], [3.95, { tall: 0.89, lean: 0.3 }], [4.4, { tall: 1, lean: 0 }],
  [9.4, { roll: 0 }], [9.95, { roll: -0.07, lean: 0.12 }], [12.3, { roll: -0.07, lean: 0.12 }], [12.9, { roll: 0, lean: 0.05 }],
  [14.8, { roll: 0 }], [15.2, { roll: -0.07, lean: 0.12 }], [16.1, { roll: -0.07, lean: 0.12 }], [16.7, { roll: 0, lean: 0 }],
]);
const NEAR = { x: -1.56, z: 0.42, turn: 1.5 };
const pale = poses([
  [0.9, { x: BEHIND.x, z: BEHIND.z, turn: BEHIND.turn, y: 0, tall: 1, lean: 0.1, roll: 0, down: 0.05, look: 0 }],
  // Nearer. Over the shoulder?
  [1.15, { tall: 0.93, lean: 0.25 }], [1.35, { y: 0.06, tall: 1.05 }, quick], [1.6, { ...NEAR, y: 0, tall: 0.9 }], [1.85, { tall: 0.86, lean: 0.2 }],
  [2.15, { tall: 1.16, y: 0.09, lean: 0.12, down: 0.4 }, quick], [2.55, { tall: 1.2, y: 0.12, look: 0.22 }], [2.9, { tall: 1.19, y: 0.12, look: -0.2 }],
  // Under the elbow?
  [3.2, { x: -1.76, tall: 0.74, y: 0, lean: 0.75, down: -0.1, look: -0.35 }], [3.75, { x: -1.76, tall: 0.72, lean: 0.85, look: -0.2 }],
  // Then up.
  [3.98, { tall: 0.74, lean: 0.25, down: -0.2, look: 0 }], [4.2, { x: NEAR.x, tall: 1.2, y: 0.42, lean: 0.1, down: 0.5 }, quick], [4.27, { y: 0.42, tall: 1.17 }], [4.48, { y: 0, tall: 1.08 }, falls],
  [4.56, { x: -1.63, tall: 0.76, lean: 0.25, down: 0.1 }, quick], [4.72, { x: -1.63, tall: 0.7, lean: 0.3 }],
  [4.98, { x: -1.49, tall: 1.25, y: 0.66, lean: 0.1, down: 0.55 }, quick], [5.1, { x: -1.49, y: 0.66, tall: 1.2 }], [5.36, { y: 0, tall: 1.1 }, falls],
  [5.44, { x: -1.64, tall: 0.7, down: 0.1 }, quick], [5.68, { x: NEAR.x, tall: 1.06, lean: 0 }], [5.86, { tall: 0.98 }], [6.0, { tall: 1, turn: NEAR.turn }],
  // Well.
  [6.35, { turn: 0.62, look: -0.45, down: 0, roll: 0 }], [6.5, { tall: 1 }], [6.68, { tall: 1.05, roll: 0.06 }, quick], [6.95, { tall: 1.05, roll: 0.06 }], [7.15, { tall: 1, roll: 0, turn: 0.62, look: -0.45, ...{ x: NEAR.x, z: NEAR.z } }],
  [7.6, { turn: BEHIND.turn, look: 0.25, lean: 0.12 }], [9.4, { x: NEAR.x, z: NEAR.z, look: 0.25 }], [10.3, { x: BEHIND.x, z: BEHIND.z, look: 0, down: 0.05, lean: 0.1 }],
]);
const holder = poses([
  [10.3, { tall: 1, lean: 0.12, y: 0 }],
  // Oh! What does it want?
  [10.48, { tall: 1.12, lean: -0.3 }, quick], [10.7, { tall: 0.98, lean: 0.25 }], [10.9, { lean: 0.2 }], [11.12, { lean: 0.75, tall: 1.04 }, quick],
  // No.
  [11.65, { lean: 0.75, tall: 1.04 }], [11.8, { lean: -0.1, tall: 1.09 }, quick], [12.0, { lean: 0.3, tall: 0.95 }], [12.12, { lean: 0.3 }], [12.4, { lean: 0.8, tall: 1.05 }, quick], [12.55, { lean: 0.75 }],
  [12.85, { lean: -0.25, tall: 1.08 }], [13.3, { lean: 0.05, tall: 0.96 }], [13.6, { lean: 0.12, tall: 1 }],
  // There it is again!
  [15.45, { lean: 0.12, tall: 1 }], [15.58, { tall: 1.14, lean: -0.35 }, quick], [15.86, { lean: 1.15, tall: 0.97 }, land], [16.05, { lean: 1.1, tall: 0.97 }], [16.14, { tall: 0.88, lean: 1.15 }, quick], [16.4, { tall: 1.02, lean: 0.9 }],
  [16.85, { tall: 1.05, lean: -0.1 }], [17.2, { tall: 1, lean: 0.12 }],
]);

export default function moment({ scene }) {
  const group = new THREE.Group();
  const place = new THREE.Group(); // what stays in this room
  const who = thinker(scene);
  const table = work();
  const screen = scope();
  // From its tower to the hand.
  const cable = thread({ r: 0.022, from: '#9fb0dc', to: '#9fb0dc', steps: 60 });
  cable.children[1].visible = false;
  const team = TEAM.map(({ tone }) => person({ tone }).mask());
  // What the one behind the table keeps ready: two things.
  const tray = new THREE.Group();
  const plate = slab(0.7, 0.36, 0.04, clay('#ffffff'), { r: 0.08, bevel: 0.012 });
  plate.rotation.x = -Math.PI / 2;
  tray.add(plate);
  const ring = hoop(0.1, 0.028, clay(INK.teal));
  const tool = new THREE.Group();
  const grip = pill(0.034, 0.14, clay(INK.indigo));
  grip.position.y = 0.075;
  tool.add(pill(0.021, 0.33, clay(INK.sky)), grip);
  place.add(table.group, screen, tray, ring, tool, ...team);
  group.add(place, cable);
  const lens = who.lens('moment');
  const line = [v3(), v3(), v3(), v3()];
  const [tip, rests, off, plateAt, has, gives, spot] = Array.from({ length: 7 }, () => v3());

  return {
    group,
    lens,
    journey: JOURNEY,
    still: JOURNEY + 2.6,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: -0.5 + 0.5 * Math.sin(clock * 0.25), y: 2.05, z: 9.6, tx: 0.1, ty: 1.72, tz: 0 });
      const here = seg(e, 0, 1) * (1 - out);
      const again = t - e > 0.5;
      const now = t - JOURNEY + (again ? DONE : 0);
      const beat = Math.max(now - DONE, 0) % LOOP;
      const rest = now > DONE;
      const there = left || !again ? 0 : away; // back again: they stand where they stood
      place.position.x = there;
      const comes = (i) => {
        const s = again ? { size: seg(e, 0, 1), tall: 1 } : springs(seg(t, 0.35 + i * 0.16, 1.35 + i * 0.16, (k) => k));
        return { size: s.size * (1 - out), in: s.tall };
      };

      // ── the one who works ──
      if (!left) who.take(group, since(e, clock));
      const pose = table.pose(clock);
      const [c, s] = [Math.cos(pose.turn), Math.sin(pose.turn)];
      tip.set(pose.x + pose.lx * c + pose.lz * s, pose.ly, pose.z - pose.lx * s + pose.lz * c);
      rests.set(pose.x + pose.rx * c + pose.rz * s, pose.ry, pose.z - pose.rx * s + pose.rz * c);
      // With all of them: they go where the hand goes.
      const [far, high] = [(tip.x - 0.1) / 0.36, (tip.y - 1.13) / 0.16];
      const adds = back(now);
      const first = comes(-1);
      // Back again: they wait before the table until it has come, and then go round it.
      const waits = again ? 1 - seg(e, 1.95, 2.5) : 0;
      const doc = {
        ...pose, x: pose.x - 0.45 * Math.sin(Math.PI * waits), z: pose.z + 1.4 * waits, size: first.size, tall: first.in * adds.tall + 0.022 * high, lean: pose.lean + 0.14 * far + adds.lean, roll: adds.roll,
        look: toward(pose, tip.x, tip.z) * 0.8, down: 0.85 - 0.12 * high - 0.6 * waits,
      };
      // The other hand: with the child; and now and then it wants something.
      const asks = Math.max(span(now, 9.5, 9.98, 12.5, 13.0), span(now, 14.75, 15.2, 16.2, 16.75));
      const works = span(now, 12.5, 13.0, 14.75, 15.2);
      const beckons = Math.max(0, Math.sin((now - 10.0) * 11)) * span(now, 9.98, 10.05, 10.75, 10.86) + 0.5 * Math.max(0, Math.sin((now - 15.2) * 11)) * span(now, 15.2, 15.25, 15.75, 15.85);
      const wags = Math.sin((now - 11.2) * 20) * span(now, 11.2, 11.28, 11.58, 11.68);
      off.copy(rests);
      if (works > 0 || asks > 0) {
        spot.set(WORKS.x + 0.07 * Math.sin(now * 2.6), WORKS.y + 0.025 * Math.sin(now * 5.2), WORKS.z + 0.03 * Math.cos(now * 2.6));
        off.lerp(ASKS, asks / Math.max(asks + works, 1)).lerp(spot, works);
        off.y += 0.3 * Math.sin(Math.PI * Math.max(asks, works)) * (asks + works < 0.999 ? 1 : 0) + 0.07 * beckons;
        off.x += 0.055 * wags;
      }
      const [l, r] = [hold(grasp(doc, tip.toArray()), [[waits, EASY.l]]), hold(grasp(doc, off.toArray()), [[waits, EASY.r]])];
      lens.on = who.holds(group) && who.put({ ...doc, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], bx: 1.35, by: 2.66, bz: -0.5, bubble: seg(t, 0.5, 1.7, ease.out) * (1 - out) }, clock) && out < 0.99;
      table.show({ here, ink: seg(t, 1.2, 2.2) * (1 - out) }, clock);

      screen.sees(clock);
      const up = again ? 1 - out : seg(t, 0.3, 1.2, land) * here;
      grow(screen, up);
      line[3].copy(tip);
      line[3].y += 0.02;
      line[0].set(SCOPE.x - 0.25, SCOPE.y - 0.5, SCOPE.z + 0.1);
      line[1].set(2.05, 0.16, 0.5);
      line[2].set(0.55, 0.42, 1.15);
      cable.run(line).show(0, up, up > 0.02 && Math.abs(there) < 0.05 ? 1 : 0, 0);

      // ── and who is with them ──
      const wonders = rest ? 0 : 0.34 * (span(now, 7.85, 8.15, 8.45, 8.75) - span(now, 8.45, 8.75, 9.1, 9.4));
      const at = (p, o, down = 0, more = 0) => [toward(p, o.x, o.z) * (1 - more), down];
      const breathes = (i) => 0.08 * Math.sin(clock * 0.5 + i);

      // The one behind: see `pale`. After that, on their toes once in a while; and then there is only the screen.
      {
        const p = { ...BEHIND, ...pale(now) };
        const tries = rest ? span(beat, 1.2, 1.9, 4.4, 5.1) : 0;
        if (rest) {
          const [look, down] = jumps(beat, [[0, [0, 0.05]], [1.4, [0.15, 0.3]], [3.0, [-0.2, 0.3]], [4.6, at(p, SCOPE)], [10, [0, 0.05]]], { pace: 5 });
          Object.assign(p, { look, down, tall: 1 + 0.1 * tries, y: 0.07 * tries });
        }
        const { size, in: k } = comes(2);
        const air = seg(p.y, 0.14, 0.4);
        const shrugs = span(now, 6.45, 6.7, 6.95, 7.2);
        const perch = Math.max(rest ? tries : 0, span(now, 1.9, 2.15, 2.95, 3.15));
        const both = (x) => hold([x * 0.4, 0.55, 0.12], [
          [perch, [x * 0.3, 0.92, 0.3]],
          [span(now, 3.05, 3.25, 3.75, 3.95), [x * 0.46, 0.5, 0.34]],
          [Math.max(span(now, 3.9, 4.0, 4.05, 4.15), span(now, 4.56, 4.7, 4.76, 4.88)), [x * 0.42, 0.45, -0.32]],
          [air, [x * 0.45, 1.4, 0.06]],
          [shrugs, [x * 0.58, 0.86, 0.26]],
        ]);
        stands(team[2], { ...p, size, tall: p.tall * k, lean: p.lean + breathes(2) * 0.6, tilt: wonders, l: both(-1), r: both(1) }, clock, 3);
      }

      // The one with the tray.
      const h = { ...HOLDS, ...holder(now) };
      const ready = Math.max(span(now, 10.5, 10.75, 13.2, 13.7), span(now, 15.5, 15.75, 16.8, 17.2));
      const under = span(now, 15.6, 15.9, 16.4, 16.85);
      {
        const [look, down] = rest
          ? jumps((beat + 3) % LOOP, [[0, at(h, SCOPE)], [4.2, [0, 0.7]], [6.4, at(h, SCOPE)]], { pace: 5 })
          : jumps(now, [[0, [0, 0.7]], [1.6, at(h, SCOPE)], [4.3, at(h, NEAR, -0.1)], [6.2, [0, 0.6]], [7.3, at(h, SCOPE)], [10.4, at(h, ASKS, 0)], [10.72, [0, 0.8]], [11.0, at(h, ASKS, 0)], [11.85, [0.1, 0.8]], [12.15, at(h, ASKS, 0)], [12.9, at(h, ACROSS)], [14.3, at(h, SCOPE)], [15.5, at(h, ASKS, 0)], [16.95, at(h, ACROSS)], [17.3, at(h, SCOPE)]], { pace: 10, loose: 0.7 });
        const { size, in: k } = comes(1);
        const me = { ...h, look, down, size, tall: h.tall * k, lean: h.lean + breathes(1) * 0.5, tilt: wonders };
        // Where the tray is: before them; or, just in time, where it is wanted.
        from(me, [0, mix(0.8, UP, ready), 0.52], plateAt);
        plateAt.lerp(spot.set(ASKS.x + LONG, ASKS.y - 0.22 - 0.05 * span(now, 16.05, 16.12, 16.18, 16.4), ASKS.z - 0.02), under);
        const onTray = (dx, dz, o) => o.set(plateAt.x + dx * Math.cos(h.turn) + dz * Math.sin(h.turn), plateAt.y + 0.045, plateAt.z - dx * Math.sin(h.turn) + dz * Math.cos(h.turn));
        tray.position.copy(plateAt);
        tray.rotation.y = h.turn;
        grow(tray, size);

        // One hand holds it, the other gives: the ring first, and then what it was.
        const takes = now < 11.98 ? [10.78, 10.9, 11.12, 11.7, 11.94] : [12.0, 12.08, 12.36, 12.6, 12.9];
        const [a, b, c2, d, f] = takes;
        const isRing = now < 11.98;
        onTray(isRing ? -0.02 : 0.29, isRing ? 0 : 0.03, has);
        gives.copy(has).lerp(spot.set(ASKS.x + (isRing ? 0.31 : 2 * LONG), ASKS.y, ASKS.z), span(now, b, c2, d, isRing ? f - 0.06 : f));
        gives.y += 0.12 * Math.sin(Math.PI * span(now, b, c2, d, f));
        const gets = isRing ? span(now, a, b, f, 11.98) : span(now, 11.98, b, d, f);
        const edge = (x) => grasp(me, onTray(x * 0.35, 0.02, spot).toArray());
        stands(team[1], { ...me, l: edge(-1), r: hold(edge(1), [[gets, grasp(me, gives.toArray())]]) }, clock, 2);

        // The two things.
        grow(ring, size);
        const isUp = seg(now, b, b + 0.12) * (1 - seg(now, f - 0.12, f - 0.04));
        onTray(-0.17, 0, ring.position);
        ring.rotation.set(Math.PI / 2, 0, 0);
        if (isRing && now > b) {
          ring.position.lerp(spot.set(gives.x - 0.13, gives.y + 0.01, gives.z + 0.02), isUp);
          ring.rotation.x = (Math.PI / 2) * (1 - 0.8 * isUp);
        }
        const mine = now > 12.36 && now < 15.98; // it is in the hand that asked
        grow(tool, mine && (left || !who.holds(group)) ? 0 : size);
        const lies = onTray(0.12, 0.03, tool.position);
        let slant = Math.PI / 2;
        if (now > 12.08 && now <= 12.36) lies.set(gives.x - LONG, gives.y, gives.z);
        else if (mine) {
          slant = mix(Math.PI / 2, 0.3 + 0.12 * Math.sin(now * 2.6), works);
          lies.set(off.x + Math.sin(slant) * LONG, off.y - Math.cos(slant) * LONG, off.z);
        } else if (now >= 15.98 && now < 16.12) lies.lerp(spot.set(ASKS.x + LONG, ASKS.y, ASKS.z), 1 - seg(now, 15.98, 16.1, falls));
        tool.rotation.set(0, mine || (now > 12.08 && now < 12.36) ? 0 : h.turn * (now > 12.36 ? seg(now, 16.0, 16.4) : 1), slant);
      }

      // Across the table. They look for it in the hands, in the face, on the screen. It is in none of them.
      {
        const p = ACROSS;
        const hands = at(p, { x: 0.1, z: 0.7 }, 0.75);
        const face = at(p, pose, -0.1);
        const [look, down] = rest
          ? jumps(beat, [[0, hands], [2.8, at(p, SCOPE)], [5.4, hands], [7.6, face], [9.4, hands]], { pace: 5 })
          : jumps(now, [[0, hands], [1.2, face], [2.5, hands], [4.15, at(p, NEAR, -0.15)], [4.5, at(p, NEAR, 0.1)], [4.95, at(p, NEAR, -0.4)], [5.4, at(p, NEAR, 0.1)], [6.3, hands], [7.15, at(p, SCOPE)], [9.5, hands], [10.0, at(p, ASKS, 0.1)], [11.0, at(p, HOLDS)], [11.6, at(p, ASKS)], [12.2, at(p, HOLDS)], [14.4, hands], [15.4, at(p, ASKS)], [16.6, at(p, HOLDS)], [17.2, hands]], { pace: 8, loose: 0.7 });
        const { size, in: k } = comes(0);
        // (How would I know?)
        const shrugs = span(now, 13.2, 13.45, 13.85, 14.15);
        const both = (x) => hold([x * 0.34, 0.66, 0.3], [[shrugs, [x * 0.56, 0.9, 0.24]]]);
        const leaps = span(now, 10.0, 10.3, 15.9, 16.5);
        stands(team[0], { ...p, size, look, down, tilt: wonders, tall: k * (1 + 0.06 * shrugs), lean: p.lean + breathes(0) + 0.1 * leaps, l: both(-1), r: both(1) }, clock, 1);
      }
    },
  };
}
