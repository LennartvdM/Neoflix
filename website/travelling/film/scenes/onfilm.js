/**
 * On film: "Explain what you do. Now it's out of your head."
 *
 * JOURNEY (the owner, 2026-12-22: "until the user scrolls forwards, then the
 * doctor finds the closest door where miraculously the operating floor is
 * and he can start"). From wherever they are in the corridors (`rounds`)
 * they take the nearest door: a light goes on over it, it slides aside.
 * A colleague, a child, our own two hands, all of it as unsteady as a head
 * is, and a voice that tells what they do. Then the picture lets go of our
 * eyes: it has an edge, it is a thing, and someone is holding it. They
 * hoist it over their head.
 * PLACE. There it is, exactly where the thought was. Only now everybody
 * can see it. It has a weight.
 * AND ON IT GOES (`ACTS`), one thing at a time. They want it to be seen: they
 * turn it to this side and to that, go and look whether anyone is coming, push
 * it up as high as it goes, wave. It leans over, and they go after it. They
 * would like to see it themselves, but they are under it. And it turns out to
 * stay put on a head, for as long as nobody breathes.
 */
import * as THREE from 'three';
import { clamp, ease, mix, seg, span, v3 } from '../kit.js';
import { AGAIN, broll } from '../broll.js';
import { grasp, hold } from '../acting.js';
import { BOX, SCREEN_DEEP } from '../hero.js';
import { CLOSE, OPEN, SCREEN, TAKE, headcam } from '../headcam.js';
import { DRESSES } from '../handiwork.js';
import { blend, grips, overhead, placed } from '../carry.js';
import { sway } from '../handheld.js';
import { glances } from '../improv.js';
import { thinker } from '../thinker.js';
import { lived, walks } from './lives.js';

/** They are at the table; from there on the seconds below count. How long the door takes them is another matter (`ready`). */
const THERE = 5.55;
/** When: the picture gets an edge, we step back, it goes up. */
const G = DRESSES - 0.6; // first the gloves
const FRAME = [8.95 + G, 9.4 + G];
const BACK = [9.2 + G, 10.9 + G];
const HOIST = [10.5 + G, 11.6 + G];
const JOURNEY = 11.8 + G;
/** Where they stand with it; `desk` goes on from here. */
export const STAND = { x: 0.1, z: 0.35 };

// ── and on it goes ──
const { out: quick, in: falls } = ease;
/** `tilt`, `yaw`, `dip`, `rise`: the screen, to what it is on two hands; `free` the right hand is off it, `wag` what that does; `both` neither has it. */
const ONE = { x: 0, y: 0, turn: 0, tall: 1, lean: -0.05, roll: 0, look: 0, down: 0.1, tilt: 0, yaw: 0, dip: 0, rise: 0, free: 0, high: 0, wag: 0, both: 0 };
const ACTS = {
  // It leans over; they go after it. And back.
  tips: [[5.4, 6.8], (r, T) => {
    const way = r(1) > 0.5 ? 1 : -1;
    const far = (0.4 + 0.25 * r(2)) * way;
    return { one: [[0.6, { tilt: -0.03 * way }], [1.35, { tilt: -0.14 * way, roll: -0.05 * way, look: 0.35 * way, down: -0.55 }], [1.4, { tall: 0.95 }], ...walks(1.4, 2.5, 3, { x: 0 }, { x: far }), [1.9, { tilt: -0.15 * way, tall: 1 }], [2.6, { tilt: 0.06 * way, roll: 0.03 * way }], [3.1, { tilt: -0.02 * way, roll: 0 }], [3.5, { tilt: 0, look: 0.1 * way, down: -0.5 }], ...walks(T - 1.7, T - 0.4, 2, { x: far }, { x: 0 }), [T - 1.4, { look: 0, down: 0.1 }]] };
  }],
  // To this side; and for whoever is over there.
  shows: [[5.0, 6.4], (r, T) => {
    const way = r(1) > 0.5 ? 1 : -1;
    return { one: [[0.4, { tall: 0.96 }], [1.1, { yaw: 0.34 * way, turn: 0.34 * way, look: 0.25 * way, down: 0, tall: 1.02 }], [T * 0.45, { yaw: 0.34 * way, turn: 0.34 * way, look: 0.25 * way, tall: 1.02 }], [T * 0.45 + 0.3, { tall: 0.96 }], [T * 0.45 + 1.0, { yaw: -0.34 * way, turn: -0.34 * way, look: -0.25 * way, tall: 1.02 }], [T - 1.0, { yaw: -0.34 * way, turn: -0.34 * way, look: -0.25 * way, tall: 1.02, down: 0 }]] };
  }],
  // Higher: from over there, too.
  lifts: [[3.8, 5.2], (r, T) => ({ one: [[0.5, { tall: 0.83, rise: -0.07, down: 0.2 }], [0.62, { tall: 0.82, rise: -0.07 }], [0.95, { tall: 1.16, rise: 0.42, down: -0.35, y: 0.03 }, quick], [1.3, { rise: 0.38, tall: 1.14 }], [T - 1.2, { rise: 0.35, tall: 1.13, y: 0.03, down: -0.25 }], [T - 0.85, { rise: -0.05, tall: 0.88, y: 0, down: 0.1 }, falls], [T - 0.45, { rise: 0, tall: 1.03 }]] })],
  // Anyone there?
  calls: [[6.0, 7.4], (r, T) => {
    const way = r(1) > 0.4 ? 1 : -1;
    const far = (0.55 + 0.25 * r(2)) * way;
    return { one: [[0.5, { look: 0.7 * way, down: 0 }], [0.95, { look: 0.7 * way, turn: 0 }], [1.2, { turn: 0.5 * way, look: 0.4 * way }], ...walks(1.0, 2.3, 3, { x: 0 }, { x: far }), [1.6, { yaw: 0.12 * way }], [2.7, { lean: 0.3, look: 0.8 * way, tall: 1.05 }], [T - 2.6, { lean: 0.3, look: 0.8 * way, tall: 1.05, turn: 0.5 * way, yaw: 0.12 * way }], [T - 2.1, { lean: -0.05, turn: 0, look: -0.35 * way, yaw: 0, tall: 1 }], ...walks(T - 1.9, T - 0.5, 3, { x: far }, { x: 0 }), [T - 0.9, { look: -0.2 * way, down: 0 }]] };
  }],
  // One hand can be missed. Hello! Here!
  waves: [[4.4, 5.8], (r, T) => ({ one: [[0.45, { tilt: 0.02, look: 0.1, down: 0 }], [0.9, { free: 1, high: 1, tilt: -0.06, roll: 0.05, look: 0 }], [1.2, { wag: 1, tall: 1.03 }], [T - 1.7, { wag: 1 }], [T - 1.4, { wag: 0, tilt: -0.08, tall: 1.03, look: 0 }], [T - 1.15, { free: 1, high: 1, tilt: -0.1, roll: 0.05, down: -0.3 }], [T - 0.75, { free: 0, tilt: 0.03, roll: 0 }]] })],
  // Heavy. That arm is asleep.
  shakes: [[3.8, 4.8], (r, T) => ({ one: [[0.6, { free: 1, tilt: -0.05, look: 0.45, down: 0.35 }], [0.9, { wag: 0 }], [1.3, { wag: 1 }], [T - 1.5, { wag: 1, look: 0.45, down: 0.35 }], [T - 1.1, { wag: 0, free: 1, tilt: -0.06, down: -0.2, look: 0.2 }], [T - 0.6, { free: 0, tilt: 0.02 }]] })],
  // What is on? On their toes; bent back; they are under it.
  looks: [[4.8, 6.2], (r, T) => {
    const way = r(1) > 0.5 ? 1 : -1;
    return { one: [[0.6, { down: -0.8, lean: -0.3 }], [1.3, { dip: 0.16, down: -1, look: 0.35 * way, lean: -0.6, rise: 0.2, tall: 1.05 }], [2.0, { look: 0.4 * way, dip: 0.17 }], [2.7, { look: -0.4 * way, lean: -0.65, tall: 1.09 }], [T - 1.6, { look: -0.35 * way, dip: 0.15, down: -1, lean: -0.6, tall: 1.08, rise: 0.2 }], [T - 0.9, { dip: 0, look: 0, lean: 0, down: 0, rise: 0, tall: 0.97 }]] };
  }],
  // On the head. No hands!
  balances: [[5.4, 6.8], (r, T) => {
    const way = r(1) > 0.5 ? 1 : -1;
    const rows = [[0.5, { down: 0, lean: 0 }], [1.0, { rise: -0.165, tall: 0.99, down: 0, lean: 0, both: 0 }], [1.2, { tilt: 0 }], [1.6, { both: 1 }]];
    for (let k = 1.9, i = 0; k < T - 2.2; k += 0.75, i += 1) rows.push([k, { tilt: (i % 2 ? -1 : 1) * way * (0.025 + 0.018 * i), roll: (i % 2 ? 1 : -1) * way * 0.03 * (1 + 0.4 * i), x: (i % 2 ? -1 : 1) * -way * 0.03 * i }]);
    return { one: [...rows, [T - 1.45, { tilt: -0.12 * way, roll: 0.02, both: 1, x: 0.05 * way }], [T - 1.15, { both: 0, tall: 0.95, rise: -0.165 }, quick], [T - 0.8, { tilt: 0.02 * way, roll: 0, rise: 0 }], [T - 0.4, { down: -0.4, tall: 1.02 }]] };
  }],
};
const lives = lived(ACTS, { rest: { one: ONE }, seed: 11, pause: [1.4, 3.8] });

/** Told to go on before we were in their eyes: in so many seconds what they have before them opens, till it is all there is. (They were gone, and the corridor empty.) */
const OPENS = 1.05;

export default function onfilm({ scene }) {
  const group = new THREE.Group();
  const real = broll('films', { h: 1.5 }); // beside them: somebody real, whose camera runs
  const inner = headcam(scene);
  const who = thinker(scene);
  const lens = { ...inner, of: 'onfilm', on: false, whole: false };
  let walks = 4;
  let borne = null; // the picture as they had it before them, if that is as far as we got
  const [spot, turned] = [v3(), new THREE.Euler()];
  /** A place on the edge of the screen: `px`, `py` from its middle. For a hand of `one`. */
  const on = (one, s, px, py) => {
    spot.set(px, py, 0.06).applyEuler(turned.set(s.rx, s.ry, s.rz));
    return grasp(one, [spot.x + s.x, spot.y + s.y, spot.z + s.z]);
  };
  const before = { x: 0, y: OPEN.y, z: 0.86, rx: 0, ry: 0, rz: 0, s: OPEN.s };

  group.add(real);
  return {
    group,
    lens,
    arrive: 4,
    along: 'rounds', // it goes on with them, wherever they are by then
    /** Told to go: they take the nearest door, however far that is. */
    ready: (clock) => (walks = inner.door(clock)),
    get journey() {
      return JOURNEY - THERE + walks;
    },
    get still() {
      return JOURNEY - THERE + walks + 2.5; // (the clip beside them in focus, not on its way there)
    },
    update({ t: since, entered: e, out, left, clock, hero, cam, came: from }) {
      const t = since - walks + THERE;
      const again = since - e > 0.5; // from the other side
      const now = Math.max(t - JOURNEY, 0);
      real.plays(again ? e - AGAIN : now - 1.3, 1 - clamp(out * 4), !!left);
      real.position.set(2.0, 1.35, -1.0);
      const life = lives(now);
      const settled = seg(now, 0, 0.7);
      cam.dives = again || t > FRAME[0] ? 0 : seg(e, 0.2, 0.8);

      // ── what it records ──
      const came = left ? 0 : inner.take(group);
      if (!left && e < 0.02) borne = from === 'rounds' && !again ? inner.carried(clock) : null;
      const melt = Math.max(came * (1 - (again ? seg(e, 0.4, 1.2) : borne ? 1 : seg(e, 0.8, 1.15))), clamp(out * 1.6));
      const edge = seg(t, ...FRAME);
      lens.on = inner.holds(group) && melt < 0.995;
      lens.whole = lens.on && t < FRAME[0] && melt < 0.005 && !(borne && e < OPENS);
      if (lens.on) {
        if (left || again) inner.on(clock);
        else inner.at(t - THERE + TAKE.there, clock);
        inner.show({ all: again ? 0 : 1 - Math.max(edge, clamp(out * 4)), melt, lit: (0.5 + 0.5 * Math.sin(clock * 3.6)) * (1 - melt), says: seg(t, THERE + G + 0.8, THERE + G + 1.4) });
      }

      // ── who holds it ──
      const up = again ? 1 : seg(t, ...HOIST);
      const act = life.at.one;
      const [look, down] = glances(now, [[0, 0.1], [0.55, 0.05], [-0.55, 0.05], [0.1, -0.7], [0, 0.05]], { seed: 17, every: [2, 5] });
      const free = settled * (1 - life.busy.one);
      const one = { ...act, x: STAND.x + act.x, z: STAND.z, look: mix(act.look, look, free), down: mix(act.down, down, free) };
      const heft = span(t, HOIST[0] - 0.3, HOIST[0], HOIST[0] + 0.1, HOIST[0] + 0.5);
      one.lean += 0.12 * heft;
      const held = overhead(one, { tilt: act.tilt + sway(clock, 3) * 0.022 * (1 - act.both), dip: act.dip + sway(clock, 4) * 0.015 });
      // It leans over on its lower edge, where it is held; and turns there, too.
      const half = (BOX.h / 2) * held.s;
      held.x -= half * Math.sin(held.rz) * settled;
      held.z += half * Math.sin(held.rx) * settled;
      held.y += act.rise;
      Object.assign(held, { ry: act.yaw });
      const screen = blend(before, held, up);
      screen.y -= 0.06 * heft;
      screen.z += 0.95 * span(up, 0, 0.3, 0.84, 1); // round the front of their face, not through it (the camera on the brow came out through the picture)
      const there = again || t > FRAME[0] - 0.6;
      Object.assign(hero, placed(screen), { deep: SCREEN_DEEP, box: there ? 1 : 0 });
      if (!there) Object.assign(hero, OPEN, { x: 0, z: 0 });
      if (!left && (again || !borne || e > OPENS)) who.take(group, clock, again ? 0.7 : 0.01); // (till then they are on their way in, in `rounds`)
      if (who.holds(group)) {
        const h = grips(one, screen, 1 - up);
        const wag = Math.sin(now * 6.5) * act.wag;
        const hand = (f, x) => {
          const under = on(one, screen, x * 0.8, -half);
          const at = [`${f}x`, `${f}y`, `${f}z`].map((k, i) => mix(h[k], under[i], settled));
          return hold(at, [
            [x > 0 ? act.free : 0, act.high ? [0.62 + 0.11 * wag, 1.32, 0.3] : [0.6 + 0.05 * wag, 0.74 + 0.03 * wag, 0.26]],
            [act.both, [x * 0.68, 1.06 + 0.1 * x * act.roll * 8, 0.1]],
          ]);
        };
        const [l, r] = [hand('l', -1), hand('r', 1)];
        who.put({ ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], size: there ? 1 - clamp(out * 1.4) : 0, bubble: 0, cam: 1 }, clock);
      }

      const back = again ? 1 : seg(t, ...BACK);
      Object.assign(cam, {
        x: 0.3 * back,
        y: mix(OPEN.y, 2.2, back),
        z: mix(SCREEN.z + CLOSE.reach, 10.9, back),
        tx: 0.2 * back,
        ty: mix(OPEN.y, 1.85, back),
        tz: 0,
        fov: CLOSE.fov,
      });
    },
  };
}
