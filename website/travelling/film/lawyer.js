/**
 * lawyer.js: he comes when somebody points at "(not affiliated)" (scenes/offer.js, smallprint.js; the owner, SIXTEEN-SLIDES.md, slide 3).
 *
 *   const he = lawyer()
 *   he.wants(true | false)             somebody points at it; not any more
 *   he.goes(dt)                        and on it goes; gives how still the others are, 0..1
 *   he.shows(clock, there, size)       him, his case, his paper
 *   he.moves(i, how)                   what one of those two does then, on top of `how` they stood
 *   he.reads()                         the second of his small print he is at, or null
 *   he.off()                           nobody has called him
 *
 * Grey, no cap, a very neat side parting, a briefcase and a sheet of paper. He comes in reading, puts the case down exactly beside him, and reads. Somebody moves away: he packs up
 * and leaves, as he came. He gets as far as the name Neoflix: then two of them have him by the arms, and his feet are off the floor.
 */
import * as THREE from 'three';
import { INK, LARGE, clamp, clay, ease, grow, mesh, mix, person, pill, seg, slab, span, v3 } from './kit.js';
import { grasp, hold } from './acting.js';
import { EASY, from, stands } from './scenes/troupe.js';
import { BREAKS } from './smallprint.js';

export const SPOT = { x: 0.98, z: 2.15 };
const [DOOR, PACE] = [{ x: 6.6, z: 2.35 }, 3.3]; // where he comes in, and how fast he walks (units a second)
const READS = 0.35; // so long after he has come to stand the first paragraph is there
const CASE = { w: 0.6, h: 0.42, d: 0.17 };
const BESIDE = [-0.62, 0.05]; // the case, on the floor
/** They come for him; have him; have him off the floor; out of the picture; and are back where they were. */
const [COME, HAVE, LIFT, OUT, BACK] = [0, 0.75, 1.0, 2.75, 4.7];
const LANDS = 0.55; // of their coming, before the last word breaks off
const GREY = { suit: '#9ba3b4', hair: '#6f788d', tie: '#5c6580' };

/** A parting, on hair (kit.js, LOCKS): a line of skin from the forehead to over the crown, on the one side. */
function parting(skin) {
  const [r, x] = [0.31 * 1.04, 0.44];
  const line = new THREE.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => {
    const a = mix(0.36, 2.0, i / 15);
    const across = r * Math.sqrt(1 - x * x);
    return v3(x * r * 1.02, 0.055 + 0.95 * across * Math.sin(a), -0.055 + 0.94 * across * Math.cos(a));
  }));
  const o = mesh(new THREE.TubeGeometry(line, 40, 0.0095, 8), skin);
  o.geometry.userData.asIs = true; // (no outline of its own)
  o.scale.setScalar(LARGE);
  return o;
}
export function briefcase() {
  const g = new THREE.Group();
  const [shell, dark] = [clay(GREY.tie), clay(INK.slate)];
  const body = slab(CASE.w, CASE.h, CASE.d, shell, { r: 0.05, bevel: 0.03 });
  body.position.y = CASE.h / 2;
  const seam = slab(CASE.w + 0.012, 0.022, CASE.d + 0.012, dark, { r: 0.01, bevel: 0.004 });
  seam.position.y = CASE.h * 0.66;
  const locks = [-0.17, 0.17].map((x) => { const o = slab(0.07, 0.06, 0.02, clay('#eef2fa'), { r: 0.014, bevel: 0.005 }); o.position.set(x, CASE.h * 0.66, CASE.d / 2 + 0.03); return o; });
  const grip = mesh(new THREE.TorusGeometry(0.09, 0.022, 10, 28, Math.PI), dark);
  grip.position.y = CASE.h;
  g.add(body, seam, ...locks, grip);
  return g;
}
const GRIP = CASE.h + 0.09;
function paper() {
  const g = new THREE.Group();
  g.add(slab(0.4, 0.54, 0.014, clay('#ffffff'), { r: 0.02, bevel: 0.004 }));
  // (On the side he reads: all of it covered with lines.)
  Array.from({ length: 11 }, (_, i) => {
    const o = slab(i % 4 === 3 ? 0.18 : 0.3, 0.014, 0.004, clay('#b9c2d4'), { r: 0.004, bevel: 0.001 });
    o.position.set(i % 4 === 3 ? 0.06 : 0, 0.2 - i * 0.04, -0.013);
    return g.add(o);
  });
  return g;
}

/** Him himself: he also sits in a room of the fork (scenes/fork-acts.js, `staff`). */
export function counsel() {
  const he = person({ tone: GREY.suit, hair: GREY.hair });
  he.parts.head.add(parting(he.parts.head.material));
  const tie = pill(0.045, 0.16, clay(GREY.tie));
  tie.scale.set(1, 1, 0.4);
  tie.position.set(0, 0.36, 0.29);
  tie.rotation.x = -0.28;
  he.parts.body.add(tie);
  // (A line takes the hue of what it is round, and calls a cool grey blue: his is the one grey there is.)
  const plain = clay('#a0a0a0');
  he.traverse((o) => { if (o.userData.line) o.userData.line = plain; });
  return he;
}

export function lawyer() {
  const he = counsel();
  const [box, sheet] = [briefcase(), paper()];
  const group = new THREE.Group();
  group.add(he, box, sheet);
  group.visible = false;
  const spot = v3();
  let [is, k, called, still] = ['off', 0, false, 0]; // off, comes, reads, leaves, taken; and for how long
  let [x, z, fromX] = [DOOR.x, DOOR.z, DOOR.x];
  let read = 0;
  const to = (what) => { [is, k, fromX] = [what, 0, x]; };
  const E = () => (is === 'taken' ? k : 0);

  const o = {
    group,
    off: () => is === 'off',
    here: () => is,
    reads: () => (is === 'comes' || is === 'reads' || (is === 'taken' && k < OUT) ? read : null),
    wants(on) {
      if (on === called) return;
      called = on;
      if (on && (is === 'off' || is === 'leaves')) { read = 0; to('comes'); }
      if (!on && (is === 'comes' || is === 'reads')) to('leaves');
    },
    clears() { [is, called, still, x] = ['off', false, 0, DOOR.x]; group.visible = false; },
    goes(dt) {
      k += dt;
      if (is === 'comes') {
        const takes = Math.abs(fromX - SPOT.x) / PACE;
        x = mix(fromX, SPOT.x, Math.min(k / takes, 1));
        if (k > takes + READS) to('reads');
      } else if (is === 'reads') {
        read += dt;
        if (read > BREAKS - LANDS) to('taken');
      } else if (is === 'taken') {
        read = Math.min(read + dt, BREAKS);
        x = mix(SPOT.x, DOOR.x + 0.8, seg(k, LIFT, OUT, (v) => v * v * (2 - v)));
        if (k > BACK) to('off');
      } else if (is === 'leaves') {
        x = mix(fromX, DOOR.x, clamp((k - PACKS) / (Math.abs(DOOR.x - fromX) / (PACE * 1.15))));
        if (x >= DOOR.x) to('off');
      }
      z = mix(DOOR.z, SPOT.z, clamp((DOOR.x - x) / 3));
      const holds = is === 'comes' || is === 'reads' || is === 'taken' || (is === 'leaves' && k < PACKS + 0.4);
      still += clamp((holds ? 1 : 0) - still, -dt * 3, dt * 9);
      return still;
    },
    shows(clock, there, size) {
      group.visible = is !== 'off' && size > 0.01;
      if (!group.visible) return;
      const e = E();
      const walks = is === 'comes' && x > SPOT.x + 0.02 ? 1 : is === 'leaves' && k > PACKS && x < DOOR.x ? 1 : 0;
      const stride = Math.sin(x * 9.5);
      const off = is === 'taken' ? seg(e, HAVE - 0.05, LIFT, ease.out) : 0; // his feet
      const packs = is === 'leaves' ? seg(k, 0, PACKS) : 0;
      const arrived = is === 'comes' ? seg(x, SPOT.x + 0.7, SPOT.x) : 1;
      const turn = is === 'comes' ? mix(-1.45, 0.08, arrived) : is === 'leaves' ? mix(0.08, 1.5, seg(k, PACKS - 0.25, PACKS)) : 0.08;
      const kicks = off * Math.sin(e * 17);
      const s = {
        x: x + there, z, y: 0.045 * Math.abs(stride) * walks + 0.2 * off, turn, size,
        tall: 1 + 0.02 * stride * walks + 0.12 * span(e, HAVE - 0.1, HAVE + 0.05, HAVE + 0.2, LIFT + 0.2), lean: 0.06 * walks - 0.1 * off, roll: 0.035 * stride * walks + 0.09 * kicks,
        // He reads; and once per paragraph he looks up: at you.
        look: is === 'reads' ? 0.1 * Math.sin(read * 0.9) : is === 'taken' ? 0.35 * Math.sin(e * 9) * off : 0,
        down: is === 'taken' ? mix(0.35, -0.25, off) : is === 'leaves' ? 0.05 : 0.42 - 0.5 * looksUp(read, is),
      };
      // His case: in his hand, or exactly beside him.
      const down = is === 'comes' ? seg(arrived, 0.75, 1) : is === 'reads' ? 1 : is === 'taken' ? 1 - seg(e, HAVE, LIFT) : 1 - seg(k, 0.12, PACKS - 0.2);
      from(s, [-0.5, 0.86, 0.02], spot);
      box.position.set(mix(spot.x, x + there + BESIDE[0], down), mix(spot.y - GRIP, 0, down), mix(spot.z, z + BESIDE[1], down));
      box.rotation.set(0, mix(turn + Math.PI / 2, 0.08, down), 0.12 * stride * walks);
      grow(box, size);
      spot.copy(box.position);
      spot.y += GRIP;
      const has = grasp(s, spot.toArray());
      const l = hold(has, [[is === 'reads' || is === 'comes' ? seg(down, 0.99, 1) * (is === 'reads' ? seg(read, 0, 0.35) : 0) : 0, [-0.21, 0.72, 0.5]]]);
      // And his paper: before him, a little to the side, so that one sees who reads it.
      const at = [0.3, 0.94, 0.52];
      const inHand = [0.44 + 0.1 * kicks, 0.8 + 0.03 * kicks, 0.46];
      stands(he, { ...s, l, r: hold(EASY.r, [[1 - packs, inHand]]) }, clock, 5);
      from(s, [at[0] - 0.02 + 0.1 * kicks, at[1] + 0.03 * kicks, at[2]], sheet.position);
      sheet.rotation.set(-0.5, turn + 0.05, 0.05 + 0.25 * kicks, 'YXZ');
      grow(sheet, size * (1 - seg(k, 0.02, 0.26) * (is === 'leaves' ? 1 : 0)));
    },
    /** `i`: 0 the one on his left side as we see it from there (the nurse, on our right), 1 the other, who goes round behind him. */
    moves(i, how) {
      const e = E();
      if (is !== 'taken') return how;
      const side = i ? -0.74 : 0.76;
      const comes = seg(e, COME + 0.06 * i, HAVE);
      const back = seg(e, OUT + 0.15 + 0.12 * i, BACK - 0.1 * (1 - i), ease.sine);
      const k_ = comes * (1 - back);
      const round = i ? Math.sin(Math.PI * comes) * (1 - seg(e, HAVE, HAVE + 0.01)) : 0;
      const hop = Math.abs(Math.sin(comes * Math.PI * (i ? 3 : 2))) * 0.12 * (comes < 1 ? 1 : 0);
      const runs = seg(e, LIFT, LIFT + 0.2) * (back < 1 ? 1 : 0);
      const steps = Math.sin(e * 15 + i * 2) * runs;
      const s = {
        ...how,
        x: mix(how.x, x + side, k_), z: mix(how.z, z - (i ? 0.02 : 0.08), k_) - 1.15 * round, y: (how.y ?? 0) + hop + 0.05 * Math.abs(steps),
        // To him; then all three to the right; and back to where they were.
        turn: [[0, how.turn], [COME + 0.15, i ? -1.5 : -1.5], [HAVE - 0.08, i ? 0.9 : -0.8], [LIFT, i ? 1.35 : 1.35], [OUT, 1.45], [OUT + 0.3, -1.45], [BACK - 0.35, -1.45], [BACK, how.turn]].reduce((a, [s_, v], n, all) => (n && e >= all[n - 1][0] ? mix(all[n - 1][1], v, seg(e, all[n - 1][0], s_)) : a), how.turn),
        look: mix(how.look, 0, seg(e, 0, 0.2) * (1 - seg(e, BACK - 0.2, BACK))), down: mix(how.down ?? 0, 0.08, k_), lean: mix(how.lean ?? 0, 0.32, k_ * seg(e, HAVE, LIFT)), roll: (how.roll ?? 0) + 0.05 * steps, tall: mix(how.tall ?? 1, 1.03, k_), tilt: mix(how.tilt ?? 0, 0, k_),
      };
      // The hands: on his arms. Once he is out they dust them.
      const on = span(e, HAVE - 0.18, HAVE, OUT - 0.1, OUT + 0.1);
      const dusts = span(e, OUT + 0.7, OUT + 0.85, BACK - 0.5, BACK - 0.3);
      const hand = (hx) => grasp(s, [x + (i ? -0.33 : 0.33), 0.62 + 0.2 * seg(e, HAVE, LIFT), z + 0.12 - 0.2 * hx]);
      const mine = (hx, was) => hold(was, [[seg(e, 0, 0.2) * (1 - seg(e, BACK - 0.2, BACK)), [hx * 0.4, 0.55, 0.12 + 0.2 * hx * steps]], [on, hand(hx)], [dusts, [hx * 0.07, 0.8 + 0.08 * hx * Math.sin(e * 13), 0.46]]]);
      return { ...s, l: mine(-1, how.l), r: mine(1, how.r) };
    },
  };
  return o;
}
const PACKS = 0.75;
/** Up from the paper: twice, at whoever called him. */
const looksUp = (t, is) => (is !== 'reads' ? 0 : Math.max(span(t, 5.2, 5.4, 6.6, 6.8), span(t, 11.6, 11.8, 12.9, 13.1), span(t, 25, 25.2, 26.6, 26.8)));
