/**
 * Rounds: "The next best thing is simple. Show what you see."
 *
 * JOURNEY. The camera is on (`offer`), and the thought went in behind it.
 * They start it, and walk on; what it sees goes
 * ahead of them as a pyramid of light, and in its frame are the corridors they
 * walk (the owner, 2026-12-24: "ideally it contains the actual corridors he
 * walks through"; it was what somebody real saw through theirs). We go after
 * them, into the back of their head, and out through the lens: into that picture.
 * PLACE. The corridors, as they see them. They walk about, left, right,
 * on, look round corners and at whoever stands there, for as long as you
 * like (corridors.js). There is nothing to wait for. Going on is what
 * makes them take a door (`onfilm`).
 */
import * as THREE from 'three';
import { HEAD, INK, clamp, ease, mix, seg, span, v3 } from '../kit.js';
import { SCREEN_DEEP } from '../hero.js';
import { CLOSE, OPEN, SCREEN, headcam } from '../headcam.js';
import { jumps, steps, sway } from '../handheld.js';
import { thinker } from '../thinker.js';
import { MIDDLE } from './beside.js';

/** When we go into the head, and are in it. */
const IN = [2.4, 3.05];
const JOURNEY = 4.4;
/** Coming back to it: the eyes shut for a moment, and they are in the corridor again. */
const BLINK = [0.75, 0.95, 1.0, 1.3];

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
  [ink, edge].forEach((m) => (m.depthWrite = false));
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

export default function rounds({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const maker = who.one;
  const sees = beam();
  sees.position.set(0, 0.17, 0.37);
  who.wears(sees);
  const inner = headcam(scene);
  const ahead = inner.sight(SIGHT.w * 2, SIGHT.h * 2);
  ahead.renderOrder = 1;
  ahead.position.z = 0.99;
  ahead.rotation.y = Math.PI; // to whoever looks along with them
  sees.children.slice(1).forEach((o) => (o.renderOrder = 2)); // over the light, and its frame over it
  sees.add(ahead);
  const lens = { ...inner, of: 'rounds', on: false, whole: false };
  const eye = v3();
  let gone = 0;
  let out_ = false;

  return {
    group,
    lens,
    arrive: 6,
    journey: JOURNEY,
    still: JOURNEY + 5.5, // with the people who are at work there
    update({ t, entered: e, out, left, clock, hero, cam, to }) {
      const again = t - e > 0.5; // from the other side
      const outside = left ? out_ : t < IN[1]; // (told to go on before that: it does not get to it any more)
      out_ = outside;
      if (outside && !left) who.take(group, clock, 0.45);
      const has = who.holds(group);
      if (has && !outside) who.put({ size: 0, bubble: 0 }, clock + 9);
      if (has && outside) {
        // One press, and it runs.
        const walk = steps(t, 0.8, 9, { every: 0.4 });
        const go = seg(t, 0.75, 2.3, ease.sine);
        const on = seg(t, 0.7, 1.0);
        const swing = walk.x * 0.2;
        const [side, down] = jumps(t, [[0, [0, 0]], [0.8, [-0.3, 0.05]], [1.25, [0.45, 0.1]], [1.8, [-0.3, 0.15]], [2.3, [0, 0.1]]], { pace: 8 });
        const press = span(t, 0.3, 0.6, 0.75, 1.05);
        who.put({
          x: mix(MIDDLE.x, 1.0, go) + walk.x * 0.03 * on, y: Math.max(walk.y, -0.2) * 0.07 * on, z: mix(MIDDLE.z, 2.7, seg(t, 0.7, 1.9, ease.sine)), // (first out of the row, then along it)
          turn: mix(0, Math.PI / 2, seg(t, 0.75, 1.7)), roll: walk.roll * 0.035 * on, lean: 0.16 * on,
          look: side, down, size: 1 - clamp(out * 1.4),
          lx: -0.38, ly: 0.56 + 0.72 * press, lz: 0.1 + swing * on, rx: 0.38, ry: 0.56 + 0.72 * press, rz: 0.1 - swing * on,
          bubble: 0,
          cam: 1,
        }, clock);
      }
      sees.show(1.9 * seg(t, 0.85, 1.4), 1 - seg(t, IN[0] + 0.2, IN[1] - 0.1), outside && has ? 1 - (to === 'onfilm' ? seg(clock - gone, 0, 0.25) : clamp(out * 3)) : 0);


      // ── what it sees ──
      const came = left ? 0 : inner.take(group);
      if (!left) gone = clock; // left: it dissolves at once, before the way back is far
      const melt = Math.max(again ? came * (1 - seg(e, 0.4, 1.0)) : 0, seg(clock - gone, 0, 0.45));
      const all = again ? seg(e, 0.6, 1.2) : 1;
      lens.on = inner.holds(group) && !outside && melt < 0.995;
      lens.whole = lens.on && all === 1 && !(again && e < 1.3);
      const looks = outside && !left && inner.holds(group) && t > 0.6;
      ahead.show(looks ? seg(t, 0.85, 1.15) : 0);
      if (outside && inner.holds(group)) inner.show({ all: 0.5, melt: 1 }); // (not to be seen itself; all of it recorded)
      if (looks) {
        inner.roam(clock);
        lens.on = true;
      } else if (lens.on) {
        const back = again && e < BLINK[1];
        if (back) inner.on(clock);
        else inner.roam(clock);
        inner.show({ all, melt, pale: again, ink: again ? span(e, ...BLINK) : 1 - seg(t, IN[1], IN[1] + 0.32), lit: (0.5 + 0.5 * Math.sin(clock * 3.6)) * (1 - melt), says: back ? 1 : 0 });
      }

      if (outside) {
        Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0 });
        if (!left) Object.assign(hero, inner.carries(ahead, seg(t, 0.85, 1.15), clock)); // (whoever goes on before we are in: from there it opens up, onfilm.js)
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
          dives: seg(t, IN[0] - 0.1, mix(IN[0], IN[1], 0.6)),
        });
      } else {
        Object.assign(hero, OPEN, { deep: SCREEN_DEEP, box: again && e < 1.3 ? 1 : 0, doing: 0, lid: 0, rec: 0, keep: 1, hands: 0, glass: 0, light: 0 });
        Object.assign(cam, { x: 0, y: OPEN.y, z: SCREEN.z + CLOSE.reach, tx: 0, ty: OPEN.y, tz: 0, fov: CLOSE.fov });
      }
    },
  };
}
