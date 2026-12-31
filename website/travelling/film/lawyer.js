/**
 * lawyer.js: he comes when somebody points at "(not affiliated)" (scenes/offer.js, disclaimer.js; the owner, SIXTEEN-SLIDES.md, slide 3).
 *
 *   const he = lawyer()
 *   he.wants(true | false)             somebody points at it; not any more
 *   he.goes(dt)                        and on it goes; gives how still the others are, 0..1
 *   he.shows(clock, there, size, close)  him, his case, his paper; `close`: where the lens is (stage.js)
 *   he.jolts()                         how high the others jump when his case lands
 *   he.moves(i, how)                   what one of those two does then, on top of `how` they stood
 *   he.reads()                         the second of his small print he is at, or null
 *   he.off()                           nobody has called him
 *
 * "He's a gag. He should be out in front in the face of the camera"; "up and close to the screen, showing he's clearly not part of the play"; "and while hovering he must already peek around the
 * edge of the screen" (the owner, 2026-12-31). He is as dry as can be, and nothing round him is. The moment somebody points at it a very large head comes round the edge of the picture, right
 * before the lens. Yes? He steps in, slams his case down on the bottom edge (everybody jumps), and the play pales behind him (`veil`): he stands on our side of it. He knocks on the glass, and
 * reads (it is what the brand may be named for: "now it's a parody"), nodding along with every word, and does what each paragraph says with the least a man can do. He gets as far as the name Neoflix: then two of them have him by the arms.
 * A moment later a hand comes back for his case. Somebody points elsewhere sooner: he pulls his head back; or he stops, looks, and goes down behind his case, like a lift.
 */
import * as THREE from 'three';
import { HEAD, INK, LARGE, ROLE, clamp, clay, ease, grow, mesh, mix, person, pill, seg, slab, span, v3 } from './kit.js';
import { grasp, hold } from './acting.js';
import { EASY, from, stands } from './scenes/troupe.js';
import { spectacles } from './spectacles.js';
import { STAGE } from '../world.js';
import { BREAKS, STARTS, WORDS, spotIn } from './disclaimer.js';

/** He comes: round the edge; he has seen who it is; he steps in, his case up; and down. He knocks on the glass, twice. Then he reads. */
const [PEEKS, STEPS, UP, SLAM, STANDS, READS] = [0.26, 0.95, 1.2, 1.36, 1.42, 2.5];
const HIDES = 0.24; // pointed elsewhere before he had stepped in
const CASE = { w: 0.6, h: 0.36, d: 0.17, before: 0.42, large: 1.15 }; // `before`: him, on the edge of the picture (that much of the way to the lens, so that he can lean to the glass over it); as `large` as it looks beside him
/** They come for him; have him; out of the picture; the hand for his case; and are back where they were. */
const [HAVE, LIFT, OUT, FETCH, TAKEN, BACK] = [0.7, 0.92, 1.75, 2.15, 2.75, 4.9];
const SINKS = [0.3, 0.85, 1.15]; // somebody pointed elsewhere: he has seen it; he is gone; and his case
const HURRIES = 2.6; // when he has to begin anew he comes in as he did, but so many times as fast
const [KEEPS, RISES] = [7, 0.55]; // called back within so many seconds he goes on where he was (the owner, 2026-12-31): up again, his case first
const DOWN = 1.75; // so far under it he is not in the picture
const GREY = { suit: '#9ba3b4', hair: '#6f788d', tie: '#5c6580', line: '#7f88a0' };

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
  // (All of it covered with lines.)
  Array.from({ length: 11 }, (_, i) => {
    const o = slab(i % 4 === 3 ? 0.18 : 0.3, 0.014, 0.004, clay('#b9c2d4'), { r: 0.004, bevel: 0.001 });
    o.position.set(i % 4 === 3 ? 0.06 : 0, 0.2 - i * 0.04, -0.013);
    const back = o.clone(); // (and the other side as well)
    back.position.z = 0.013;
    return g.add(o, back);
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
  he.specs = spectacles();
  he.parts.head.add(he.specs);
  // (The line round him is of the slate he is of. A plain grey one looked brown, between all this blue: "outlines should fit his fill colour", the owner.)
  const slate = clay(GREY.line).clone();
  slate.userData.calm = 0.6; // (or it is as blue as the rest of them)
  he.traverse((o) => { if (o.userData.line) o.userData.line = slate; });
  return he;
}

/** How far he is into a word, 0..1..0; a long one is more. */
const nods = (t) => {
  const w = WORDS.findLast((one) => t >= one.at);
  return w ? Math.sin(Math.PI * clamp((t - w.at) / (w.takes + 0.13))) * clamp(0.3 + w.letters / 12) : 0;
};
const { out: quick } = ease;
/** When he pushes his glasses up: after the knocking; when he has found his reasonable point; when it is about their heads; before he says why he is here. In seconds of his reading. */
const PUSHES = [-0.12, STARTS[1] + 4.7, STARTS[4] + 2.05, STARTS[7] + 0.12, STARTS[8] + 1.5];
const pushed = (t) => {
  const at = PUSHES.findLast((one) => t >= one) ?? -9;
  const next = Math.max(...PUSHES.map((one) => span(t, one - 0.2, one - 0.06, one + 0.12, one + 0.28)));
  return { hand: next, k: Math.max(1 - seg(t, at, at + 0.1), seg(t, at + 0.5, at + 4.2, ease.in)), up: clamp((t - at - 0.08) / 0.3) };
};
/** What he does with what he reads. `near`: to the lens, 1 is with his forehead against it. Hands as in EASY; the sheet is in his right one. */
function reading(t) {
  /** From second `a` of paragraph `n` to second `c` of it, and it takes him `s` seconds. */
  const during = (n, a, c, s = 0.16) => span(t, STARTS[n] + a, STARTS[n] + a + s, STARTS[n] + c, STARTS[n] + c + s);
  const brow = during(1, 0.95, 4.3);
  const hair = seg(t, STARTS[1] + 2.5, STARTS[1] + 2.75);
  const point = seg(t, STARTS[1] + 2.9, STARTS[1] + 3.2); // (a reasonable one)
  // “Your”: anybody out there; no, nobody; a resemblance? He comes closer to see, looks from the one to the other, and waves it away.
  const anybody = during(2, 0.1, 1.1, 0.24);
  const nobody = during(2, 1.15, 2.45, 0.2);
  const alike = during(2, 2.75, 4.15, 0.24);
  const never = during(2, 4.35, 5.7);
  const since = t - STARTS[2];
  const shakes = Math.sin(since * 17) * Math.max(nobody, never);
  const so = during(3, 0.62, 1.02); // one finger up; and then: neither this, nor that, nor what might follow
  const nor = during(3, 1.18, 3.2);
  const scale = during(4, 0.2, 2.0);
  const bubbles = during(5, 0.1, 1.9);
  const floor = during(6, 0.1, 1.05);
  const why = during(7, 0.3, 2.4, 0.3);
  const force = during(8, 0.1, 1.9);
  const name = during(9, 0.0, 9);
  const tap = Math.max(...[0.35, 0.6].map((at) => span(t, STARTS[8] + at, STARTS[8] + at + 0.07, STARTS[8] + at + 0.08, STARTS[8] + at + 0.18)));
  const eyes = Math.max(alike, never, nobody, 0.8 * anybody, why, name, 0.8 * force, during(1, 3.3, 4.5)); // up from his paper, at you
  return {
    near: 0.2 + 0.2 * nobody + 0.46 * alike + 0.36 * why + 0.12 * name - 0.12 * scale,
    down: mix(0.2, -0.16, eyes) - 0.75 * bubbles * (1 - eyes) + 0.4 * floor,
    look: 1.35 * scale + anybody * mix(0.6, -0.6, seg(since, 0.2, 1.1)) + 0.14 * shakes - 0.3 * bubbles + 0.08 * Math.sin(t * 0.8),
    lean: 0.5 * floor + 0.14 * alike,
    tilt: 0.14 * why + alike * mix(-0.2, 0.2, seg(since, 3.75, 4.15)),
    l: [
      [brow, [mix(-0.1, -0.02, hair), mix(mix(1.36, 1.62, hair), 1.78, point), mix(mix(0.5, 0.34, hair), 0.1, point)]],
      [anybody, [mix(-0.2, -0.72, seg(since, 0.2, 1.1)), 1.12, 0.7]],
      [nobody, [-0.44 + 0.09 * shakes, 1.12, 0.9]],
      [alike, [mix(-0.62, -0.42, seg(since, 3.75, 4.15)), 1.1, mix(0.6, 1.05, seg(since, 3.75, 4.15))]],
      [never, [-0.44 + 0.12 * shakes, 0.98, 0.8]],
      [so, [-0.46, 1.34, 0.75]],
      [nor, [-0.42 + 0.2 * Math.sin((t - STARTS[3]) * 6.4), 0.92, 0.7]],
      [scale, [-0.52, 1.24, 0.2]],
      [floor, [-0.3, 0.5, 0.6]],
      [force, [-0.12, 0.8, 0.52]],
      [name, [-0.4, 1.3, 0.42]],
    ],
    sheet: { y: -0.16 * alike - 0.2 * why - 0.1 * tap, down: 0.35 * alike + 0.3 * why },
  };
}

export function lawyer() {
  const he = counsel();
  const [box, sheet] = [briefcase(), paper()];
  const group = new THREE.Group();
  const other = person({ tone: ROLE.nurse }).parts.left; // the hand that comes back for his case
  other.removeFromParent();
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#e4ebf6', transparent: true, opacity: 0, depthWrite: false }));
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), veil.material); // and the floor on this side of it
  carpet.rotation.x = -Math.PI / 2;
  veil.add(carpet);
  group.add(he, box, sheet, other, veil);
  group.visible = false;
  const spot = v3();
  let [is, k, called, still] = ['off', 0, false, 0]; // off, comes, reads, leaves, returns, taken; and for how long
  let read = 0;
  let [pales, beat] = [0, 0]; // the play behind him; and how long this picture takes
  let [peeks, steps, hides] = [0, 0, false]; // how far his head is round the edge; how far he has stepped in; and that he goes as he came
  let [deep, was] = [0, 0]; // 1: under the edge of the picture; and how far he was when he last turned round
  let before = false; // whether he has been here since one came to this slide: then he is in at once
  let [stood, gone] = [false, 0]; // whether he has stood there, so that he has somewhere to go on from; and how long nobody has pointed at it
  let [at, boxed, low] = [null, 0, 0]; // where he is, before the lens; how high his case was when he last turned round; and how high it is
  const to = (what) => { [is, k, boxed] = [what, 0, low]; };
  const begins = () => { [read, at, peeks, steps, deep, was, boxed, hides, stood] = [0, null, 0, 0, 0, 0, 0, false, false]; to('comes'); };
  const comes = () => {
    if (!stood || gone > KEEPS) { begins(); return; }
    if (is === 'off') at = null; // (the window may be another by now)
    was = deep;
    to('returns');
  };
  /** On the line from the lens through him, that much nearer to it: he is larger, and in the same place of the picture. */
  const nearer = (n) => {
    const by = clamp(n, -1, 1) * 0.42 * clamp(at.far / 4.6, 0.6, 1);
    return { x: mix(at.x, at.eye.x, by), y: mix(at.y, at.eye.y, by) - HEAD.y, z: mix(at.z, at.eye.z, by) };
  };

  return {
    group,
    off: () => is === 'off',
    here: () => is,
    reads: () => (is === 'reads' || (is === 'returns' && k > RISES * 0.6) || (is === 'taken' && k < OUT) ? read : null),
    jolts: () => (is === 'comes' ? 0.2 * Math.sin(Math.PI * seg(k, SLAM, SLAM + 0.3, (v) => v)) : 0),
    pales: () => pales, // how far the rest has gone pale for him
    wants(on) {
      if (on === called) return;
      called = on;
      if (on && (is === 'off' || (is === 'leaves' && stood))) comes();
      if (!on) gone = 0;
      if (!on && (is === 'comes' || is === 'reads' || is === 'returns')) { [hides, was] = [steps === 0, deep]; to('leaves'); }
    },
    clears() { [is, called, still, at, boxed, deep, pales, stood, before] = ['off', false, 0, null, 0, 0, 0, false, false]; group.visible = false; },
    goes(dt) {
      [k, beat] = [k + dt * (is === 'comes' && before ? HURRIES : 1), dt];
      if (!called) gone += dt;
      if (is === 'comes' && k > SLAM) stood = true;
      if (is === 'comes' && k > READS) { before = true; to('reads'); }
      else if (is === 'returns' && k > RISES) to('reads');
      else if (is === 'reads') {
        read += dt;
        if (read > BREAKS - HAVE) to('taken');
      } else if (is === 'taken') {
        read = Math.min(read + dt, BREAKS);
        stood = false; // (he has said it)
        if (k > BACK) to('off');
      } else if (is === 'leaves' && k > (hides ? HIDES : SINKS[2])) {
        to('off');
        if (called) begins(); // (called back while he was going)
      }
      // (They have jumped before they are still.)
      const holds = (is === 'comes' && k > SLAM) || is === 'reads' || is === 'returns' || is === 'taken' || (is === 'leaves' && !hides && k < SINKS[1]);
      still += clamp((holds ? 1 : 0) - still, -dt * 3, dt * 9);
      return still;
    },
    shows(clock, there, size, close) {
      group.visible = is !== 'off' && size > 0.01 && !!close;
      if (!group.visible) return;
      if (!at) {
        at = close(spotIn);
        at.edge = close((w, h) => ({ ...spotIn(w, h), x: 1 })).x - there;
        at.x -= there;
        at.eye.x -= there;
      }
      const e = is === 'taken' ? k : 0;
      const off = seg(e, HAVE - 0.05, LIFT, quick); // his feet
      const drags = seg(e, LIFT, OUT, (v) => v * v * (2 - v));
      const kicks = off * Math.sin(e * 17);
      if (is === 'comes') [peeks, steps] = [Math.max(peeks, seg(k, 0, PEEKS, ease.land)), seg(k, STEPS, SLAM)];
      if (is === 'leaves' && hides) peeks = Math.min(peeks, 1 - seg(k, 0, HIDES, ease.in));
      if (is === 'leaves' && !hides) deep = Math.max(was, seg(k, SINKS[0], SINKS[1], (v) => v)); // slowly, evenly: a lift
      if (is === 'returns') deep = was * (1 - seg(k, 0.08, RISES, quick));
      if (is === 'reads') deep = 0;
      const round = 1 - steps; // still round the edge
      const eyes = is === 'comes' ? span(k, 0.34, 0.44, 0.62, 0.72) * round : 0; // at who points there; and at us
      const stops = is === 'comes' ? span(k, SLAM - 0.02, SLAM + 0.05, SLAM + 0.06, SLAM + 0.22) : 0;
      const hops = Math.sin(Math.PI * steps) * 0.16;
      // And before he begins: knock, knock. (Is this on?)
      const peers = is === 'comes' ? span(k, STANDS + 0.18, STANDS + 0.34, READS - 0.2, READS) : 0;
      const knocks = is === 'comes' ? span(k, STANDS + 0.2, STANDS + 0.36, READS - 0.32, READS - 0.14) : 0;
      const knock = is === 'comes' ? Math.max(...[0.46, 0.68].map((s_) => span(k, STANDS + s_ - 0.09, STANDS + s_, STANDS + s_ + 0.03, STANDS + s_ + 0.12))) : 0;
      // The play is behind him, and pales. (Who comes to get him comes out of it.)
      pales = clamp(pales + clamp((is === 'comes' && k > SLAM) || is === 'reads' || is === 'returns' || (is === 'leaves' && !hides && k < SINKS[0]) ? 1 : -1, -1, 1) * beat * 2.2);
      veil.material.opacity = 0.62 * pales * size;
      veil.visible = pales > 0;
      veil.position.set(mix(at.eye.x, at.x, 1 + 0.75 / at.far) + there, mix(at.eye.y, at.y, 1 + 0.75 / at.far), mix(at.eye.z, at.z, 1 + 0.75 / at.far));
      carpet.position.set(0, 0.013 - veil.position.y, 15);
      const does = reading(is === 'comes' ? 0 : read);
      const specs = pushed(is === 'comes' ? k - READS : read);
      he.specs.slides(is === 'comes' && k < READS - 0.12 ? 1 : specs.k, is === 'leaves' ? 0 : specs.up);
      const word = is === 'reads' || (is === 'taken' && read < BREAKS) ? nods(read) : 0;
      const begun = is === 'comes' ? 0 : 1;
      const near = mix(0.2, does.near, begun * (1 - off)) + 0.42 * peers;
      const p = nearer(near);
      const toUs = Math.atan2(at.eye.x - p.x, at.eye.z - p.z);
      // (Low in the picture one looks down on him, and his face was behind his case: he looks up as far.)
      const upTo = Math.atan2(at.eye.y - p.y - HEAD.y, Math.hypot(at.eye.x - p.x, at.eye.z - p.z));
      const seen = is === 'leaves' ? seg(k, 0, 0.14) : 0;
      const s = {
        x: mix(p.x, at.edge + 0.42 + 0.95 * (1 - peeks), round) + there + drags * 4.6, y: p.y - DOWN * deep + 0.16 * off + hops - 0.02 * stops - 0.014 * word, z: p.z,
        turn: toUs + 0.25 * drags, size, tall: 1 - 0.05 * stops + 0.1 * span(e, HAVE - 0.1, HAVE + 0.05, HAVE + 0.2, LIFT + 0.2),
        lean: mix(does.lean, 0, 1 - begun) - 0.15 * off, roll: 0.07 * kicks - 0.16 * drags + 0.4 * round * peeks,
        look: mix(does.look * begun, 0, Math.max(off, seen)) - 0.5 * drags - 0.7 * eyes,
        down: mix(mix(-0.1, does.down, begun), -0.1, Math.max(off, seen)) - 0.85 * upTo * (1 - round) + 0.17 * word, tilt: does.tilt * begun,
      };
      // ── his case, on the edge of the picture: slammed down; what he stands behind ──
      const front = 1 - CASE.before;
      const edge = { x: mix(at.eye.x, at.x, front), y: mix(at.eye.y, at.foot, front), z: mix(at.eye.z, at.z, front) };
      const big = CASE.large * front;
      const down = -(CASE.h + 0.25) * big;
      const comes = k < UP ? mix(down, 0.4 * big, seg(k, STEPS - 0.05, UP, quick)) : mix(0.4 * big, 0, seg(k, UP, SLAM, ease.in));
      const lands = is === 'comes' ? span(k, SLAM - 0.01, SLAM + 0.03, SLAM + 0.05, SLAM + 0.24) : 0;
      const fetched = seg(e, TAKEN - 0.22, TAKEN, ease.in);
      const y = is === 'comes' ? comes : is === 'leaves' ? hides ? down : mix(boxed, down, seg(k, SINKS[1] - 0.05, SINKS[2], ease.in)) : is === 'returns' ? mix(boxed, 0, seg(k, 0, RISES * 0.6, ease.land)) : 0;
      low = y;
      box.position.set(edge.x + there + 1.1 * (is === 'comes' ? 1 - seg(k, STEPS - 0.05, SLAM) : 0) + fetched * 3.6, edge.y + y + 0.14 * span(e, TAKEN - 0.3, TAKEN - 0.18, TAKEN, TAKEN + 1), edge.z);
      box.rotation.set(0, 0.1 + toUs, 0.14 * (is === 'comes' ? 1 - seg(k, UP, SLAM) : 0) - 0.2 * fetched);
      grow(box, size, big);
      box.scale.y *= 1 - 0.16 * lands;
      box.scale.x *= 1 + 0.08 * lands;
      const reaches = is === 'taken' ? seg(e, FETCH, TAKEN - 0.26, quick) : 0;
      grow(other, reaches && fetched < 1 ? size * big * 1.1 : 0);
      other.position.set(box.position.x + 3 * (1 - reaches), box.position.y + GRIP * big + 0.25 * Math.sin(Math.PI * reaches), box.position.z);
      // ── his hands: on his case, until it says something else; and his paper beside his face, so that one sees who reads it ──
      spot.copy(box.position);
      // (By the grip as long as it is in the air; and then at its side, or it would be before his glasses.)
      const rests = is === 'comes' ? seg(k, SLAM + 0.05, SLAM + 0.25) : 1;
      spot.y += mix(GRIP, CASE.h * 0.62, rests) * big;
      spot.x -= 0.36 * big * rests;
      const has = grasp(s, spot.toArray());
      // (Round the edge it holds on to that.)
      const l = hold(steps === 0 ? grasp(s, [mix(at.edge, at.eye.x, 0.36 / at.far) + there - 0.03 + 0.6 * (1 - peeks), p.y + HEAD.y - 0.62, p.z + 0.3]) : has, [[knocks, [-0.44, 1.12, 0.92 + 0.34 * knock]], ...(begun ? does.l.map(([a, where]) => [a * (1 - off) * (1 - deep), where]) : []), [is === 'leaves' || is === 'taken' ? 0 : specs.hand, [-0.03, 1.27 - 0.05 * specs.k, 0.7]], [off, [-0.5 - 0.1 * kicks, 0.9 + 0.1 * kicks, 0.3]]]);
      const up = is === 'comes' ? seg(k, SLAM, SLAM + 0.16, quick) : 1;
      const at_ = [0.5 + 0.08 * kicks, 0.84 + does.sheet.y * begun * (1 - off) + 0.05 * kicks - 0.5 * (1 - up) - 0.02 * word, 0.6];
      stands(he, { ...s, l, r: at_ }, clock, 5);
      // (Where his case stands on the words, he went on under it, through them. From the slam until he is lifted there is nothing of him below it.)
      he.visible = !STAGE.upright || deep < 0.6; // (behind his case by then)
      he.parts.body.visible = !STAGE.upright || !((is === 'comes' && k > SLAM) || is === 'reads' || is === 'returns' || is === 'leaves' || (is === 'taken' && k < LIFT));
      from(s, [at_[0] + 0.02, at_[1] + 0.2, at_[2] + 0.02], sheet.position);
      sheet.rotation.set(-0.35 - does.sheet.down * begun, s.turn - 0.25, -0.06 + 0.25 * kicks, 'YXZ');
      grow(sheet, size);
    },
    /** `i`: 0 the one on our right, 1 the other, who goes round behind him. */
    moves(i, how) {
      if (is !== 'taken' || !at) return how;
      const e = k;
      const side = i ? -0.78 : 0.78;
      const p = nearer(0.2);
      const comes = seg(e, 0.05 * i, HAVE, ease.sine);
      const drags = seg(e, LIFT, OUT, (v) => v * v * (2 - v));
      const steps = Math.sin(e * 15 + i * 2);
      const home = e >= OUT + 0.05;
      const back = seg(e, OUT + 0.7 + 0.15 * i, BACK - 0.1 * (1 - i), ease.sine);
      const runs = home ? (back > 0 && back < 1 ? 1 : 0) : comes < 1 || drags > 0 ? 1 : 0;
      const turned = home ? mix(-1.45, how.turn, seg(e, BACK - 0.4, BACK)) : mix(mix(mix(how.turn, 0, seg(e, 0, 0.12)), i ? 0.75 : -0.75, seg(e, HAVE - 0.22, HAVE)), i ? 1.1 : 0.9, seg(e, LIFT, LIFT + 0.2));
      const s = {
        ...how,
        ...(home
          ? { x: mix(8.5 + 0.9 * i, how.x, back), z: how.z, y: how.y ?? 0 }
          // Straight at the lens. (As near as he is one stands higher than the floor: by then that is out of the picture.)
          : { x: mix(how.x, p.x + side, comes) + drags * 4.6, z: mix(how.z, p.z - (i ? 0.06 : 0.02), comes), y: mix(how.y ?? 0, p.y - 0.04, seg(comes, 0.55, 1, ease.sine)) }),
        turn: turned, look: home ? mix(0, how.look, seg(e, BACK - 0.2, BACK)) : 0, down: home ? how.down ?? 0 : 0.08, lean: 0.35 * (home ? runs * (1 - back) : 1), tall: mix(1, how.tall ?? 1, home ? back : 0), tilt: home ? (how.tilt ?? 0) * back : 0,
      };
      s.y += 0.09 * Math.abs(steps) * runs;
      s.roll = (how.roll ?? 0) + 0.06 * steps * runs;
      // The hands: on his arms.
      const on = home ? 0 : seg(e, HAVE - 0.16, HAVE);
      const arm = (hx) => grasp(s, [p.x + drags * 4.6 + side * 0.44, p.y + 0.62 + 0.16 * hx, p.z + 0.24]);
      const swings = (hx) => [hx * 0.4, 0.6, 0.12 + 0.24 * hx * steps];
      const mine = (hx, was) => hold(was, [[home ? 1 - seg(e, BACK - 0.3, BACK) : seg(e, 0, 0.15), swings(hx)], [on, arm(hx)]]);
      return { ...s, l: mine(-1, how.l), r: mine(1, how.r) };
    },
  };
}
