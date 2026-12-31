/**
 * lawyer.js: he comes when somebody points at "(not affiliated)" (scenes/offer.js, disclaimer.js; the owner, SIXTEEN-SLIDES.md, slide 3).
 *
 *   const he = lawyer()
 *   he.wants(true | false)             somebody points at it; not any more
 *   he.goes(dt)                        and on it goes; gives how still the others are, 0..1
 *   he.shows(clock, there, size, close)  him, his case, his paper; `close`: where the lens is (stage.js)
 *   he.jolts()                         how high the others jump when his case lands
 *   he.moves(i, how)                   what one of those two does meanwhile, on top of `how` they stood
 *   he.hushes()                        how far the footage makes room for him, 0..1
 *   he.reads()                         the second of his small print he is at, or null
 *   he.off()                           nobody has called him
 *
 * "He's a gag. He should be out in front in the face of the camera"; "up and close to the screen, showing he's clearly not part of the play"; "and while hovering he must already peek around the
 * edge of the screen" (the owner, 2026-12-31). He is as dry as can be, and nothing round him is. The moment somebody points at it a very large head comes round the edge of the picture, right
 * before the lens. Yes? He steps in, slams his case down on the bottom edge (everybody jumps), and the play pales behind him (`veil`): he stands on our side of it. He knocks on the glass, and
 * reads (it is what the brand may be named for: "now it's a parody"): very fast, and as if he were on a stage. "He should be more expressive in his animations like a shakespeare play" (the owner, 2026-12-31, LAWYER.md):
 * the small print of a camera, with a hand on his heart, his forehead, and up to heaven (`PLAYS`). What he reads from folds open and open, and piles up (smallprint.js).
 * Behind him the others notice that nobody is looking at them. Two of them come up from behind, take a leaf each to check, read it, and look at each other (`moves`). No.
 * He gets as far as the name Neoflix: then they have him by the arms, and his papers run after him. A moment later a hand comes back for his case. Somebody points elsewhere sooner: he pulls his head back; or he stops, looks, and goes down behind his case, like a lift, and they go home.
 */
import * as THREE from 'three';
import { HEAD, INK, LARGE, ROLE, clamp, clay, ease, grow, mesh, mix, person, pill, seg, slab, span, v3 } from './kit.js';
import { grasp, hold, poses } from './acting.js';
import { BESIDE } from './company.js';
import { EASY, from, stands, toward } from './scenes/troupe.js';
import { leaf, smallprint } from './smallprint.js';
import { spectacles } from './spectacles.js';
import { STAGE } from '../world.js';
import { AT, BREAKS, STARTS, spotIn } from './disclaimer.js';

/** He comes: round the edge; he has seen who it is; he steps in, his case up; and down. He knocks on the glass, twice. Then he reads. */
const [PEEKS, STEPS, UP, SLAM, STANDS, READS] = [0.26, 0.95, 1.2, 1.36, 1.42, 2.15];
const HIDES = 0.24; // pointed elsewhere before he had stepped in
const CASE = { w: 0.6, h: 0.36, d: 0.17, before: 0.42, large: 1.15 }; // `before`: him, on the edge of the picture (that much of the way to the lens, so that he can lean to the glass over it); as `large` as it looks beside him
/** They come for him; have him; out of the picture; the hand for his case; and are back where they were. */
const [HAVE, LIFT, OUT, FETCH, TAKEN, BACK] = [0.34, 0.56, 1.4, 1.85, 2.45, 4.6];
const SINKS = [0.3, 0.85, 1.15]; // somebody pointed elsewhere: he has seen it; he is gone; and his case
const HURRIES = 2.6; // when he has to begin anew he comes in as he did, but so many times as fast
const [KEEPS, RISES] = [7, 0.55]; // called back within so many seconds he goes on where he was (the owner, 2026-12-31): up again, his case first
const DOWN = 1.75; // so far under it he is not in the picture
/** Where those two stand to read it: so many times as far as he is, so far beside the middle of his head and so far from each other, and so much lower (under what he says). */
const STANDS_AT = { wide: { near: 1.75, beside: 0.95, apart: 0.6, lower: 0.5 }, low: { near: 1.4, beside: 1.0, apart: 0.66, lower: 0.1 }, upright: { near: 1.7, beside: 0.62, apart: 0.44, lower: -0.2 } };
const PILE = 0.54; // his papers: so far beside the middle of his case
const VEILS = [1.3, 1.5, 1.7, 1.9, 2.1]; // so many times as far away as he is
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

const { out: quick } = ease;
/** When he begins with a paragraph, and how long he takes. */
const LASTS = STARTS.map((at, n) => (STARTS[n + 1] ?? BREAKS) - at);
/** What he does with what he reads: [paragraph, how far into it, how he stands, how he gets there]. `near`: to the lens, 1 is with his forehead against it. `x`: sideways. `low`: on his knees, or up.
 *  His papers are in his left hand, on our side of him (`p`), and are swung about; the other (`o`) is for the great gestures. Big, held for a moment, and on to the next. */
const PLAYS = poses([
  [-1, 0, { near: 0.2, x: 0, low: 0, down: 0.1, look: 0, lean: 0, tilt: 0, roll: 0, tall: 1, px: -0.62, py: 1.0, pz: 0.5, ox: 0.42, oy: 0.7, oz: 0.4 }],
  // Hear, hear! Up with it; a hand on his heart.
  [AT.mark, 0.02, { px: -0.6, py: 0.95, tall: 0.95 }], [AT.mark, 0.14, { px: -0.92, py: 1.62, pz: 0.35, down: -0.3, look: -0.18, roll: 0.1, tall: 1.07, ox: 0.1, oy: 0.76, oz: 0.6 }, quick], [AT.mark, 0.5, { px: -0.96, py: 1.58, down: -0.22, look: -0.3 }],
  [AT.mark, 0.62, { px: -0.75, py: 1.05, look: 0.28, down: 0.1, roll: -0.08, tall: 1, ox: 0.34, oy: 1.35, oz: 0.6 }, quick], [AT.mark, 0.96, { look: 0.34, down: 0.05, roll: -0.08 }],
  // Woe. The back of his hand to his forehead.
  [AT.forehead, 0.14, { ox: 0.08, oy: 1.62, oz: 0.42, down: -0.55, tilt: -0.3, look: -0.1, roll: -0.12, near: 0.12, px: -0.8, py: 0.72, pz: 0.4 }, quick], [AT.forehead, 0.7, { ox: 0.08, oy: 1.62, tilt: -0.34, down: -0.6 }], [AT.forehead, 0.95, { oy: 1.8, ox: 0.24, tilt: -0.2, down: -0.3 }],
  // The floor. He bows to it.
  [AT.floor, 0.4, { down: 0.75, lean: 0.7, tilt: 0, roll: 0.1, look: -0.2, ox: 0.3, oy: 0.55, oz: 0.75, px: -0.95, py: 0.95, near: 0.3 }, quick], [AT.floor, 0.8, { down: 0.75, lean: 0.7 }],
  // You! No: nobody in particular. He turns away from you, and it hurts him.
  [AT.your, 0.08, { down: -0.12, lean: 0.2, near: 0.55, look: 0, roll: 0, ox: 0.1, oy: 0.98, oz: 1.05, px: -0.8, py: 1.2, pz: 0.45 }, quick], [AT.your, 0.2, { near: 0.6, tilt: 0.12 }],
  [AT.your, 0.27, { look: 0.42, tilt: 0 }], [AT.your, 0.34, { look: -0.42 }], [AT.your, 0.41, { look: 0.34, near: 0.5 }], [AT.your, 0.48, { look: 0 }],
  [AT.your, 0.6, { near: 0.1, look: -0.95, down: -0.35, tilt: 0.16, roll: 0.14, ox: 0.06, oy: 0.8, oz: 0.62, px: -1.0, py: 1.5, pz: 0.25, lean: -0.2 }, quick], [AT.your, 0.86, { look: -1.0, down: -0.42 }], [AT.your, 0.97, { look: -0.6, py: 1.4 }],
  // So! A finger up; and with it he sweeps away all that might follow.
  [AT.so, 0.1, { look: 0, down: -0.15, roll: -0.05, tilt: 0, lean: 0.1, near: 0.42, tall: 1.08, ox: 0.38, oy: 1.62, oz: 0.5, px: -0.7, py: 0.85, pz: 0.5 }, quick], [AT.so, 0.55, { near: 0.36, tall: 1.06, oy: 1.66 }],
  [AT.so, 0.66, { ox: -0.1, oy: 1.0, oz: 0.85, look: -0.35, roll: 0.12, tall: 0.98, px: -0.95, py: 1.1 }, quick], [AT.so, 0.92, { look: 0.2, ox: 0.42, oz: 0.7, roll: -0.08 }],
  // This large. And their heads: this.
  [AT.persons, 0.22, { look: 0, down: -0.1, roll: 0, px: -1.05, py: 1.3, pz: 0.3, ox: 0.5, oy: 1.3, oz: 0.35, near: 0.2, tall: 1.05 }, quick], [AT.persons, 0.6, { px: -1.08, py: 1.34 }], [AT.persons, 0.75, { px: -0.62, py: 1.7, pz: 0.3, ox: 0.4, oy: 1.62, tall: 0.96, tilt: 0.12 }, quick],
  // Alone with his thoughts, and with heaven.
  [AT.bubbles, 0.2, { px: -0.85, py: 1.72, pz: 0.4, look: -0.45, down: -0.72, tilt: 0.1, ox: 0.12, oy: 0.78, oz: 0.6, tall: 1.04, near: 0.06 }, quick], [AT.bubbles, 0.85, { px: -0.92, py: 1.78, look: -0.52 }],
  // On his knees: he was made to.
  [AT.why, 0.12, { low: 0.24, near: 0.5, look: 0, down: -0.18, tilt: -0.14, lean: 0.25, px: -0.72, py: 0.9, pz: 0.55, tall: 0.95, ox: 0.1, oy: 0.8, oz: 0.62 }, quick], [AT.why, 0.6, { tilt: 0.14, low: 0.26, near: 0.56 }], [AT.why, 0.92, { tilt: 0.16 }],
  // And up again, with a finger at you.
  [AT.force, 0.2, { low: 0, near: 0.4, tilt: 0, lean: 0, tall: 1.08, ox: 0.24, oy: 1.1, oz: 1.0, px: -0.9, py: 1.2, down: -0.1 }, quick], [AT.force, 0.8, { roll: -0.06 }],
  // The finale: everything up.
  [AT.name, 0.3, { near: 0.16, tall: 1.12, px: -0.95, py: 1.8, pz: 0.3, ox: 0.42, oy: 1.72, oz: 0.3, down: -0.5, roll: 0.06, look: -0.1 }, quick], [AT.name, 1, { py: 1.84, down: -0.55 }],
].map(([n, k, how, by]) => [n < 0 ? -0.4 : STARTS[n] + k * LASTS[n], how, ...(by ? [by] : [])]));
/** His papers don't go through what he says: where that stands beside him they are swept about under it, wide and low; on a phone they are at the edge soon, and under the bar. */
const waved = (x, y, beside) => (beside ? [x * 1.12, mix(0.52, 0.99, clamp((y - 0.72) / 1.1))] : [x * 0.74, y > 1.2 ? mix(1.2, y, 0.65) : y]);
/** How many leaves of it have been folded open by then. */
const leavesAt = (t) => 1 + 2 * seg(t, 0.15, 0.9, quick) + 5 * seg(t, 2, BREAKS - 2, (v) => v);

/**
 * What goes on behind his back, in seconds of his reading. Is nobody looking at us? They look at each other, and come: on tiptoe, a few steps at a time. A leaf each, to check. They read it, line by line; they look at each other.
 * They shake their heads. And one goes round behind him, for he has two arms.
 */
const [WAVES, COMES, NEAR, LEAF, READS_IT, AGREE, ROUND] = [0.5, 0.17, 0.52, 0.55, 0.6, 0.8, 0.88].map((k) => k * BREAKS).map((v, n) => (n ? v : 0.5));
const GOES = 4;
const crept = (t) => 0.9 * Array.from({ length: GOES }, (_, n) => seg(t, mix(COMES, NEAR, n / GOES), mix(COMES, NEAR, (n + 0.72) / GOES), ease.sine) / GOES).reduce((a, b) => a + b, 0);

export function lawyer() {
  const he = counsel();
  const [box, print, taken] = [briefcase(), smallprint(), [leaf(), leaf()]];
  const group = new THREE.Group();
  const other = person({ tone: ROLE.nurse }).parts.left; // the hand that comes back for his case
  other.removeFromParent();
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#e4ebf6', transparent: true, opacity: 0, depthWrite: false }));
  // (In layers, one behind the other: whoever comes through it gets their colours back little by little, and nowhere is there an edge across them.)
  const veils = VEILS.map((_, n) => (n ? new THREE.Mesh(veil.geometry, veil.material) : veil));
  const carpets = veils.map((one) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), veil.material); o.rotation.x = -Math.PI / 2; one.add(o); return o; }); // and the floor on this side of it
  group.add(he, box, print.group, ...taken, other, ...veils);
  group.visible = false;
  const [spot, foot, eye] = [v3(), v3(), v3()];
  let [held, sways] = [null, 0]; // where his papers were in the last picture, and which way they go
  let [is, k, called, still] = ['off', 0, false, 0]; // off, comes, reads, leaves, returns, taken; and for how long
  let read = 0;
  let [pales, beat] = [0, 0]; // the play behind him; and how long this picture takes
  let [peeks, steps, hides] = [0, 0, false]; // how far his head is round the edge; how far he has stepped in; and that he goes as he came
  let [deep, was] = [0, 0]; // 1: under the edge of the picture; and how far he was when he last turned round
  let before = false; // whether he has been here since one came to this slide: then he is in at once
  let [stood, gone] = [false, 0]; // whether he has stood there, so that he has somewhere to go on from; and how long nobody has pointed at it
  let [at, boxed, low] = [null, 0, 0]; // where he is, before the lens; how high his case was when he last turned round; and how high it is
  let [came, pace] = [0, 0]; // how far those two have come; and how fast they go, 1 is on tiptoe, below 0 is home
  const to = (what) => { [is, k, boxed] = [what, 0, low]; };
  const begins = () => { [read, held, at, peeks, steps, deep, was, boxed, hides, stood] = [0, null, null, 0, 0, 0, 0, 0, false, false]; to('comes'); };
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
    reads: () => (is === 'reads' || (is === 'returns' && k > RISES * 0.6) || is === 'taken' || (is === 'off' && called) ? read : null),
    jolts: () => (is === 'comes' ? 0.2 * Math.sin(Math.PI * seg(k, SLAM, SLAM + 0.3, (v) => v)) : 0),
    pales: () => pales, // how far the rest has gone pale for him
    wants(on) {
      if (on === called) return;
      called = on;
      if (on && ((is === 'off' && came === 0) || (is === 'leaves' && stood))) comes();
      if (!on) gone = 0;
      if (!on && (is === 'comes' || is === 'reads' || is === 'returns')) { [hides, was] = [steps === 0, deep]; to('leaves'); }
    },
    hushes: () => Math.max(pales * 1.8, is === 'comes' ? peeks : 0),
    clears() { [came, pace] = [0, 0]; [is, called, still, at, boxed, deep, pales, stood, before] = ['off', false, 0, null, 0, 0, 0, false, false]; group.visible = false; },
    goes(dt) {
      [k, beat] = [k + dt * (is === 'comes' && before ? HURRIES : 1), dt];
      if (!called) gone += dt;
      const wanted = is === 'reads' || is === 'returns' ? crept(read) : is === 'taken' && k < OUT ? 1 : 0;
      const by = is === 'taken' && k >= OUT ? -1 : clamp(wanted - came, -dt * 0.62, dt * (is === 'taken' ? 0.9 : 1.1));
      came = clamp(came + by);
      pace += ((dt ? by / dt / 0.22 : 0) - pace) * Math.min(1, dt * 14);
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
        at.beside = spotIn(STAGE.w, STAGE.h).beside;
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
      const peers = is === 'comes' ? span(k, STANDS + 0.08, STANDS + 0.22, READS - 0.2, READS) : 0;
      const knocks = is === 'comes' ? span(k, STANDS + 0.08, STANDS + 0.22, READS - 0.24, READS - 0.1) : 0;
      const knock = is === 'comes' ? Math.max(...[0.28, 0.46].map((s_) => span(k, STANDS + s_ - 0.09, STANDS + s_, STANDS + s_ + 0.03, STANDS + s_ + 0.12))) : 0;
      // The play is behind him, and pales. (Who comes to get him comes out of it.)
      pales = clamp(pales + clamp((is === 'comes' && k > SLAM) || is === 'reads' || is === 'returns' || (is === 'leaves' && !hides && k < SINKS[0]) ? 1 : -1, -1, 1) * beat * 2.2);
      veil.material.opacity = 1 - (1 - 0.62 * pales * size) ** (1 / VEILS.length);
      veils.forEach((one, n) => {
        one.visible = pales > 0;
        one.position.set(mix(at.eye.x, at.x, VEILS[n]) + there, mix(at.eye.y, at.y, VEILS[n]), mix(at.eye.z, at.z, VEILS[n]));
        carpets[n].position.set(0, 0.013 - one.position.y, 15);
      });
      const does = PLAYS(is === 'comes' ? k - READS : read);
      const shoves = is === 'comes' ? span(k, READS - 0.3, READS - 0.16, READS - 0.04, READS + 0.1) : 0; // his glasses, for what comes now
      he.specs.slides(is === 'comes' && k < READS - 0.12 ? 1 : 0, is === 'comes' ? clamp((k - READS + 0.12) / 0.3) : 0);
      const word = 0;
      const begun = is === 'comes' ? 0 : 1;
      const near = mix(0.2, does.near, begun * (1 - off)) + 0.42 * peers;
      const p = nearer(near);
      const toUs = Math.atan2(at.eye.x - p.x, at.eye.z - p.z);
      // (Low in the picture one looks down on him, and his face was behind his case: he looks up as far.)
      const upTo = Math.atan2(at.eye.y - p.y - HEAD.y, Math.hypot(at.eye.x - p.x, at.eye.z - p.z));
      const seen = is === 'leaves' ? seg(k, 0, 0.14) : 0;
      const s = {
        x: mix(p.x + does.x * begun, at.edge + 0.42 + 0.95 * (1 - peeks), round) + there + drags * 4.6, y: p.y - DOWN * deep - does.low * begun * (1 - off) + 0.16 * off + hops - 0.02 * stops - 0.014 * word, z: p.z,
        turn: toUs + 0.25 * drags, size, tall: mix(1, does.tall, begun * (1 - off)) - 0.05 * stops + 0.1 * span(e, HAVE - 0.1, HAVE + 0.05, HAVE + 0.2, LIFT + 0.2),
        lean: mix(does.lean, 0, 1 - begun) - 0.15 * off, roll: does.roll * begun * (1 - off) + 0.07 * kicks - 0.16 * drags + 0.4 * round * peeks,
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
      const l = hold(steps === 0 ? grasp(s, [mix(at.edge, at.eye.x, 0.36 / at.far) + there - 0.03 + 0.6 * (1 - peeks), p.y + HEAD.y - 0.62, p.z + 0.3]) : has, [
        [knocks, [-0.44, 1.12, 0.92 + 0.34 * knock]],
        [is === 'comes' ? seg(k, READS - 0.4, READS) : 1 - 0.7 * deep, [...waved(does.px, does.py, at.beside), does.pz]],
      ]);
      const up = is === 'comes' ? seg(k, SLAM, SLAM + 0.16, quick) : 1;
      const o = hold([0.42, 0.7 - 0.5 * (1 - up), 0.4], [[begun * (1 - off), [does.ox, STAGE.upright ? Math.max(does.oy, 0.86 + 0.3 * does.oz + does.low) : does.oy, does.oz]], [shoves, [0.05, 1.24, 0.7]], [off, [0.5 + 0.1 * kicks, 0.95 + 0.1 * kicks, 0.35]]]);
      stands(he, { ...s, l, r: o }, clock, 5);
      // (Where his case stands on the words, he went on under it, through them. From the slam until he is lifted there is nothing of him below it.)
      he.visible = !STAGE.upright || deep < 0.6; // (behind his case by then)
      he.parts.body.visible = !STAGE.upright || !((is === 'comes' && k > SLAM) || is === 'reads' || is === 'returns' || is === 'leaves' || (is === 'taken' && k < LIFT));
      // ── the small print: from his hand to the pile beside his case; and when he goes it runs after him ──
      const leaves = is === 'comes' ? seg(k, READS - 0.35, READS - 0.1) : leavesAt(read);
      const sinks = is === 'leaves' ? low : is === 'returns' ? low : 0;
      from(s, [l[0], l[1] - 0.03, l[2] + 0.06], spot);
      sways += ((held === null || !beat ? 0 : clamp((held - spot.x) / beat / 3, -1, 1)) - sways) * Math.min(1, beat * 9);
      held = spot.x;
      foot.set(edge.x + there - PILE * big, edge.y + sinks, edge.z);
      print.shows({ top: spot, foot, eye: eye.copy(at.eye).setX(at.eye.x + there), leaves, big: 1, far: big * 1.05, sways, clock, flees: seg(e, LIFT + 0.05, OUT + 0.55, (v) => v), size: size * (leaves < 1 ? leaves : 1) * (1 - seg(deep, 0.5, 0.95)) });
      taken.forEach((one, i) => (one.visible = false));
    },
    /** `i`: 0 the one on our right, 1 the other, who goes round behind him. */
    moves(i, how) {
      if (!at || (is === 'off' && came === 0)) return how;
      const e = is === 'taken' ? k : 0;
      const t = is === 'comes' ? -1 : read;
      const p = nearer(0.2);
      const x = i ? -1 : 1;
      const drags = seg(e, LIFT, OUT, (v) => v * v * (2 - v));
      const swings = Math.sin(e * 15 + i * 2);
      if (e >= OUT) {
        // Out of the picture with him; and back to where they were, as if nothing had happened.
        const back = seg(e, OUT + 0.6 + 0.15 * i, BACK - 0.1 * (1 - i), ease.sine);
        const runs = back > 0 && back < 1 ? 1 : 0;
        const s = { ...how, x: mix(8.5 + 0.9 * i, how.x, back), turn: mix(-1.45, how.turn, seg(e, BACK - 0.4, BACK)), look: mix(0, how.look, seg(e, BACK - 0.2, BACK)), lean: 0.35 * runs * (1 - back), tall: mix(1, how.tall ?? 1, back), tilt: (how.tilt ?? 0) * back };
        s.y = (how.y ?? 0) + 0.09 * Math.abs(swings) * runs;
        s.roll = (how.roll ?? 0) + 0.06 * swings * runs;
        const mine = (hx, was) => hold(was, [[1 - seg(e, BACK - 0.3, BACK), [hx * 0.4, 0.6, 0.12 + 0.24 * hx * swings]]]);
        return { ...s, l: mine(-1, how.l), r: mine(1, how.r) };
      }
      // ── on the line from the lens to beside him, nearer and nearer ──
      const c = came;
      const has = seg(e, 0.05, HAVE);
      const goesRound = i ? 0 : seg(t, ROUND, ROUND + 0.75, ease.sine); // the one: behind him, to his other arm
      const { near, beside, apart, lower } = STANDS_AT[STAGE.upright ? 'upright' : at.beside ? 'wide' : 'low'];
      const far = mix(mix(3.2, near + (i ? 0.12 : 0) + 0.12 * goesRound, seg(c, 0, 0.9, ease.sine)), 1.04, has);
      const aside = mix(mix(-beside - (i ? apart : 0), 0.7, goesRound), i ? -0.78 : 0.74, has);
      const under = lower * (1 - has);
      const on = seg(c, 0, 0.25, ease.sine);
      const there = { x: mix(at.eye.x, p.x + aside, far), z: mix(at.eye.z, p.z, far), y: mix(at.eye.y, p.y + HEAD.y - under, far) - HEAD.y };
      const [px, pz] = [mix(how.x, there.x, on) + drags * 4.6, mix(how.z, there.z, on)];
      const toUs = Math.atan2(at.eye.x - px, at.eye.z - pz);
      const goes = clamp(Math.abs(pace)); // under way
      const home = seg(-pace, 0.2, 1);
      const step = Math.sin(c * 40 + i * 1.6);
      const d = 0.18 * i; // never quite at the same time
      const other = i ? 1 : -1; // where the other one is
      // Hello? Nobody is looking at us. They look at each other.
      const waves = i ? 0 : span(t, WAVES, WAVES + 0.2, WAVES + 1.0, WAVES + 1.2);
      const puzzled = span(t, WAVES + 1.2 + d, WAVES + 1.4 + d, COMES + 0.1, COMES + 0.35) * (1 - on);
      // A leaf of it, and what does it say? Line by line.
      const takes = span(t, LEAF + d, LEAF + d + 0.3, LEAF + d + 0.32, LEAF + d + 0.7);
      const reads = span(t, READS_IT + d, READS_IT + d + 0.25, AGREE - 0.1, AGREE + 0.1);
      const line = ((t - READS_IT - d) * 1.9) % 1;
      const agree = span(t, AGREE, AGREE + 0.2, ROUND - 0.15, ROUND + 0.05);
      const no = agree * Math.sin((t - AGREE) * 15);
      const leaf_ = seg(t, LEAF + d + 0.28, LEAF + d + 0.32) * (1 - seg(t, ROUND + 0.1, ROUND + 0.4));
      const s = {
        ...how, x: px, z: pz, y: mix(how.y ?? 0, there.y, on) + 0.07 * Math.abs(step) * goes,
        turn: mix(mix(how.turn, toUs, on) + home * Math.PI * 0.85 * on, i ? 0.75 : -0.75, has * (1 - drags)) + drags * 0.9,
        look: mix(mix(mix(how.look, how.turn > 0 ? -how.turn : -how.turn, waves), toward({ x: how.x, z: how.z, turn: how.turn }, BESIDE[2 - i].x, BESIDE[2 - i].z), puzzled), mix(0.35 * (1 - reads), other * 1.05 + 0.2 * no, agree) + reads * mix(-0.16, 0.16, line), on) * (1 - has),
        down: mix(how.down ?? 0, 0.55 * reads + 0.4 * takes, on),
        lean: mix(how.lean ?? 0, 0.3 * goes + 0.45 * takes + 0.35 * has, on),
        roll: mix(how.roll ?? 0, 0.06 * step * goes, on) + 0.06 * swings * drags,
        tall: mix(how.tall ?? 1, 1 + 0.08 * goes * (1 - home), on), tilt: mix(how.tilt ?? 0, 0, on),
      };
      const arm = (hx) => grasp(s, [p.x + drags * 4.6 + (i ? -1 : 1) * 0.44, p.y + 0.62 + 0.16 * hx, p.z + 0.24]);
      const mine = (hx, was) => hold(was, [
        [hx > 0 ? waves : 0, [0.42 + 0.12 * Math.sin(t * 14), 1.62, 0.2]],
        [on * goes * (1 - home), [hx * 0.3, 0.95 + 0.07 * step * hx, 0.42]], // on tiptoe
        [home * on, [hx * 0.4, 0.6, 0.12 + 0.24 * hx * step]],
        [hx > 0 ? takes : 0, [0.5, 0.6, 0.62]],
        [leaf_, [hx * 0.3, 0.95, 0.78]],
        [has, arm(hx)],
      ]);
      const one = taken[i];
      from(s, [0, 1.0, 0.8], one.position);
      one.rotation.set(-0.08, s.turn + Math.PI, 0.05 - 0.1 * i, 'YXZ');
      grow(one, on * leaf_ * (how.size ?? 1), 1);
      if (is === 'leaves' || is === 'off') one.visible = false;
      return { ...s, l: mine(-1, how.l), r: mine(1, how.r) };
    },
  };
}
