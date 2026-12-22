/**
 * On film: "Show what you see. Explain what you do."
 *
 * JOURNEY (the owner, 2026-12-22: "showing the sightlines of the go pro, then
 * the camera joins the sightlines and you watch the character act in first
 * person and then that first person becomes a screen that's reviewed by
 * others"). The dark thought goes back into the head it came from, and there,
 * on the forehead, is a camera. They walk on; what it sees goes ahead of them. We go after them, into
 * the back of their head, and out through that camera (headcam.js): a
 * corridor, a colleague, a child, our own two hands, all of it as unsteady
 * as a head is. Then the picture lets go of our eyes: it has an edge, it is
 * on a screen, it goes on shaking there, and we stand still.
 * PLACE. They have come round to the front, the one who made it too, with
 * the camera still on. Their eyes go to the hand in the picture and go along
 * with it. The one whose hands they are looks, and starts back; looks down
 * at their own two; at the film; at their own again; and carefully tries it.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, clamp, clay, ease, glow, grow, hoop, mix, person, seg, slab, span, thread, v3 } from '../kit.js';
import { ROUND, path } from '../hero.js';
import { CLOSE, OPEN, SCREEN, headcam } from '../headcam.js';
import { jumps, steps, sway } from '../handheld.js';
import { notion, thinker, worn } from '../thinker.js';
import { BESIDE, MIDDLE } from './beside.js';

const LOOP = ROUND * 2; // two rounds of the work, so the beats fall in with the hands
/** When: we go into the head, are in it; the picture gets an edge, we step back. */
const IN = [2.4, 3.05];
const FRAME = [8.95, 9.4];
const BACK = [9.2, 10.85];
const JOURNEY = 10.85;
/** Who stands where at the end of this scene; `units` takes them over from here. */
export const WATCHERS = [
  { from: [-5.4, 1.9], to: [-3.0, 1.35], tone: BESIDE[0].tone, think: [-0.12, 2.12], start: 9.45 },
  { from: [4.6, 3.6], to: [2.0, 2.6], tone: BESIDE[1].tone, think: [0.02, 1.96], start: 9.35 },
  { from: [5.9, 2.1], to: [3.05, 1.55], tone: BESIDE[2].tone, think: [0.1, 2.42], start: 9.65 },
  { from: [-4.6, 4.2], to: [-1.9, 2.55], tone: ROLE.doctor, start: 9.95, own: true },
];
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);

/** Half of what it takes in, at distance 1. */
const SIGHT = { w: 0.62, h: 0.4 };
/** What the camera on the forehead sees: four faces of light from the lens to a frame round the hands. */
function beam() {
  const g = new THREE.Group();
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => v3(x * SIGHT.w, y * SIGHT.h, 1));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...corners.flatMap((c) => c.toArray())], 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, ...corners.flatMap(() => [1, 1, 1, 0.25])], 4));
  geo.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  const sides = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK.mint, vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }));
  const [ink, edge] = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: INK.teal, transparent: true }));
  const rod = (a, b, r, ink) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), ink);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  g.add(sides, ...corners.map((c) => rod(v3(), c, 0.005, ink)), ...corners.map((c, i) => rod(c, corners[(i + 1) % 4], 0.011, edge)));
  g.show = (k, seen, framed) => {
    g.visible = k > 0.01 && framed > 0.01;
    g.scale.setScalar(Math.max(k, 0.001));
    sides.visible = seen > 0.01;
    sides.material.opacity = 0.42 * seen;
    ink.opacity = 0.85 * seen;
    edge.opacity = 0.85 * framed;
  };
  return g;
}

/** The same round of the work, small, before the one who does it along (from that person's own middle). */
const small = (k, out) => {
  path(((k % 1) + 1) % 1, out);
  return out.set(0.1 - out.z * 0.3, 0.98 + (out.y - 0.28) * 0.62, 0.78 + out.x * 0.5);
};

export default function onfilm({ scene }) {
  const group = new THREE.Group();

  // The one with the camera on, and what it sees.
  const who = thinker(scene);
  const maker = who.one;
  const sees = beam();
  maker.parts.head.add(sees);
  sees.position.set(0, 0.17, 0.37);
  const inner = headcam(scene);
  const lens = { ...inner, of: 'onfilm', on: false, whole: false };

  const people = WATCHERS.map((w) => {
    const p = person({ tone: w.tone });
    const wears = w.own ? worn(p) : null;
    const sight = thread({ r: 0.013, from: INK.teal, to: INK.teal, steps: 36 });
    group.add(p, sight);
    // What the others have in their heads now: the same thread.
    let got = null;
    if (w.think) {
      const mark = thread({ r: 0.05, closed: true, steps: 70 });
      mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set(o.x * 0.85, (o.y - 0.3) * 0.85, o.z * 0.2)));
      got = notion(mark);
      group.add(got);
    }
    return { ...w, got, p, wears, sight, line: [v3(), v3(), v3()] };
  });
  // Where all those eyes meet.
  const meet = ball(0.062, glow(INK.teal, 0.5));
  meet.castShadow = false;
  // The one whose hands they are does it along, small, in the air.
  const also = thread({ r: 0.018, steps: 90 });
  also.points = Array.from({ length: 30 }, () => v3());
  group.add(meet, also);
  const [at, eye, own, spot, hand] = [v3(), v3(), v3(), v3(), v3()];
  const FRONT = v3(0, OPEN.y, SCREEN.z + 0.03);

  return {
    group,
    lens,
    arrive: 7,
    journey: JOURNEY,
    still: JOURNEY + 4.4,
    update({ t, entered: e, out, left, clock, hero, cam }) {
      const again = t - e > 0.5; // from the other side
      const here = 1 - out;
      const settled = seg(e, 1.3, 2.3) * (1 - clamp(out * 1.4));
      const now = t - JOURNEY;
      const beat = now > 0 ? now % LOOP : 0;
      const round = now > 0 ? 1 : 0;

      // ── someone comes past, with a camera on; we go after them ──
      const outside = t < IN[1];
      const before = outside && !again;
      if (before && !left) who.take(group, clock, 0.45);
      const has = who.holds(group);
      if (has && !before) who.put({ size: 0, bubble: 0 }, clock + 9);
      if (has && before) {
        // The thought goes back into their head, and out of it comes a camera.
        const walk = steps(t, 0.8, 9, { every: 0.4 });
        const go = seg(t, 0.75, 2.3, ease.sine);
        const on = seg(t, 0.7, 1.0);
        const swing = walk.x * 0.2;
        const into = seg(t, 0.05, 0.65, (k) => k * k);
        const [side, down] = jumps(t, [[0, [0, 0]], [0.8, [-0.3, 0.05]], [1.25, [0.45, 0.1]], [1.8, [-0.3, 0.15]], [2.3, [0, 0.1]]], { pace: 8 });
        const press = span(t, 0.3, 0.6, 0.75, 1.05);
        who.put({
          x: mix(MIDDLE.x, 1.0, go) + walk.x * 0.03 * on, y: Math.max(walk.y, -0.2) * 0.07 * on, z: mix(MIDDLE.z, 2.7, go),
          turn: mix(0, Math.PI / 2, seg(t, 0.75, 1.7)), roll: walk.roll * 0.035 * on, lean: 0.16 * on,
          look: side, down, size: 1 - clamp(out * 1.4),
          lx: -0.38, ly: 0.56 + 0.72 * press, lz: 0.1 + swing * on, rx: 0.38, ry: 0.56 + 0.72 * press, rz: 0.1 - swing * on,
          bx: MIDDLE.bx * (1 - into), by: mix(MIDDLE.by, HEAD.y + 0.2, into), bz: mix(MIDDLE.bz, 0.3, into), bubble: MIDDLE.bubble * (1 - into) * (1 - out),
          dark: 1, cam: seg(t, 0.55, 0.85, ease.out),
        }, clock);
      }
      sees.show(1.9 * seg(t, 0.85, 1.4), 1 - seg(t, IN[0] + 0.2, IN[1] - 0.1), before ? 1 - clamp(out * 3) : 0);

      // ── what it records ──
      const came = out ? 0 : inner.take(group);
      const melt = Math.max(again ? came * (1 - seg(e, 0.4, 1.2)) : 0, clamp(out * 1.6));
      const edge = seg(t, ...FRAME);
      lens.on = inner.holds(group) && !outside && melt < 0.995;
      lens.whole = lens.on && t < FRAME[0];
      if (outside && inner.holds(group)) inner.show({ melt: 1 });
      if (lens.on) {
        if (again) inner.on(clock);
        else inner.at(t - IN[1], clock);
        inner.show({ all: again ? 0 : 1 - Math.max(edge, clamp(out * 4)), melt, ink: 1 - seg(t, IN[1], IN[1] + 0.32), lit: (0.5 + 0.5 * Math.sin(clock * 3.6)) * (1 - melt) });
      }

      // ── what the picture is in ──
      const back = seg(t, ...BACK);
      if (before) Object.assign(hero, { box: 0, tone: 0, doing: 0, hands: 0, glass: 0, light: 0 });
      else Object.assign(hero, OPEN, { box: 1, lid: 0, tone: 0, rec: 0, keep: 1, hands: 0, glass: 0, light: 0.35 });

      if (before) {
        // Somebody carries this one too: a step behind, and a moment late.
        const f = steps(t, 0.9, 9, { every: 0.43 });
        const go = seg(t, 0.5, 2.3, ease.sine);
        const on = seg(t, 0.5, 1.4);
        const [tx, ty, tz] = jumps(t, [[0, [0.2, 1.62, 0]], [0.6, [0.2, 1.4, 0.4]], [1.35, [1.2, 1.2, 2.4]], [2.1, [3.4, 1.25, 2.3]]], { pace: 5.5, loose: 0.7 });
        maker.updateMatrixWorld(true);
        maker.parts.head.getWorldPosition(eye);
        const into = seg(t, ...IN, (k) => k * k * k);
        const [x, y, z] = [mix(0.5, -2.4, go), mix(2.2, 1.62, go), mix(10.6, 5.2, go)];
        Object.assign(cam, {
          x: mix(x, eye.x - 0.42, into) + on * (f.x * 0.03 + sway(clock, 1) * 0.05),
          y: mix(y, eye.y + 0.05, into) + on * (f.y * 0.05 + sway(clock, 2) * 0.03),
          z: mix(z, eye.z + 0.04, into),
          tx: mix(tx, eye.x + 2, into) + on * sway(clock, 3) * 0.06,
          ty: mix(ty, eye.y, into) + on * (sway(clock, 4) * 0.05 + f.nod * 0.03),
          tz: mix(tz, eye.z, into),
          fov: mix(26, 44, seg(t, 0.6, 2.5)),
          roll: on * (0.02 * f.roll + 0.02 * sway(clock, 5)),
        });
      } else {
        // And then it stands still.
        const drift = now > 7.6 ? clamp(((now - 7.6) % LOOP) / 7.8) : 0;
        Object.assign(cam, {
          x: -0.5 * back + Math.sin(drift * Math.PI) ** 2 * 0.45,
          y: mix(OPEN.y, 2.55, back),
          z: mix(SCREEN.z + CLOSE.reach, 11.7, back),
          tx: 0,
          ty: mix(OPEN.y, 1.4, back),
          tz: 0,
          fov: CLOSE.fov,
        });
      }

      // ── who looks ──
      const head = (((clock / ROUND) % 1) + 1) % 1;
      // The hand, where it is in the picture.
      if (lens.on) inner.spot(spot);
      hand.copy(spot).add(FRONT);
      let met = 0;
      let mirror = 0;
      people.forEach(({ p, got, think, wears, from, to, turn, start, own: mine, box: side = 0, sight, line: pts }, i) => {
        const go = seg(t, start, start + 1.7, ease.sine);
        const step = Math.sin(Math.PI * go);
        const [x, z] = [mix(from[0], to[0], go), mix(from[1], to[1], go)];
        const there = again ? seg(e, 0.55 + i * 0.12, 1.4 + i * 0.12) : t > FRAME[0] ? 1 : 0;
        wears?.scale.setScalar(Math.max(1 - clamp(out * 3), 0.001));
        grow(p, there * (1 - seg(out, 0.02 + i * 0.04, 0.5 + i * 0.04)));
        const face = facing(to, mine ? [0.2, 1.5] : [0, 0.2]);
        const begin = turn ?? face;
        p.position.set(x, 0.035 * Math.abs(Math.sin(go * Math.PI * 4)) * step, z);
        p.rotation.y = mix(begin, face, seg(t, start - 0.2, start + 1.5));

        const drawn = 0.25;
        let lean = drawn;
        let eyes = 0; // the owner's, on their own hands
        let [l, r] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
        if (mine) {
          // Looks, and starts back a little.
          const oh = span(now, 1.7, 2.1, 2.25, 2.7);
          // Their own two hands. The film. Their own two hands.
          const hold = span(beat, 2.6, 3.3, 9.0, 10.0) * round * settled;
          eyes = (span(beat, 3.3, 3.75, 4.8, 5.25) + span(beat, 6.05, 6.5, 8.7, 9.4)) * round;
          // And then, carefully, the right one tries.
          const tries = span(beat, 7.3, 7.9, 8.9, 9.6) * round * settled;
          lean = 0.15 * go - 0.5 * oh + 0.3 * seg(now, 2.7, 3.4);
          small(head, own);
          r = [mix(mix(0.4, 0.17, hold), own.x, tries), mix(mix(0.55, 0.78, hold), own.y, tries) + 0.12 * oh, mix(mix(0.12, 0.62, hold), own.z, tries)];
          l = [mix(-0.4, -0.2, hold), mix(0.55, 0.74, hold) + 0.12 * oh, mix(0.12, 0.6, hold)];
          mirror = tries;
        } else {
          lean = mix(drawn, 0.35, go) + 0.12 * Math.sin(clock * 0.45 + i * 2);
        }
        const follow = Math.sin(head * Math.PI * 2 - 0.4) * 0.3;
        lean = mix(lean, 0.3, clamp(out * 6));
        const [sideways, down] = mine ? [0.5 * (1 - eyes), mix(-0.15 + 0.1, 1.5, eyes)] : [side * (1 - go) - go * follow, mix(0, 0.12, go)];
        p.look(sideways, down).lean(lean).hands(l, r).bob(clock, i);

        if (got) {
          got.position.set(x + think[0], think[1] + 0.03 * Math.sin(clock * 1.3 + i), z);
          got.rotation.z = 0.04 * Math.sin(clock + i);
          grow(got, seg(now, 3.2 + i * 0.5, 3.8 + i * 0.5, ease.out) * settled * (1 - clamp(out * 4)), 0.36);
        }

        // Their eyes go in, and go along the thread behind the hand.
        const sees = mine ? span(beat, 0.6, 1.5, 2.3, 3.0) * (now > LOOP ? 1 : 0) + (now < LOOP ? span(now, 1.3, 1.9, 2.4, 3.0) : 0) : span(beat, 0.2 + i * 0.3, 1.2 + i * 0.3, 2.4, 3.1) * round;
        const k = sees * settled;
        at.copy(hand);
        eye.set(x, HEAD.y + 0.02, z).addScaledVector(own.set(at.x - x, 0, at.z - z).normalize(), 0.36);
        pts[0].copy(eye);
        pts[1].copy(eye).lerp(at, 0.5).y += 0.1;
        pts[2].copy(at);
        sight.visible = k > 0.004;
        if (sight.visible) sight.run(pts);
        sight.show(0, k * 1.02, k > 0.01 ? 0.8 : 0, 0.5);
        met = Math.max(met, seg(k, 0.85, 1));
        if (!mine) return;
        also.visible = mirror > 0.01;
        if (!also.visible) return;
        p.updateMatrixWorld(true);
        also.points.forEach((o, n) => small(head - 0.86 * (1 - n / 29), o).applyMatrix4(p.matrixWorld));
        also.run(also.points).show(0, 1, seg(mirror, 0.5, 1) * here, 0.4);
      });
      at.copy(hand);
      meet.position.copy(at);
      grow(meet, met);
    },
  };
}
