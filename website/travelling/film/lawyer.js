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
 * reads (it is what the brand may be named for: "now it's a parody"): very fast, and as pompously as can be. "It's about pompous orating with a script in front of you" (the owner, 2026-12-31, LAWYER.md; the
 * first go acted out every line, and was "a mess"). So he stands like a statue, chest out and chin up, his script held up before him; his head goes with every word he says (`speaks`), and one hand
 * makes his points (`POINTS`), slowly, one to a paragraph. The script is one long sheet, and gets longer (smallprint.js).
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
import { AT, BREAKS, STARTS, WORDS, spotIn } from './disclaimer.js';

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
const STANDS_AT = { wide: { near: 1.75, beside: 1.12, apart: 0.56, lower: 0.5 }, low: { near: 1.4, beside: 1.0, apart: 0.66, lower: 0.1 }, upright: { near: 1.7, beside: 0.62, apart: 0.44, lower: -0.25 } };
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
/**
 * How his head goes with what he says. He reads it: his eyes are on his script, and go along its lines as the words come and back to the beginning of the next (`along`, 1 to -1: from our side he reads to the left).
 * Down on every word, deeper on a long one (`nod`). And after a full stop he looks up from it for a moment, at you: have you all got that? (`up`) What he does follows from what he says, never from where a paragraph of
 * ours begins: "the paragraphs themselves aren't any interactive increments" (the owner, 2026-12-31).
 */
const LINE = 38; // letters in a line of his
const SPOKEN = WORDS.map((w, i) => ({ ...w, ends: WORDS[i + 1]?.at ?? BREAKS, heavy: clamp((w.letters - 2) / 7) }));
const LETTERS = SPOKEN.reduce((all, w) => [...all, all.at(-1) + w.letters + 1], [0]);
const apart = (from, least) => from.reduce((all, t) => (t - (all.at(-1) ?? 0) > least && t < BREAKS - 1 ? [...all, t] : all), []);
const LOOKS_UP = apart(SPOKEN.filter((w) => w.stops === 2).map((w) => w.at + w.takes), 2);
const speaks = (t) => {
  const i = SPOKEN.findLastIndex((w) => t >= w.at);
  if (i < 0) return { nod: 0, along: 1, up: 0 };
  const w = SPOKEN[i];
  const k = clamp((t - w.at) / Math.max(w.ends - w.at, 0.1));
  const line = ((LETTERS[i] + k * (w.letters + 1)) / LINE) % 1;
  return {
    nod: Math.sin(Math.PI * Math.min(k * 1.15, 1)) * (0.3 + 0.7 * w.heavy),
    along: line < 0.86 ? mix(1, -1, line / 0.86) : mix(-1, 1, ease.sine((line - 0.86) / 0.14)),
    up: Math.max(0, ...LOOKS_UP.map((at) => span(t, at - 0.22, at - 0.04, at + 0.24, at + 0.46))),
  };
};
/** The hand that makes his points: an open hand, a finger up, his lapel. It goes on to the next with a phrase, when it has been long enough at the last, and beats along with the words from there. */
const HANDS = [[0.44, 0.84, 0.74], [0.52, 1.0, 0.6], [0.14, 0.78, 0.68], [0.5, 0.92, 0.68]];
const POINTS = poses([[-0.4, 2], ...apart([0.01, ...SPOKEN.filter((w) => w.stops).map((w) => w.ends)], 1.5).map((t, n) => [t, n % HANDS.length])].flatMap(([t, n], i, all) => {
  const [x, y, z] = HANDS[n];
  return [[t + (i ? 0.55 : 0), { x, y, z }], [Math.max((all[i + 1]?.[0] ?? BREAKS) - 0.05, t + 0.6), { x, y, z }]];
}));
/** How he stands to read it: turned that far (`turn`), his eyes on it (`look`, `down`); where his script is, before him; and which way it faces (`faces`, 0 is at us). */
const READS_IT_SO = { turn: -0.42, look: -0.38, down: 0.42, at: { wide: [-0.17, 1.04, 0.82], upright: [-0.12, 1.12, 0.74] }, faces: 0.72 };

/** How long it is by then, in sheets: it goes on coming. */
const leavesAt = (t) => 1.2 + 2.2 * seg(t, 0.3, BREAKS - 3, (v) => v);

/**
 * What goes on behind his back, in seconds of his reading. Is nobody looking at us? They look at each other, and come: on tiptoe, in one go and in their own time, whatever he is at. A leaf each, to check. They read it, line by line; they look at each other.
 * They shake their heads. And one goes round behind him, for he has two arms.
 */
const [WAVES, COMES, NEAR, LEAF, READS_IT, AGREE, ROUND] = [0.5, 0.13, 0.52, 0.55, 0.6, 0.8, 0.88].map((k) => k * BREAKS).map((v, n) => (n ? v : 0.5));
const crept = (t) => 0.9 * seg(t, COMES, NEAR, (v) => mix(v, ease.sine(v), 0.5));

const begun_ = (is) => (is === 'comes' ? 0 : 1);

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
  const [spot, foot] = [v3(), v3()];
  const ends = new THREE.Plane(v3(0, 1, 0), 99); // on a phone: where the picture ends for him
  he.traverse((o) => { if (o.material) o.material.clippingPlanes = [ends]; });
  let [is, k, called, still] = ['off', 0, false, 0]; // off, comes, reads, leaves, returns, taken; and for how long
  let read = 0;
  let [pales, beat] = [0, 0]; // the play behind him; and how long this picture takes
  let [peeks, steps, hides] = [0, 0, false]; // how far his head is round the edge; how far he has stepped in; and that he goes as he came
  let [deep, was] = [0, 0]; // 1: under the edge of the picture; and how far he was when he last turned round
  let before = false; // whether he has been here since one came to this slide: then he is in at once
  let [stood, gone] = [false, 0]; // whether he has stood there, so that he has somewhere to go on from; and how long nobody has pointed at it
  let [at, boxed, low] = [null, 0, 0]; // where he is, before the lens; how high his case was when he last turned round; and how high it is
  let script = 0; // how far he has it out
  let [came, pace] = [0, 0]; // how far those two have come; and how fast they go, 1 is on tiptoe, below 0 is home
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
      const by = is === 'taken' && k >= OUT ? -1 : clamp(wanted - came, -dt * (came < 0.32 ? 0.26 : 0.62), dt * (is === 'taken' ? 0.9 : 1.1));
      came = clamp(came + by);
      pace += ((dt ? by / dt / 0.13 : 0) - pace) * Math.min(1, dt * 14);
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
      veil.material.opacity = 1 - (1 - 0.8 * pales * size) ** (1 / VEILS.length);
      veils.forEach((one, n) => {
        one.visible = pales > 0;
        one.position.set(mix(at.eye.x, at.x, VEILS[n]) + there, mix(at.eye.y, at.y, VEILS[n]), mix(at.eye.z, at.z, VEILS[n]));
        carpets[n].position.set(0, 0.013 - one.position.y, 15);
      });
      const says = speaks(is === 'reads' || is === 'taken' ? read : -1);
      const point = POINTS(is === 'comes' ? k - READS : read);
      const reads = begun_(is) * (1 - seg(deep, 0, 0.3));
      // At his script; up from it at the end of every paragraph.
      const does = { near: 0.2 + 0.12 * says.up, x: 0, low: 0, tall: 1.03, lean: -0.12, tilt: 0, roll: 0, turn: reads * READS_IT_SO.turn, look: reads * mix(READS_IT_SO.look + 0.15 * says.along, -READS_IT_SO.turn, says.up), down: reads * (mix(READS_IT_SO.down, -0.2, says.up) + 0.28 * says.nod) };
      const shoves = is === 'comes' ? span(k, READS - 0.3, READS - 0.16, READS - 0.04, READS + 0.1) : 0; // his glasses, for what comes now
      he.specs.slides(is === 'comes' && k < READS - 0.12 ? 1 : 0, is === 'comes' ? clamp((k - READS + 0.12) / 0.3) : 0);
      const word = says.nod;
      const begun = is === 'comes' ? 0 : 1;
      const near = mix(0.2, does.near, begun * (1 - off)) + 0.42 * peers;
      const p = nearer(near);
      const toUs = Math.atan2(at.eye.x - p.x, at.eye.z - p.z);
      // (Low in the picture one looks down on him, and his face was behind his case: he looks up as far.)
      const upTo = Math.atan2(at.eye.y - p.y - HEAD.y, Math.hypot(at.eye.x - p.x, at.eye.z - p.z));
      const seen = is === 'leaves' ? seg(k, 0, 0.14) : 0;
      const s = {
        x: mix(p.x + does.x * begun, at.edge + 0.42 + 0.95 * (1 - peeks), round) + there + drags * 4.6, y: p.y - DOWN * deep - does.low * begun * (1 - off) + 0.16 * off + hops - 0.02 * stops - 0.014 * word, z: p.z,
        turn: toUs + does.turn * begun * (1 - off) + 0.25 * drags, size, tall: mix(1, does.tall, begun * (1 - off)) - 0.05 * stops + 0.1 * span(e, HAVE - 0.1, HAVE + 0.05, HAVE + 0.2, LIFT + 0.2),
        lean: mix(does.lean, 0, 1 - begun) - 0.15 * off, roll: does.roll * begun * (1 - off) + 0.07 * kicks - 0.16 * drags + 0.4 * round * peeks,
        look: mix(does.look * begun, 0, Math.max(off, seen)) - 0.5 * drags - 0.7 * eyes,
        down: mix(mix(-0.1, does.down, begun), -0.1, Math.max(off, seen)) - 0.85 * upTo * (1 - round) + 0, tilt: does.tilt * begun,
      };
      // ── his case, on the edge of the picture: slammed down; what he stands behind ──
      const front = 1 - CASE.before;
      const edge = { x: mix(at.eye.x, at.x, front), y: mix(at.eye.y, at.foot, front), z: mix(at.eye.z, at.z, front) };
      const big = CASE.large * front;
      const down = -(CASE.h + 0.25) * big;
      const comes = k < UP ? mix(down, 0.4 * big, seg(k, STEPS - 0.05, UP, quick)) : mix(0.4 * big, 0, seg(k, UP, SLAM, ease.in));
      const lands = is === 'comes' ? span(k, SLAM - 0.01, SLAM + 0.03, SLAM + 0.05, SLAM + 0.24) : 0;
      const fetched = seg(e, TAKEN - 0.22, TAKEN, ease.in);
      let y = is === 'comes' ? comes : is === 'leaves' ? hides ? down : mix(boxed, down, seg(k, SINKS[1] - 0.05, SINKS[2], ease.in)) : is === 'returns' ? mix(boxed, 0, seg(k, 0, RISES * 0.6, ease.land)) : 0;
      // (He puts it away, down there: "his suitcase is in the way, he's reading a paper", the owner. At the end the hand has to feel for it.)
      const away = is === 'comes' ? seg(k, SLAM + 0.3, SLAM + 0.62, ease.in) : is === 'taken' ? 1 - seg(e, FETCH + 0.1, TAKEN - 0.12, quick) : is === 'leaves' ? 0 : 1;
      y = is === 'returns' ? mix(boxed, down, seg(k, 0, 0.3, ease.in)) : mix(y, down, away);
      low = y;
      box.position.set(edge.x + there + 1.1 * (is === 'comes' ? 1 - seg(k, STEPS - 0.05, SLAM) : 0) + fetched * 3.6, edge.y + y + 0.14 * span(e, TAKEN - 0.3, TAKEN - 0.18, TAKEN, TAKEN + 1), edge.z);
      box.rotation.set(0, 0.1 + toUs, 0.14 * (is === 'comes' ? 1 - seg(k, UP, SLAM) : 0) - 0.2 * fetched);
      grow(box, size, big);
      box.visible &&= y > down + 0.005;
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
      const [sx, sy, sz] = READS_IT_SO.at[STAGE.upright ? 'upright' : 'wide'];
      script = is === 'comes' ? seg(k, READS - 0.38, READS, quick) : is === 'returns' ? Math.max(script, seg(k, 0.15, RISES)) : script;
      const before_ = [sx, sy - 0.02 * word, sz];
      const l = hold(steps === 0 ? grasp(s, [mix(at.edge, at.eye.x, 0.36 / at.far) + there - 0.03 + 0.6 * (1 - peeks), p.y + HEAD.y - 0.62, p.z + 0.3]) : has, [
        [knocks, [-0.44, 1.12, 0.92 + 0.34 * knock]],
        [script * (1 - 0.7 * deep), before_],
      ]);
      const up = is === 'comes' ? seg(k, SLAM, SLAM + 0.16, quick) : 1;
      const o = hold([0.42, 0.7 - 0.5 * (1 - up), 0.4], [[begun * (1 - off), [point.x, (STAGE.upright ? Math.max(point.y, 0.96) : point.y) - 0.07 * says.nod * reads, point.z]], [shoves, [0.05, 1.24, 0.7]], [off, [0.5 + 0.1 * kicks, 0.95 + 0.1 * kicks, 0.35]]]);
      stands(he, { ...s, l, r: o }, clock, 5);
      // (The words are under him there: he ends where they begin, and goes down behind that. Until he is lifted.)
      ends.constant = STAGE.upright && (is !== 'comes' || k > SLAM) && e < LIFT ? -mix(at.eye.y, edge.y, (at.eye.z - s.z) / (at.eye.z - edge.z)) : 99;
      // ── his script: from his hand down, to where the picture ends ──
      const leaves = leavesAt(is === 'comes' ? 0 : read);
      from(s, [l[0], l[1] - 0.03, l[2] + 0.06], spot);
      foot.set(0, mix(at.eye.y, edge.y, (at.eye.z - spot.z) / (at.eye.z - edge.z)), 0);
      print.shows({ top: spot, foot, leaves, big: 1, clock, faces: toUs + READS_IT_SO.faces, size: size * script * (1 - seg(deep, 0.5, 0.95)) });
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
      // (Forward first and then aside, and home the other way round: by the front of the other two, and not through them. The one who has furthest to go stays in front of the other.)
      const [px, pz] = [mix(how.x, there.x, seg(c, 0.09, 0.3, ease.sine)) + drags * 4.6, mix(how.z, there.z, seg(c, 0, 0.12, ease.sine)) + i * 1.05 * Math.sin(Math.PI * seg(c, 0.02, 0.36, (v) => v))];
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
        ...how, x: px, z: pz, y: mix(how.y ?? 0, there.y * (1 - (e ? 0 : home)), on) + 0.07 * Math.abs(step) * goes,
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
