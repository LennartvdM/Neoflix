/**
 * On film: "On film, they see how. So do you."
 *
 * JOURNEY (the owner, 2026-12-22: "showing the sightlines of the go pro, then
 * the camera joins the sightlines and you watch the character act in first
 * person and then that first person becomes a screen that's reviewed by
 * others"). The black box stays behind. Someone comes past us with a camera
 * on their forehead; what it sees goes ahead of them. We go after them, into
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
import { BOX, ROUND, path } from '../hero.js';
import { headcam } from '../headcam.js';
import { jumps, steps, sway } from '../handheld.js';
import { BESIDE } from './beside.js';

const LOOP = ROUND * 2; // two rounds of the work, so the beats fall in with the hands
/** When: we go into the head, are in it; the picture gets an edge, we step back. */
const IN = [1.95, 2.6];
const FRAME = [8.5, 8.95];
const BACK = [8.75, 10.4];
const JOURNEY = 10.4;
/** How the recording stands once it is open. */
export const OPEN = { s: 1.24, y: 1.62 };
/** What of it is screen, and how far off it is when it lets go: near, with its whole edge in view. */
const SCREEN = { w: (BOX.w - 0.2) * OPEN.s, h: (BOX.h - 0.2) * OPEN.s, z: (BOX.d / 2) * OPEN.s + 0.05 };
const CLOSE = { fov: 26, reach: (1.16 * SCREEN.h) / 2 / Math.tan((13 * Math.PI) / 180) };

/** Who stands where at the end of this scene; `units` takes them over from here. */
export const WATCHERS = [
  { from: [-5.4, 1.9], to: [-3.0, 1.35], tone: BESIDE[0].tone, start: 9.0 },
  { from: [4.6, 3.6], to: [2.0, 2.6], tone: BESIDE[1].tone, start: 8.9 },
  { from: [5.9, 2.1], to: [3.05, 1.55], tone: BESIDE[2].tone, start: 9.2 },
  { from: [-4.6, 4.2], to: [-1.9, 2.55], tone: ROLE.doctor, start: 9.5, own: true },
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

/** The camera they wear, for on a head. */
function worn(p) {
  const g = new THREE.Group();
  const dark = clay('#262b3d');
  const strap = hoop(HEAD.r * 1.085, 0.02, dark);
  strap.rotation.x = Math.PI / 2 - 0.2;
  strap.position.y = 0.09;
  const body = slab(0.19, 0.125, 0.085, dark, { r: 0.035 });
  body.position.set(0, 0.17, 0.325);
  const lens = ball(0.042, glow(INK.mint, 0.8));
  lens.position.set(0.035, 0.17, 0.365);
  lens.scale.z = 0.5;
  g.add(strap, body, lens);
  p.parts.head.add(g);
  return g;
}

export default function onfilm({ scene }) {
  const group = new THREE.Group();
  const { d } = BOX;

  // The one with the camera on, and what it sees.
  const maker = person({ tone: ROLE.doctor });
  worn(maker);
  const sees = beam();
  maker.parts.head.add(sees);
  sees.position.set(0, 0.17, 0.37);
  group.add(maker);
  const inner = headcam({ scene, screen: SCREEN });
  inner.pane.position.z = 0;
  const hung = new THREE.Group();
  hung.add(inner.pane);
  group.add(hung);
  const lens = { ...inner, of: 'onfilm', on: false, whole: false, fit: (frame, ratio) => inner.fit(frame, ratio, CLOSE),
    // It is on the front of the box, wherever that goes.
    hang(box) {
      const k = box.s / OPEN.s;
      hung.scale.setScalar(Math.max(k, 0.001));
      hung.position.set(box.x - group.position.x, box.y, box.z + SCREEN.z * k);
    },
  };

  const people = WATCHERS.map((who) => {
    const p = person({ tone: who.tone });
    const wears = who.own ? worn(p) : null;
    const sight = thread({ r: 0.013, from: INK.teal, to: INK.teal, steps: 36 });
    group.add(p, sight);
    return { ...who, p, wears, sight, line: [v3(), v3(), v3()] };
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
    update({ t, entered: e, out, clock, hero, cam, away = 0 }) {
      const again = t - e > 0.5; // from the other side
      const here = 1 - out;
      const settled = seg(e, 1.3, 2.3) * (1 - clamp(out * 1.4));
      const now = t - JOURNEY;
      const beat = now > 0 ? now % LOOP : 0;
      const round = now > 0 ? 1 : 0;

      // ── someone comes past, with a camera on; we go after them ──
      const outside = t < IN[1];
      const before = outside && !again;
      maker.visible = before && out < 0.98;
      if (maker.visible) {
        const walk = steps(t, 0.1, 9, { every: 0.4 });
        const go = seg(t, 0.15, 1.9, ease.sine);
        const [mx, mz] = [mix(-3.9, 1.0, go), mix(7.4, 2.7, go ** 0.8)];
        const heading = mix(2.2, Math.PI / 2, seg(t, 0.8, 1.9));
        maker.position.set(mx + walk.x * 0.03, Math.max(walk.y, -0.2) * 0.07, mz);
        maker.rotation.set(0.05, heading, walk.roll * 0.035);
        // The head goes where the eyes go: somewhere, and somewhere else.
        const [side, down] = jumps(t, [[0, [0.35, 0.1]], [0.75, [0.75, 0.05]], [1.35, [-0.35, 0.2]], [1.9, [0, 0.1]]], { pace: 8 });
        maker.look(side, down);
        const swing = walk.x * 0.2;
        maker.hands([-0.38, 0.56, 0.1 + swing], [0.38, 0.56, 0.1 - swing]);
        maker.scale.setScalar(1 - clamp(out * 1.4));
      }
      sees.show(1.9 * seg(t, 0.35, 0.9), 1 - seg(t, IN[0] + 0.2, IN[1] - 0.1), 1 - clamp(out * 3));

      // ── what it records ──
      const melt = Math.max(again ? 1 - seg(e, 0.4, 1.2) : 0, clamp(out * 1.6));
      const edge = seg(t, ...FRAME);
      lens.on = !outside && melt < 0.995;
      lens.whole = lens.on && t < FRAME[0];
      inner.pane.visible = lens.on;
      if (lens.on) {
        inner.at(t - IN[1], clock);
        inner.show({ all: again ? 0 : 1 - Math.max(edge, clamp(out * 4)), melt, ink: 1 - seg(t, IN[1], IN[1] + 0.32), lit: (0.5 + 0.5 * Math.sin(clock * 3.6)) * (1 - melt) });
      }

      // ── the box stays behind; later it is what the picture is in ──
      const back = seg(t, ...BACK);
      if (before) Object.assign(hero, { s: 1.12, y: 1.26, x: away - 30, lid: 1, tone: 0, glass: 0, light: 0 });
      else Object.assign(hero, OPEN, { box: 1, lid: 0, tone: 0, rec: 0, keep: 1, hands: 0, glass: 0, light: 0.35 });

      if (before) {
        // Somebody carries this one too: a step behind, and a moment late.
        const f = steps(t, 0.5, 9, { every: 0.43 });
        const go = seg(t, 0.2, 2.0, ease.sine);
        const on = seg(t, 0.3, 1.2);
        const [tx, ty, tz] = jumps(t, [[0, [0.1, 1.32, 0]], [0.45, [-0.9, 1.25, 4.6]], [1.0, [1.3, 1.2, 2.6]], [1.75, [3.4, 1.25, 2.3]]], { pace: 5.5, loose: 0.7 });
        maker.updateMatrixWorld(true);
        maker.parts.head.getWorldPosition(eye);
        const into = seg(t, ...IN, (k) => k * k * k);
        const [x, y, z] = [mix(1.5, -2.4, go), mix(2.7, 1.62, go), mix(12.4, 5.2, go)];
        Object.assign(cam, {
          x: mix(x, eye.x - 0.42, into) + on * (f.x * 0.03 + sway(clock, 1) * 0.05),
          y: mix(y, eye.y + 0.05, into) + on * (f.y * 0.05 + sway(clock, 2) * 0.03),
          z: mix(z, eye.z + 0.04, into),
          tx: mix(tx, eye.x + 2, into) + on * sway(clock, 3) * 0.06,
          ty: mix(ty, eye.y, into) + on * (sway(clock, 4) * 0.05 + f.nod * 0.03),
          tz: mix(tz, eye.z, into),
          fov: mix(26, 44, seg(t, 0.3, 2.2)),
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
      people.forEach(({ p, wears, from, to, turn, start, own: mine, box: side = 0, sight, line: pts }, i) => {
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
