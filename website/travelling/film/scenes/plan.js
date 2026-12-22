/**
 * On the calendar: "Nobody is waiting for it. So find a time that suits
 * everyone."
 *
 * (The owner, 2026-12-22: "But he doesn't have a group of fans waiting with
 * bated breath for him to show his findings. He first has to schedule a
 * meeting".)
 *
 * JOURNEY. They get up, lift the screen over their head, notes and all, and
 * walk on through the building. And where they come, there is nobody. They
 * look left; they look right. They put it down.
 * PLACE. A calendar on wheels: a column for every day, a row for everyone
 * who should be there, and it is full. They go along the days. This one
 * not; this one not; this one nearly. They push one thing over to the next
 * day, and there it is: a free column. They hang the session in it, and
 * everyone at the head of a row nods.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, capGeometry, clamp, clay, ease, grow, mesh, mix, pill, rim, seg, slab, span, thread, v3 } from '../kit.js';
import { BOX, path } from '../hero.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { LONG } from '../building.js';
import { MONITOR, SEAT, office } from '../office.js';
import { reach, thinker } from '../thinker.js';
import { TEAM } from '../meeting.js';
import { enters } from './peer.js';

const WAITS = 1.5; // the building stands still until they have it
const LIFT = [0.75, 1.75];
const WALK = [1.5, 5.4];
const LOOKS = [5.4, 5.75, 6.15, 6.5, 6.9]; // left, and right
const DOWN = [6.7, 7.6];
const JOURNEY = 8.0;
const DONE = 9;
/** Where they put it down, how large it is there, and where they stand then: `together` goes on from here. */
export const LEFT_AT = { x: -2.62, y: (BOX.h * 0.62) / 2 + 0.03, z: 0.35, rx: 0, ry: 0.22, rz: 0, s: 0.62 };
export const PLANNER = { x: -1.2, z: 0.75, turn: 2.35 };

// ── the calendar ──
const BOARD = { x: 1.05, y: 2.8, z: -0.55, w: 4.9, h: 2.9, turn: -0.12 };
const [DAYS, ROWS] = [5, TEAM.length];
const CELL = { w: 0.78, h: 0.44 };
const cell = (day, row, o = v3()) => o.set(-1.32 + day * (CELL.w + 0.06), 0.72 - row * (CELL.h + 0.05), 0.075);
/** Who is taken, and when: `day`s for every row. On the fourth only one is, and that can be moved to the fifth. */
const BUSY = [[0, 2], [1, 2, 4], [0, 1], [1, 3], [0, 2, 4]];
const FREE = 3;
const MOVED = 3; // the row

export default function plan({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const lens = { ...inner, of: 'plan', on: false, whole: false };
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group);

  const board = new THREE.Group();
  const edge = slab(BOARD.w + 0.12, BOARD.h + 0.12, 0.05, clay(INK.sky), { r: 0.2 });
  edge.position.z = -0.03;
  board.add(edge, slab(BOARD.w, BOARD.h, 0.08, clay('#ffffff'), { r: 0.16 }));
  [-1.9, 1.9].forEach((x) => {
    const leg = pill(0.035, 1.5, clay(INK.sky));
    leg.position.set(x, -BOARD.y + 0.86, -0.08);
    const wheel = ball(0.08, clay(INK.slate));
    wheel.position.set(x, -BOARD.y + 0.08, -0.08);
    board.add(leg, wheel);
  });
  const flat = { cast: false };
  const plate = (w, h, d, tone, r = 0.09) => {
    const o = slab(w, h, d, clay(tone), { r, bevel: 0.012 });
    o.castShadow = flat.cast;
    return o;
  };
  // The days, over their columns; and an empty place for everyone, every day.
  for (let day = 0; day < DAYS; day += 1) {
    const cap = plate(CELL.w * 0.62, 0.1, 0.03, INK.sky, 0.045);
    cell(day, 0, cap.position).y += 0.42;
    board.add(cap);
    for (let row = 0; row < ROWS; row += 1) {
      const o = plate(CELL.w, CELL.h, 0.02, '#edf2fb');
      cell(day, row, o.position).z = 0.045;
      board.add(o);
    }
  }
  // At the head of every row, whose it is.
  const heads = TEAM.map((tone, row) => {
    const g = new THREE.Group();
    const head = ball(HEAD.r, clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.72)));
    g.add(head, mesh(capGeometry(), clay(tone)));
    g.scale.setScalar(0.56);
    cell(-1, row, g.position).z = 0.17;
    g.position.x += 0.06;
    board.add(g);
    return g;
  });
  let other = null;
  BUSY.forEach((days, row) => days.forEach((day) => {
    const o = plate(CELL.w - 0.05, CELL.h - 0.05, 0.05, new THREE.Color(TEAM[row]).lerp(new THREE.Color('#ffffff'), 0.25));
    cell(day, row, o.position);
    board.add(o);
    if (row === MOVED && day === FREE) other = o;
  }));
  const frame = rim(CELL.w + 0.14, ROWS * (CELL.h + 0.05) + 0.1, 0.07, 0.045, clay(INK.teal), { r: 0.13, bevel: 0.012 });
  board.add(frame);
  // The session: for everyone, and what it is about is on it.
  const session = new THREE.Group();
  const tile = plate(CELL.w - 0.03, ROWS * (CELL.h + 0.05) - 0.06, 0.09, INK.mint, 0.12);
  tile.castShadow = true;
  const mark = thread({ r: 0.06, closed: true, steps: 70 });
  mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set(o.x + 0.06, (o.y - 0.25) * 1.3, o.z * 0.1)));
  mark.scale.setScalar(0.44);
  mark.position.z = 0.09;
  mark.show(0, 1, 1, 0);
  mark.children[1].visible = false;
  session.add(tile, mark);
  board.add(session);
  board.position.set(BOARD.x, BOARD.y, BOARD.z);
  board.rotation.y = BOARD.turn;
  group.add(board);
  const middle = (day, o) => cell(day, (ROWS - 1) / 2, o);
  const [hand, at, spare] = [v3(), v3(), v3()];
  const before = v3(-2.05, -0.55, 0.9); // where the session is taken from

  return {
    group,
    lens,
    waits: WAITS,
    arrive: WALK[1] - WAITS,
    journey: JOURNEY,
    still: JOURNEY + DONE,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const goes = again ? 1 : 0;
      const now = t - JOURNEY + (again ? DONE : 0);

      // ── they carry it out of the office ──
      const f = strides(t, WALK[0], WALK[1], clock);
      const up = goes || seg(t, ...LIFT);
      const down = goes || seg(t, ...DOWN);
      const stood = goes || seg(t, 0.05, 0.6);
      const off = goes || seg(t, 1.3, 2.5);
      const last = goes || seg(t, 7.3, 8.1, ease.sine);
      const one = {
        x: mix(mix(mix(SEAT.x, MONITOR.x, stood), -1.1, off), PLANNER.x, last),
        y: SEAT.y * (1 - stood) + f.y * (1 - down),
        z: mix(mix(mix(SEAT.z, -0.35, stood), 0.55, off), PLANNER.z, last),
        turn: mix(mix(mix(mix(SEAT.turn, Math.PI, stood), Math.PI / 2, seg(t, 1.3, 2.1)), 0, seg(t, 5.0, 5.5)), PLANNER.turn, last),
      };
      if (goes) one.turn = PLANNER.turn;
      let screen = blend(MONITOR, overhead(one, { tilt: f.tilt }), up);
      screen = blend(screen, LEFT_AT, down);
      Object.assign(hero, placed(screen));
      if (!left && !again) room.take(group);
      const waves = span(t, 0.7, 1.1, 2.4, 2.8);
      if (room.holds(group)) room.draw({ at: again ? -99 : away - LONG, chair: { ...SEAT, turn: mix(SEAT.turn, 4.9, seg(t, 0.1, 1.0)) }, ink: 1, more: 1, guest: { ...enters(1), look: 0.5 * seg(t, 0.2, 0.7), right: [0.42, mix(0.6, 1.35, waves), mix(0.18, 0.25, waves)].map((v, i) => v + (i ? 0 : 0.1 * waves * Math.sin(clock * 9))) }, clock });

      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), clamp(out * 1.6));
      lens.on = inner.holds(group) && melt < 0.995;
      if (lens.on) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, says: 0, noted: 3 });
      }

      // ── along the days ──
      board.position.x = BOARD.x + (left ? 0 : away);
      board.visible = Math.abs(board.position.x) < 14 && out < 1;
      const day = seg(now, 0.9, 1.25) + seg(now, 1.6, 1.95) + seg(now, 2.3, 2.65);
      middle(day, frame.position).z = 0.1;
      grow(frame, seg(now, 0.1, 0.5) * (1 - seg(now, 6.6, 7.2)));
      const over = seg(now, 3.5, 4.3); // one thing can also be a day later
      cell(FREE, MOVED, other.position).lerp(cell(FREE + 1, MOVED, spare), over).z += 0.1 * Math.sin(Math.PI * over);
      const hangs = seg(now, 4.9, 5.7);
      session.position.copy(before).lerp(middle(FREE, spare), hangs).z += 0.06 + 0.5 * Math.sin(Math.PI * hangs);
      session.rotation.z = 0.12 * (1 - hangs) - 0.05 * Math.sin(Math.PI * hangs);
      grow(session, seg(now, 4.3, 4.8, ease.out));
      heads.forEach((o, i) => {
        // They follow the search with their heads; and then: yes, that suits me.
        const s = 6.0 + i * 0.16;
        const nod = span(now, s, s + 0.16, s + 0.2, s + 0.4) + span(now, s + 0.4, s + 0.56, s + 0.6, s + 0.8);
        o.rotation.set(0.12 + 0.55 * nod, mix(0.25, 0.75, day / 3) * (1 - seg(now, 6.9, 7.6)), 0);
      });

      // ── who looks for it ──
      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        board.updateMatrixWorld(true);
        const world = (o) => o.applyMatrix4(board.matrixWorld).sub(group.position);
        const slack = { lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 };
        const want = (o, k) => reach(one, [o.x, o.y, o.z]).forEach((v, i) => (slack[['rx', 'ry', 'rz'][i]] = mix(slack[['rx', 'ry', 'rz'][i]], v, k)));
        // As far as an arm is long: over there they only point.
        const toward = (o, far) => {
          at.set(one.x, 1.05, one.z);
          const d = hand.copy(o).sub(at).length();
          return hand.copy(at).addScaledVector(o.sub(at).normalize(), Math.min(d - 0.1, far));
        };
        const shows = span(now, 0.3, 0.7, 2.9, 3.3);
        const shoves = span(now, 3.1, 3.5, 4.3, 4.6);
        const puts = span(now, 4.4, 4.8, 5.8, 6.3);
        want(toward(world(middle(day, spare)), 0.95), shows);
        want(toward(world(spare.copy(other.position)), 2.4), shoves);
        want(toward(world(spare.copy(session.position)), 2.4), puts);
        const h = grips(one, screen, 1 - Math.min(up, 1 - down * 0.9));
        const g = again ? 0 : seg(t, 0.4, 0.75) * (1 - seg(t, DOWN[1] - 0.15, DOWN[1] + 0.2));
        for (const k in slack) slack[k] = mix(slack[k], h[k], g);
        // Nobody on the left. Nobody on the right.
        const looks = goes ? 0 : -0.95 * span(t, LOOKS[0], LOOKS[1], LOOKS[1] + 0.2, LOOKS[2]) + 0.95 * span(t, LOOKS[2], LOOKS[3], LOOKS[3] + 0.2, LOOKS[4]);
        const back = span(now, 7.2, 7.8, 9.6, 10.4) * (1 - goes);
        const reaches = Math.max(shoves, puts);
        who.put({ ...one, ...slack, roll: f.roll * (1 - down), size: 1 - clamp(out * 1.4), bubble: 0, look: looks + (0.25 - 0.22 * day) * last * (1 - back) + 0.95 * back, down: mix(0.05, -0.55, last * (1 - back)), lean: 0.08 + 0.12 * last + 0.25 * reaches }, clock);
      }

      const over_ = goes || seg(t, 0.3, 2.4);
      const back = goes || seg(t, 5.2, 7.8);
      Object.assign(cam, {
        x: mix(mix(0.5, 0.3, over_), 0.1, back) + 0.12 * Math.sin(clock * 0.2) * back,
        y: mix(mix(3.0, 2.2, over_), 2.6, back),
        z: mix(mix(10.2, 10.9, over_), 11.9, back),
        tx: mix(0.2, 0, back),
        ty: mix(mix(1.75, 1.85, over_), 1.85, back),
        tz: mix(-1, 0, over_),
      });
    },
  };
}
