/**
 * The family's say: "Does the family have to agree?" (asks.js: he asks, they say it)
 *
 *   Leiden: hands only, and nobody is asked. Then she is in the picture
 *     herself: down goes the blind, and they are asked first.
 *   Vienna: not asked, but there is a sheet to read. Mostly they give it back;
 *     now and then it is a no, and that recording is covered.
 *   Philadelphia: a name on paper when they come in, and the blind goes up.
 *     The days go by. After twenty-eight he is there again: still?
 *   Melbourne: it plays, nobody is asked. But whoever wants it for a study or
 *     for a hall has to ask for that by itself, and gets a copy or does not.
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE, clamp, clay, grow, mesh, mix, seg, slab, span } from '../kit.js';
import { pill } from '../light.js';
import { screenOf } from '../carry.js';
import { reel } from '../life.js';
import { AWAY, FIRST, ONE, SCREEN, SECOND, STATE, asked, asking, doctor, mixed, no, nod, on, saying, touch, yes } from './asks.js';

/** The two of them stand close together. */
const MUM = { ...FIRST, x: 2.5, z: 0.8 };
const DAD = { ...SECOND, x: 3.2, z: 0.45, ry: -1.0 };
/** For a study; for a hall. */
const STUDY = { ...ONE, x: -3.3, z: 0.7, ry: 0.9 };
const HALL = { ...ONE, x: -3.3, z: 0.7, ry: 0.9 };
const DAYS = 28;

const out = (who) => ({ ...who, x: -AWAY });
const comes = (who, k, back) => ({ ...who, x: who.x - 5 * (1 - k), ry: mix((back ? -1 : 1) * (Math.PI / 2), who.ry, k > 0.999 ? 1 : clamp((k - 0.8) / 0.2)), walks: k > 0.001 && k < 0.999 ? Math.min(1, (1 - k) * 8) : 0 });
const parents = (mum, dad) => [mum, dad, out(STUDY), out(HALL)];
const NONE = { ...STATE, days: 0, day: 0, gives: [0, 0] };
const PAPER = { ...STATE.board, x: 1.8, y: 0.98, z: 1.15, ry: 0.3 };
/** One hand each on the sheet between them. */
const holding = (who, board, k, which = 'r') => touch(who, which, [board.x + (which === 'l' && who.x > board.x ? 0.28 : -0.27) * (which === 'r' ? 1 : 1), board.y - 0.12, board.z + 0.06], k);

const PLACES = [
  // Leiden
  ({ p, r, n }) => {
    // Only hands: it plays, and they look.
    const face = seg(p, 3.4, 4.6) - seg(p, 16.4, 17.4);
    const sees = span(p, 4.6, 5.0, 6.6, 7.2); // that is me!
    const blind = seg(p, 6.6, 7.5) - seg(p, 12.1, 13.0);
    const pulls = span(p, 6.1, 6.6, 7.5, 7.9) + span(p, 11.7, 12.1, 13.0, 13.4);
    const ask = asking(p, 8.2);
    const turns = span(p, 5.1, 5.7, 7.6, 8.1);
    let mum = yes(MUM, p, 9.9);
    mum = { ...mum, lean: mum.lean + 0.3 * sees, tall: mum.tall + 0.05 * sees, l: mixed(mum.l, [0.05, 1.25, 0.62], sees) };
    let dad = yes(DAD, p, 10.4);
    dad = { ...dad, side: dad.side + 0.45 * span(p, 5.0, 5.5, 6.4, 7.0) };
    return {
      ...NONE, kin: face, blind,
      doc: doctor({ asks: ask, turns: 0.7 * turns, pulls, blind }),
      say: { doc: { asks: ask }, 0: { yes: saying(p, 9.9) }, 1: { yes: saying(p, 10.4, 1.1) } },
      folk: parents(mum, dad),
    };
  },
  // Vienna
  ({ p, n, r }) => {
    const not = isNo(n, r);
    const gets = seg(p, 1.4, 2.3); // from his hand into hers
    const back_ = seg(p, 7.2, 8.0);
    const k = span(p, 0.4, 0.9, 8.6, 9.1);
    const board = { ...PAPER, k, x: mix(1.75, 2.18, gets - back_), y: mix(0.95, 1.02, gets - back_), ry: mix(0.35, -0.35, gets - back_), tip: 0.1 * (gets - back_) };
    const reads = span(p, 2.3, 2.9, not ? 4.8 : 6.2, not ? 5.4 : 6.8);
    const blind = not ? seg(p, 8.8, 9.7) - seg(p, 13.6, 14.5) : 0;
    const pulls = not ? span(p, 8.4, 8.8, 9.7, 10.1) + span(p, 13.2, 13.6, 14.5, 14.9) : 0;
    let doc = doctor({ pulls, blind, side: 0.1 });
    doc = holding(doc, board, span(p, 0.2, 0.6, 1.9, 2.4) + span(p, 7.0, 7.5, 9.0, 9.4));
    doc = { ...doc, down: doc.down + (not ? nod(p, 6.8) : nod(p, 8.0)) };
    let mum = not ? no(MUM, p, 5.2) : { ...MUM, down: nod(p, 6.7) };
    mum = { ...mum, down: mum.down + 0.75 * reads };
    mum = touch(mum, 'l', [board.x - 0.22, board.y - 0.16, board.z + 0.1], span(p, 1.4, 1.9, 7.5, 8.0));
    mum = touch(mum, 'r', [board.x + 0.27, board.y - 0.14, board.z + 0.02], span(p, 1.6, 2.1, 7.5, 8.0));
    const dad = { ...DAD, side: -0.3 * reads, down: 0.6 * reads, lean: 0.25 * reads };
    return {
      ...NONE, board, blind, doc,
      say: { 0: { no: not ? saying(p, 5.2, 1.8) : 0 } },
      folk: parents(mum, dad),
    };
  },
  // Philadelphia
  ({ p }) => {
    const k = span(p, 0.4, 0.9, 5.0, 5.5);
    const board = { ...PAPER, k };
    const writes = span(p, 1.5, 1.9, 3.7, 4.1);
    const wrote = clamp((p - 2.0) / 1.6) * (1 - seg(p, 5.6, 6));
    const blind = 1 - seg(p, 5.6, 6.5) + seg(p, 12.1, 13.0) - seg(p, 16.6, 17.5) + seg(p, 20.4, 21.3);
    const pulls = span(p, 5.2, 5.6, 6.5, 6.9) + span(p, 11.7, 12.1, 13.0, 13.4) + span(p, 16.2, 16.6, 17.5, 17.9) + span(p, 20, 20.4, 21.3, 21.6);
    const ask = asking(p, 13.3);
    let doc = doctor({ asks: ask, pulls: clamp(pulls), blind, turns: 0.45 * span(p, 10.6, 11.2, 11.9, 12.6) });
    doc = holding(doc, board, k);
    let mum = yes(MUM, p, 15.0);
    mum = { ...mum, lean: mum.lean + 0.2 * writes, down: mum.down + 0.5 * writes + nod(p, 3.9) };
    mum = touch(mum, 'l', [board.x - 0.12 + 0.3 * wrote, board.y - 0.02 + 0.03 * Math.sin(p * 9) * writes, board.z + 0.2], writes);
    const dad = { ...yes(DAD, p, 15.5), side: 0.3 * writes };
    return {
      ...NONE, board, blind, doc, wrote, writes,
      days: seg(p, 6.2, 7.0) - seg(p, 19.2, 20), day: DAYS * clamp((p - 7.4) / 4.0) * (1 - seg(p, 19.9, 20)),
      say: { doc: { asks: ask }, 0: { yes: saying(p, 15.0) }, 1: { yes: saying(p, 15.5, 1.1) } },
      folk: parents(mum, dad),
    };
  },
  // Melbourne
  ({ p, n, r }) => {
    const second = isNo(n, r) ? 0 : 1; // whether the hall gets it
    const one = (a) => ({ here: p < a + 6 ? seg(p, a, a + 1.7) : 1 - seg(p, a + 6.9, a + 8.6), wants: span(p, a + 1.8, a + 2.2, a + 3.3, a + 3.7), ask: asking(p, a + 3.4, 1.4), away: p > a + 6, says: a + 4.9, gives: seg(p, a + 5.7, a + 6.7) });
    const [s, h] = [one(1.2), one(9.4)];
    const ask = Math.max(s.ask, h.ask);
    const looks = Math.max(s.wants, h.wants);
    const doc = doctor({ asks: ask, side: -0.9 * looks });
    let mum = yes(MUM, p, s.says);
    mum = second ? yes(mum, p, h.says) : no(mum, p, h.says);
    const dad = { ...yes(DAD, p, s.says + 0.4), side: (second ? 0 : -0.5) * span(p, h.says, h.says + 0.4, h.says + 1.6, h.says + 2) };
    const visitor = (who, it, gets) => {
      const w = comes(who, it.here, it.away);
      const has = gets ? it.gives : 0;
      const sorry = gets ? 0 : span(p, it.says + 0.9, it.says + 1.3, it.says + 1.6, it.says + 2.0);
      return { ...w, lean: 0.3 * it.wants, down: 0.5 * sorry + nod(p, it.says + 1.0), l: mixed(w.l, [-0.36, 0.86, 0.5], Math.max(it.wants, has, sorry)), r: mixed(w.r, [0.36, 0.86, 0.5], Math.max(it.wants, has, sorry)) };
    };
    return {
      ...NONE, doc,
      gives: [s.gives, second ? h.gives : 0],
      say: { doc: { asks: ask }, 0: { yes: Math.max(saying(p, s.says), second ? saying(p, h.says) : 0), no: second ? 0 : saying(p, h.says) }, 1: { yes: saying(p, s.says + 0.4, 1.1) }, 2: { study: s.wants }, 3: { hall: h.wants } },
      folk: [mum, dad, visitor(STUDY, s, true), visitor(HALL, h, second)],
      cam: { ...STATE.cam, x: 0, tx: 0.05, z: 12.6 },
    };
  },
];
function isNo(n, r) {
  return n === 1 || (n > 2 && r(5) < 0.4);
}
const AGAIN = [
  reel((n, r) => [[0, 15.2, mix(4, 8, r(1))], [15.2, 17.6, mix(1.5, 3, r(2))]], { seed: 13 }),
  reel((n, r) => (isNo(n, r) ? [[0, 12, mix(3, 6, r(1))], [12, 15.2, mix(1.5, 3, r(2))]] : [[0, 10, mix(4, 8, r(1))]]), { seed: 14 }),
  reel((n, r) => [[0, 18.4, mix(6, 10, r(1))], [18.4, 21.8, mix(1, 2, r(2))]], { seed: 15 }),
  reel((n, r) => [[0, 9.2, mix(1, 3, r(1))], [9.2, 18.4, mix(5, 9, r(2))]], { seed: 16 }),
];

/** A block of days on a foot: a leaf goes up and over, and it is the next. */
function calendar() {
  const g = new THREE.Group();
  const [w, h] = [0.92, 0.94];
  const c = document.createElement('canvas');
  const cell = 128;
  [c.width, c.height] = [cell * 7, cell * 4];
  const ink = c.getContext('2d');
  ink.fillStyle = '#ffffff';
  ink.fillRect(0, 0, c.width, c.height);
  ink.fillStyle = INK.indigo;
  ink.font = '600 82px "Space Grotesk", sans-serif';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  for (let i = 0; i < DAYS; i += 1) ink.fillText(String(i + 1), cell * ((i % 7) + 0.5), cell * (Math.floor(i / 7) + 0.54));
  const leaf = () => {
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.repeat.set(1 / 7, 1 / 4);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.24), new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }));
    o.geometry.translate(0, -(h - 0.24) / 2, 0);
    const pivot = new THREE.Group().add(o);
    pivot.position.set(0, h / 2 - 0.18, 0.07);
    pivot.shows = (n) => map.offset.set((n % 7) / 7, 1 - (Math.floor(n / 7) + 1) / 4);
    return pivot;
  };
  const block = new THREE.Group();
  const back = slab(w, h, 0.1, clay('#ffffff'), { r: 0.08, bevel: 0.02 });
  const top = slab(w, 0.17, 0.13, clay(INK.iris), { r: 0.06, bevel: 0.02 });
  top.position.set(0, h / 2 - 0.07, 0.01);
  const [under, over] = [leaf(), leaf()];
  over.position.z = 0.08;
  block.add(back, top, under, over);
  const pole = pill(0.045, 2, clay(INK.sky));
  pole.position.y = 1;
  const foot = mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 32), clay(INK.sky));
  foot.position.y = 0.035;
  block.position.y = 2.45;
  g.add(block, pole, foot);
  g.day = (d) => {
    const n = Math.min(Math.floor(d), DAYS - 1);
    const k = n < DAYS - 1 ? d - n : 0;
    under.shows(Math.min(n + 1, DAYS - 1));
    over.shows(n);
    over.rotation.x = -k * 2.9;
    over.visible = k < 0.96;
    return g;
  };
  return g;
}
const DAYS_AT = { x: 4.0, z: -1.5 };

export default ({ scene }) => asked({
  scene, name: 'family', journey: 5, still: 5 + 14.2, places: PLACES, reels: AGAIN,
  folk: [{ tone: '#e6ecf7', hair: HAIR.dark, bun: true, size: 1.02 }, { tone: '#c6d4ec', hair: HAIR.fair, size: 1.1 }, { tone: ROLE.guide, hair: HAIR.grey }, { tone: '#a5b4f5', hair: HAIR.dark }],
  props(group, film, wanted) {
    const days = calendar();
    const copies = [0, 1].map(() => screenOf(film, 1));
    group.add(days, ...copies);
    return (s, { much }) => {
      // It is rolled in from the side, as the days begin to count.
      const here = s.days;
      days.visible = here > 0.01 && much > 0.01;
      days.position.set(DAYS_AT.x + 4.5 * (1 - here), 0, DAYS_AT.z);
      days.rotation.y = -0.2;
      days.scale.setScalar(Math.max(much, 0.001));
      days.day(s.day);
      // A copy: small, off the screen and into their hands; and off with them.
      copies.forEach((o, i) => {
        const k = s.gives[i];
        const w = s.folk[2 + i];
        grow(o, (k > 0.01 && Math.abs(w.x) < AWAY - 0.1 ? mix(0.12, 0.27, k) : 0) * much);
        const from = on(s.box, -0.7, 0, 0.2);
        const to = [w.x + Math.sin(w.ry) * 0.55, 1.0, w.z + Math.cos(w.ry) * 0.55];
        o.position.set(mix(from[0], to[0], k), mix(from[1], to[1], k) + 0.4 * Math.sin(Math.PI * k), mix(from[2], to[2], k));
        o.rotation.set(-0.35 * k, 0.2 * k, 0);
      });
      wanted.need[1] = s.gives.some((k) => k > 0.01);
    };
  },
});
