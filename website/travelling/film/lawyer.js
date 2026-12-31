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
 * reads (it is what the brand may be named for: "now it's a parody"): very fast, and very pompously. "Just let him hold the paper in front of his face with his glasses poking out above" (the owner,
 * 2026-12-31, after two goes that had him do much more, LAWYER.md). So that is all he does: his glasses go along the lines and bob with every word (`speaks`), and after a full stop they come up over the edge, at you.
 * What he reads from is a small stack of A4's (smallprint.js). It has a slow movement of its own, for it is in his hands and not on his head, and now and then the page before his eyes goes to the back (our side), while he drones on.
 * Behind him the others notice that nobody is looking at them. Two of them come up from behind, take a sheet each, and read it with care (`moves`).
 * He gets as far as the name Neoflix: then they have him by the arms, and his papers run after him. A moment later a hand comes back for his case. Somebody points elsewhere sooner: he pulls his head back; or he stops, looks, and goes down behind his case, like a lift, and they go home.
 */
import * as THREE from 'three';
import { HEAD, INK, LARGE, ROLE, clamp, clay, ease, grow, mesh, mix, person, pill, seg, slab, span, v3 } from './kit.js';
import { grasp, hold } from './acting.js';
import { BESIDE } from './company.js';
import { EASY, from, stands, toward } from './scenes/troupe.js';
import { leaf, smallprint } from './smallprint.js';
import { spectacles } from './spectacles.js';
import { STAGE } from '../world.js';
import { BREAKS, WORDS, spotIn } from './disclaimer.js';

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
const STANDS_AT = { wide: { near: 1.75, beside: 1.02, apart: 0.56, lower: 0.5 }, low: { near: 1.4, beside: 1.0, apart: 0.66, lower: 0.1 }, upright: { near: 1.7, beside: 0.62, apart: 0.44, lower: -0.25 } };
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
 * Down once in every two words, deeper when there is a long one among them (`nod`; on every word it was too fast, the owner). And after a full stop he looks up from it for a moment, at you: have you all got that? (`up`) What he does follows from what he says, never from where a paragraph of
 * ours begins: "the paragraphs themselves aren't any interactive increments" (the owner, 2026-12-31).
 */
const LINE = 80; // letters to a line of his (his eyes went as fast as his bobbing did)
const SPOKEN = WORDS.map((w, i) => ({ ...w, ends: WORDS[i + 1]?.at ?? BREAKS, heavy: clamp((w.letters - 2) / 7) }));
const LETTERS = SPOKEN.reduce((all, w) => [...all, all.at(-1) + w.letters + 1], [0]);
const apart = (from, least) => from.reduce((all, t) => (t - (all.at(-1) ?? 0) > least && t < BREAKS - 1 ? [...all, t] : all), []);
const LOOKS_UP = apart(SPOKEN.filter((w) => w.stops === 2).map((w) => w.at + w.takes), 2);
const PAIRS = SPOKEN.filter((_, i) => i % 2 === 0).map((w, n) => ({ at: w.at, ends: SPOKEN[2 * n + 1]?.ends ?? w.ends, heavy: Math.max(w.heavy, SPOKEN[2 * n + 1]?.heavy ?? 0) }));
const speaks = (t) => {
  const i = SPOKEN.findLastIndex((w) => t >= w.at);
  if (i < 0) return { nod: 0, along: 1, up: 0 };
  const w = SPOKEN[i];
  const k = clamp((t - w.at) / Math.max(w.ends - w.at, 0.1));
  const two = PAIRS[i >> 1];
  const line = ((LETTERS[i] + k * (w.letters + 1)) / LINE) % 1;
  return {
    nod: Math.sin(Math.PI * clamp((t - two.at) / Math.max(two.ends - two.at, 0.1))) ** 2 * (0.4 + 0.6 * two.heavy),
    along: line < 0.86 ? mix(1, -1, line / 0.86) : mix(-1, 1, ease.sine((line - 0.86) / 0.14)),
    up: Math.max(0, ...LOOKS_UP.map((at) => span(t, at - 0.22, at - 0.04, at + 0.24, at + 0.46))),
  };
};
/** He has it up before his face, in both hands, and his glasses poke out above it (the owner, 2026-12-31). Where the middle of its top is, seen from him; how large it is; and how far beside and below that his hands are. */
const PAPER = { at: { wide: [0, 1.225, 0.7], upright: [0, 1.27, 0.7] }, big: 1.5, hands: [0.34, 0.46] };
/** When he has finished a page, in seconds of his reading (in the middle of whatever he is saying), and how long it takes to put it behind the rest. */
const FLIPS = [4.7, 10.2, 14.9, 19.3];
const TAKES = 1.15;
const flipping = (t) => { const at = FLIPS.findLast((one) => t >= one); return at === undefined ? 0 : clamp((t - at) / TAKES); };

/**
 * What goes on behind his back, in seconds of his reading. Is nobody looking at us? They come: on tiptoe, in one go and in their own time, whatever he is at. A sheet each. And they read it, slowly and with care, each at
 * their own pace (`WAITS`): "they're the ones reading carefully rather than droning up absurd boiler plate" (the owner, 2026-12-31). Nobody shakes their head, "they already know what's up": they put it down, look at him,
 * and one goes round behind him, for he has two arms.
 */
const [WAVES, COMES, NEAR, LEAF, READS_IT, AGREE, ROUND] = [0.5, 0.1, 0.36, 0.38, 0.43, 0.86, 0.88].map((k) => k * BREAKS).map((v, n) => (n ? v : 0.5));
/** Each of the two has a page of three lines, and is through it when it is time to do something: so however long he talks, that is how slowly they read. How long each waits before beginning. (The first has less time for it: that one goes round.) */
const LINES = 3;
const WAITS = [0.1, 0.75];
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
  let said = false; // he has said it, and is gone, and somebody still points at it: then it stays there to be read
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
    reads: () => (is === 'reads' || (is === 'returns' && k > RISES * 0.6) || (is === 'taken' && (called || k < OUT)) || said ? read : null),
    jolts: () => (is === 'comes' ? 0.2 * Math.sin(Math.PI * seg(k, SLAM, SLAM + 0.3, (v) => v)) : 0),
    pales: () => pales, // how far the rest has gone pale for him
    wants(on) {
      if (on === called) return;
      called = on;
      if (on && ((is === 'off' && came === 0) || (is === 'leaves' && stood))) comes();
      if (!on) [gone, said] = [0, false];
      if (!on && (is === 'comes' || is === 'reads' || is === 'returns')) { [hides, was] = [steps === 0, deep]; to('leaves'); }
    },
    hushes: () => Math.max(pales * 1.8, is === 'comes' ? peeks : 0),
    clears() { [came, pace] = [0, 0]; [is, called, said, still, at, boxed, deep, pales, stood, before] = ['off', false, false, 0, null, 0, 0, 0, false, false]; group.visible = false; },
    goes(dt) {
      [k, beat] = [k + dt * (is === 'comes' && before ? HURRIES : 1), dt];
      if (!called) gone += dt;
      if (called && is === 'off' && !said && came === 0) comes(); // (called while those two were still on their way home)
      const wanted = is === 'reads' || is === 'returns' ? crept(read) : is === 'taken' && k < OUT ? 1 : 0;
      const by = is === 'taken' && k >= OUT ? -1 : clamp(wanted - came, -dt * (came < 0.32 ? 0.26 : 0.62), dt * (is === 'taken' ? 0.9 : 1.1));
      came = clamp(came + by);
      pace += ((dt ? by / dt / 0.18 : 0) - pace) * Math.min(1, dt * 14);
      if (is === 'comes' && k > SLAM) stood = true;
      if (is === 'comes' && k > READS) { before = true; to('reads'); }
      else if (is === 'returns' && k > RISES) to('reads');
      else if (is === 'reads') {
        read += dt;
        if (read > BREAKS - HAVE) to('taken');
      } else if (is === 'taken') {
        read = Math.min(read + dt, BREAKS);
        stood = false; // (he has said it)
        if (k > BACK) { to('off'); said = called; }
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
      const reads = begun_(is) * (1 - seg(deep, 0, 0.3));
      // At his script; up from it at the end of every paragraph.
      const does = { near: 0.2 + 0.12 * says.up, x: 0, low: 0, tall: 1.03, lean: -0.12, tilt: 0, roll: 0, look: reads * 0.13 * says.along * (1 - says.up), down: reads * (mix(-0.12, -0.34, says.up) + 0.24 * says.nod) };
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
        turn: toUs + 0.25 * drags, size, tall: mix(1, does.tall, begun * (1 - off)) - 0.05 * stops + 0.1 * span(e, HAVE - 0.1, HAVE + 0.05, HAVE + 0.2, LIFT + 0.2),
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
      script = is === 'comes' ? seg(k, READS - 0.38, READS, quick) : is === 'returns' ? Math.max(script, seg(k, 0.15, RISES)) : script;
      const [px, py, pz] = PAPER.at[STAGE.upright ? 'upright' : 'wide'];
      // It is in his hands: how he bobs and comes nearer is not in it, and it drifts a little by itself.
      const calm = nearer(0.2 + 0.42 * peers);
      const own = { ...s, x: s.x - (p.x - calm.x) * (1 - round), y: s.y - p.y + calm.y + 0.014 * word, z: s.z - p.z + calm.z };
      const flips = is === 'comes' ? 0 : flipping(read);
      const lands_ = span(flips, 0.86, 0.95, 0.95, 1);
      const drift = { x: 0.018 * Math.sin(clock * 0.63), y: 0.02 * Math.sin(clock * 0.94) - 0.022 * lands_, roll: 0.018 * Math.sin(clock * 0.51 + 1) };
      // (It comes up from below.)
      from(own, [px, py - 0.9 * (1 - script), pz], spot);
      spot.x += drift.x;
      spot.y += drift.y;
      foot.set(0, mix(at.eye.y, edge.y, (at.eye.z - spot.z) / (at.eye.z - edge.z)), 0);
      print.shows({ top: spot, foot, faces: own.turn, roll: s.roll + drift.roll, flips, big: (script > 0 ? PAPER.big : 0) * size });
      const side = (x) => {
        from(own, [px + x * PAPER.hands[0], py - PAPER.hands[1], pz + 0.02], spot);
        return grasp(s, [spot.x + drift.x + drift.roll * 0.5, spot.y + drift.y + x * 0.4 * drift.roll, spot.z]);
      };
      const has_ = span(flips, 0.001, 0.05, 0.96, 1); // the hand that flips it
      const l = hold(steps === 0 ? grasp(s, [mix(at.edge, at.eye.x, 0.36 / at.far) + there - 0.03 + 0.6 * (1 - peeks), p.y + HEAD.y - 0.62, p.z + 0.3]) : has, [
        [knocks, [-0.44, 1.12, 0.92 + 0.34 * knock]],
        [script, side(-1)],
        ...(has_ > 0 ? [[has_, grasp(s, print.edge(spot).toArray())]] : []),
      ]);
      const up = is === 'comes' ? seg(k, SLAM, SLAM + 0.16, quick) : 1;
      const o = hold([0.42, 0.7 - 0.5 * (1 - up), 0.4], [[script, side(1)], [shoves, [0.05, 1.24, 0.7]],]);
      stands(he, { ...s, l, r: o }, clock, 5);
      // (The words are under him there: he ends where they begin, and goes down behind that. Until he is lifted.)
      ends.constant = STAGE.upright && (is !== 'comes' || k > SLAM) && e < LIFT ? -mix(at.eye.y, edge.y, (at.eye.z - s.z) / (at.eye.z - edge.z)) : 99;
      he.parts.body.visible = !STAGE.upright || script < 0.95 || e >= LIFT; // (behind his paper: a bit of it stuck out below that)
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
      // Hello? Nobody is looking at us. They look at each other.
      const waves = i ? 0 : span(t, WAVES, WAVES + 0.2, WAVES + 1.0, WAVES + 1.2);
      const puzzled = span(t, WAVES + 1.2 + d, WAVES + 1.4 + d, COMES + 0.1, COMES + 0.35) * (1 - on);
      // A sheet of it, and what does it say? Along the line, slowly; back, and a line down. The one goes on to the last moment.
      const takes = span(t, LEAF + d, LEAF + d + 0.3, LEAF + d + 0.32, LEAF + d + 0.7);
      const ends = i ? BREAKS - 0.75 : AGREE;
      const reads = span(t, READS_IT + d, READS_IT + d + 0.35, ends - 0.1, ends + 0.2);
      const begins_ = READS_IT + d + WAITS[i];
      const at_ = clamp((t - begins_) / (ends - 0.1 - begins_), 0, 0.999) * LINES;
      const [row, k_] = [Math.floor(at_), at_ % 1];
      const back = row < LINES - 1 ? seg(k_, 0.84, 1, ease.sine) : 0;
      const along = mix(mix(1, -1, clamp(k_ / 0.84)), 1, back);
      const lowers = row + back;
      const done = seg(t, ends - 0.05, ends + 0.3); // and then they look at him
      const leaf_ = seg(t, LEAF + d + 0.28, LEAF + d + 0.32) * (1 - seg(t, ends + 0.05, ends + 0.3));
      const s = {
        ...how, x: px, z: pz, y: mix(how.y ?? 0, there.y * (1 - (e ? 0 : home)), on) + 0.07 * Math.abs(step) * goes,
        turn: mix(mix(how.turn, toUs, on) + home * Math.PI * 0.85 * on, i ? 0.75 : -0.75, has * (1 - drags)) + drags * 0.9,
        look: mix(mix(mix(how.look, how.turn > 0 ? -how.turn : -how.turn, waves), toward({ x: how.x, z: how.z, turn: how.turn }, BESIDE[2 - i].x, BESIDE[2 - i].z), puzzled), (0.3 + 0.2 * done) * (1 - reads) + reads * 0.2 * along, on) * (1 - has),
        down: mix(how.down ?? 0, reads * (0.34 + 0.11 * lowers) + 0.4 * takes * (1 - reads), on),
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
        [leaf_, [hx * 0.25, 0.9, 0.78]],
        [has, arm(hx)],
      ]);
      const one = taken[i];
      from(s, [0, 1.0, 0.8], one.position);
      one.rotation.set(-0.08, s.turn + Math.PI, 0.05 - 0.1 * i, 'YXZ');
      grow(one, on * leaf_ * (how.size ?? 1), 0.9);
      if (is === 'leaves' || is === 'off') one.visible = false;
      return { ...s, l: mine(-1, how.l), r: mine(1, how.r) };
    },
  };
}
