/**
 * brings.js — somebody brings the recording along.
 *
 * It stands on wheels (stand.js), and wheels do not go by themselves. Where nobody
 * asks for anything on the way (that is scenes/asks.js: there he walks ahead of it), he
 * pushes it from behind: both hands on its edge, his weight in it. Was he at it already,
 * he walks round the back of it; else he comes running after it. It stands where it has
 * to: one more pat, and he goes. The place is for whoever came to see it.
 *
 *   const by = brings(scene, group)
 *   by.goes(now, hero, { stops: 3.6 })   after `hero` is where it should be; `stops`: when it stands (s);
 *                                        `now.came`: the place they come from (some are left in their own way)
 */
import { clamp, ease, mix, seg, span } from './kit.js';
import { BOX } from './hero.js';
import { steps } from './handheld.js';
import { grasp } from './acting.js';
import { thinker } from './thinker.js';

/** How long he takes to be at it, and to be gone again: briskly, for where he goes off the words are about to stand (captions.js, `after`). */
const AT = [0.1, 1.15];
const LETS = 0.55; // from when it stands
const GOES = 1.6;
const FAR = -7.6; // out of any window

/**
 * Out of the room that is left the recording goes round the back of whoever stands or sits there: for a
 * moment it is that deep (`z`), and it comes forward again once they are past. (It went right through them.)
 * Or it goes over their heads, where it hung there already (`y`).
 */
const PASSES = [0, 0.32, 1.0, 1.6];
export const RETURNS = [0, 0.3, 1.8, 2.4]; // going back it stays behind them until it is there
export const clears = (hero, t, { z = -1.5, y = 0, when = PASSES } = {}) => {
  const k = span(t, ...when);
  hero.z = mix(hero.z, Math.min(hero.z, z), k);
  hero.y = mix(hero.y, Math.max(hero.y, y), k);
};

/** Some rooms are left in their own way, wherever it goes from there: round the table of the first question stands a whole crew, so he goes round the front of them, and it over their heads. */
const OUT_OF = {
  fork: { lane: -2.3, clear: { z: -2.3, when: [0, 0.3, 1.7, 2.3] } }, // from behind the wall
  recorded: { lane: 2.3, clear: { y: 3.3 } },
  firstlook: { lane: -1.5, clear: { z: -1.5 } }, // before the groups that sit at the back, he as well: deeper is right through them
  staff: { bend: 2.9, clear: { y: 3.3 } }, // (`bend`: he was there already, and goes round behind them that wide)
  family: { bend: 2.9, clear: { y: 3.3 } },
  shown: { bend: 2.1 },
};
/** Going back nobody brings it. Out of here it goes over their heads then: they sit right where it would pass. */
export const outOf = (name) => (name === 'shown' || name === 'changed' ? { y: 3.3 } : null);

export function brings(scene, group) {
  const who = thinker(scene);
  let from = null; // where he came from
  return {
    goes({ t, entered, left, clock, came }, hero, { stops = 3.6, behind = 0, leaves = null, ...way } = {}) {
      if (left) return;
      const { lane = -1.5, bend = 1.75, clear } = { ...way, ...OUT_OF[came] };
      if (t - entered < 0.5) clears(hero, t, clear);
      const gone = stops + LETS + GOES;
      if (t - entered > 0.5 || t > gone + 0.2) {
        if (who.holds(group)) who.put({ ...(who.was() ?? {}), size: 0 }, clock);
        return;
      }
      if (!who.holds(group)) {
        from = who.near(clock) && who.was()?.size > 0.5 ? { ...who.was() } : null; // (gone out of the window is not there)
        who.take(group, clock, from ? 0.35 : 0.01);
      }
      const [c, n] = [Math.cos(hero.ry), Math.sin(hero.ry)];
      // On its left edge: `u` of its half width, `v` of its half height, `z` before it.
      const on = (u, v, z) => [hero.x + (u * (BOX.w / 2) * c + z * n) * hero.s, hero.y + v * (BOX.h / 2) * hero.s, hero.z + (z * c - u * (BOX.w / 2) * n) * hero.s];
      const edge = on(-1, 0, 0);
      const spot = { x: edge[0] - 0.72, z: edge[2] + 0.12 };
      const by = AT[1] + (bend > 2 ? 0.3 : 0); // the long way round takes longer
      const k = seg(t, AT[0], by, ease.sine);
      const start = from ?? { x: FAR, z: lane, turn: Math.PI / 2 };
      // (`behind`: he stays behind it until that second, for whoever is still to go by before it.)
      const there = behind ? behind + 0.5 : by;
      const round = behind ? span(t, AT[0], 0.55, behind, there) : Math.sin(Math.PI * k);
      // (Turned first, and then a hand on it; and off it again before they turn away: else it is behind them, and gets there through their head.)
      const holds = seg(t, there - 0.1 + 0.2 * !from, there + 0.3 + 0.15 * !from);
      const pushes = holds * (1 - seg(t, stops, stops + 0.4));
      const pat = span(t, stops + 0.05, stops + 0.25, stops + 0.45, stops + 0.7);
      // The left hand stays on it: off it a little, one pat, and only then down. (It dropped, shot up and dropped within a third of a second.)
      const pats = holds * (1 - 0.3 * span(t, stops + 0.02, stops + 0.2, stops + 0.24, stops + 0.42)) * (1 - seg(t, stops + 0.36, stops + 0.72));
      const off = seg(t, stops + LETS, gone, ease.in);
      const back = seg(t, stops + LETS, stops + LETS + 0.42, ease.sine);
      const x = mix(mix(start.x, spot.x, k), FAR, off);
      // (`lane`: how deep they come in, clear of whoever stands in the room that is left.)
      // (Behind whoever still stands there: the room that is left goes by between him and us.)
      const z = (from ? mix(start.z, spot.z, k) - bend * round : mix(lane, spot.z, seg(t, 0.85, 1.5, ease.sine))) + 0.5 * off;
      // (`leaves`: how deep they go off, clear of what stands on that side.)
      const lanes = leaves === null ? z : mix(z, leaves, seg(t, stops + LETS - 0.1, stops + LETS + 0.65, ease.sine));
      // With his face to where he goes: round the back of it to the left, then to it; and off.
      const turn = from ? mix(mix(start.turn, Math.PI * 1.5, seg(t, 0.05, 0.4)), Math.PI * 2.5, seg(t, there - 0.45, there)) - Math.PI * 2 : Math.PI / 2;
      const one = { x, z: lanes, turn: turn - Math.PI * back, look: 0.25 * pat, down: 0.1 * pushes, lean: 0.55 * pushes + 0.35 * (1 - k) * !from + 0.12 * back };
      const f = steps(t, AT[0], gone, { every: 0.37 });
      const walks = 1 - span(t, stops - 0.2, stops + 0.1, stops + LETS, stops + LETS + 0.3);
      const hand = (side) => {
        const rest = [side * 0.4, 0.56 + 0.02 * f.x * side * walks, 0.12 + 0.1 * f.x * side * walks];
        const to = grasp(one, on(-1.0, side < 0 ? 0.0 : -0.45, side < 0 ? 0.1 : 0.3));
        const taps = side < 0 ? pats : pushes;
        // (In a bow, out and forward: the straight way from down here to up there is across their own face.)
        const at = ease.sine(clamp(taps));
        const bow = 4 * at * (1 - at);
        return rest.map((v, i) => mix(v, to[i], at) + bow * [side * 0.42, 0, 0.22][i]);
      };
      const [l, r] = [hand(-1), hand(1)];
      who.put({
        ...one, y: 0.05 * Math.max(f.y, -0.2) * walks, roll: 0.045 * f.roll * walks, tall: 1, size: 1, bubble: 0, cam: 1,
        lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2],
      }, clock);
    },
  };
}
