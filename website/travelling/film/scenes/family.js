/**
 * The family's say: "Does the family have to agree?" (asks.js: he asks, they say it)
 *
 *   Leiden: hands only, and nobody is asked. Then she is in the picture
 *     herself: down goes the blind, and they are asked first.
 *   Vienna: not asked, but there is a sheet to read. Mostly they give it back;
 *     now and then it is a no, and that recording is covered.
 *   Philadelphia: a name on paper when they come in, and the blind goes up.
 *     The days go by. After twenty-eight he is there again: still?
 *   Melbourne: two come to learn from it, and nobody is asked. But whoever would show it in a
 *     hall somewhere comes with a suitcase (suitcase.js; open already), and for that they are asked. It goes
 *     in, or the case goes home empty. And who comes for a study does not get it, and they are
 *     not asked either: that goes to the ethics committee. So what goes into the case is forms, until it will not shut.
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE, clamp, clay, grow, mix, onBody, seg, slab, span } from '../kit.js';
import { screenOf } from '../carry.js';
import { RAIL, makeCot } from '../cot.js';
import { makeCalendar } from '../calendar.js';
import { reel } from '../life.js';
import { GRIP, SLOT, makeCase } from './suitcase.js';
import { AWAY, FIRST, NEAR, ONE, SCREEN, SECOND, STATE, asked, asking, doctor, mixed, no, nod, on, saying, touch, yes } from './asks.js';

/** The two of them stand close together. */
const MUM = { ...FIRST, x: 2.5, z: 0.8 };
const DAD = { ...SECOND, x: 3.45, z: 0.45, ry: -1.0 };
/** For a study; for a hall. */
const STUDY = { ...ONE, x: -3.12, z: 0.7, ry: 0.9 };
const HALL = { ...ONE, x: -3.12, z: 0.7, ry: 0.9 };
/** Who learns from it, their backs to us. */
const PUPILS = [{ ...ONE, x: -1.75, z: 1.35, ry: Math.PI - 0.25 }, { ...ONE, x: -0.55, z: 1.5, ry: Math.PI + 0.15 }];
const DAYS = 28;
/** The forms: how many, one every so often, and how long each is in the air. */
const FORMS = { n: 6, every: 0.42, flies: 0.95, thick: 0.035 };
const flying = (s, i) => clamp((s - i * FORMS.every) / FORMS.flies);

const out = (who) => ({ ...who, x: -AWAY, walks: 1 });
const comes = (who, k, back) => ({ ...who, x: who.x - 5 * (1 - k), ry: mix((back ? -1 : 1) * (Math.PI / 2), who.ry, k > 0.999 ? 1 : clamp((k - 0.8) / 0.2)), walks: k > 0.001 && k < 0.999 ? Math.min(1, (1 - k) * 8) : 0 });
/**
 * They are with their child, until something is asked of them: `heeds` 0..1.
 * (It stands before them: "they simply obscure the table", the owner, 2026-12-23, of another one.)
 */
const COT = { x: 3.12, z: 1.72 };
const withChild = (mum, dad, heeds) => {
  const k = 1 - heeds;
  const m = { ...mum, ry: mix(mum.ry, 0.42, k), side: mum.side - 0.1 * k, down: mum.down + 0.5 * k, lean: mum.lean + 0.3 * k };
  const d = { ...dad, ry: mix(dad.ry, -0.12, k), side: dad.side - 0.15 * k, down: dad.down + 0.42 * k, lean: dad.lean + 0.25 * k };
  return [touch(m, 'l', [COT.x - 0.16, RAIL + 0.12, COT.z - 0.06], k), touch(d, 'l', [COT.x + 0.45, RAIL + 0.05, COT.z - 0.36], k)];
};
/** On their way in or out, between two units. */
const offOn = (who, i) => ({ ...who, x: -AWAY - 0.1 - 0.9 * (1 - i), ry: Math.PI / 2, walks: 1 });
const parents = (mum, dad, heeds) => [...withChild(mum, dad, heeds), out(STUDY), out(HALL), ...PUPILS.map(offOn)];
const NONE = { ...STATE, days: 0, day: 0, dayOn: 0, gives: 0, forms: 0, bags: [0, 1].map(() => ({ x: -AWAY - 0.66, z: 1, open: 0 })) };
const PAPER = { ...STATE.board, x: 1.8, y: 0.6, z: 1.34, ry: 0.3 };
/** One hand each on the sheet between them. */
const holding = (who, board, k, which = 'r') => touch(who, which, [board.x - 0.27, board.y - 0.12, board.z + 0.06], k);

const PLACES = [
  // Leiden
  ({ p, r, n }) => {
    // Only hands: it plays, and they look.
    const face = seg(p, 3.4, 4.6) - seg(p, 16.4, 17.4);
    const sees = span(p, 4.6, 5.0, 6.6, 7.2); // that is me!
    const blind = seg(p, 6.6, 7.5) - seg(p, 12.1, 13.0);
    const pulls = span(p, 5.85, 6.6, 7.5, 8.15) + span(p, 11.45, 12.1, 13.0, 13.65);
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
      folk: parents(mum, dad, span(p, 3.5, 4.3, 12.4, 13.4)),
    };
  },
  // Vienna
  ({ p, n, r }) => {
    const not = isNo(n, r);
    const gets = seg(p, 1.4, 2.3); // from his hand into hers
    const back_ = seg(p, 7.2, 8.0);
    const k = span(p, 0.4, 0.9, 8.6, 9.1);
    const board = { ...PAPER, k, x: mix(1.75, 2.18, gets - back_), y: mix(0.6, 0.48, gets - back_), z: PAPER.z + 0.16 * (gets - back_), ry: mix(0.35, -0.35, gets - back_), tip: 0.1 * (gets - back_) };
    const reads = span(p, 2.3, 2.9, not ? 4.8 : 6.2, not ? 5.4 : 6.8);
    const blind = not ? seg(p, 8.8, 9.7) - seg(p, 13.6, 14.5) : 0;
    const pulls = not ? span(p, 8.15, 8.8, 9.7, 10.35) + span(p, 12.95, 13.6, 14.5, 15.15) : 0;
    let doc = doctor({ pulls, blind, side: 0.1 });
    doc = holding(doc, board, span(p, 0.2, 0.6, 1.9, 2.4) + span(p, 7.0, 7.5, 9.0, 9.4), 'l');
    doc = { ...doc, down: doc.down + (not ? nod(p, 6.8) : nod(p, 8.0)) };
    let mum = not ? no(MUM, p, 5.2) : { ...MUM, down: nod(p, 6.7) };
    mum = { ...mum, down: mum.down + 0.55 * reads };
    mum = touch(mum, 'l', [board.x - 0.22, board.y - 0.16, board.z + 0.1], span(p, 1.4, 1.9, 7.5, 8.0));
    mum = touch(mum, 'r', [board.x + 0.27, board.y - 0.14, board.z + 0.02], span(p, 1.6, 2.1, 7.5, 8.0));
    const dad = { ...DAD, side: -0.3 * reads, down: 0.6 * reads, lean: 0.25 * reads };
    return {
      ...NONE, board, blind, doc,
      say: { 0: { no: not ? saying(p, 5.2, 1.8) : 0 } },
      folk: parents(mum, dad, span(p, 0.1, 0.8, 8.4, 9.3)),
    };
  },
  // Philadelphia
  ({ p }) => {
    const k = span(p, 0.4, 0.9, 5.0, 5.5);
    const board = { ...PAPER, k };
    const writes = span(p, 1.5, 1.9, 3.7, 4.1);
    const wrote = clamp((p - 2.0) / 1.6) * (1 - seg(p, 5.6, 6));
    const blind = 1 - seg(p, 5.6, 6.5) + seg(p, 12.1, 13.0) - seg(p, 16.6, 17.5) + seg(p, 20.4, 21.3);
    const pulls = span(p, 4.95, 5.6, 6.5, 7.15) + span(p, 11.45, 12.1, 13.0, 13.65) + span(p, 15.95, 16.6, 17.5, 18.15) + span(p, 19.75, 20.4, 21.3, 21.8);
    const ask = asking(p, 13.3);
    let doc = doctor({ asks: ask, pulls: clamp(pulls), blind, turns: 0.45 * span(p, 10.6, 11.2, 11.9, 12.6) });
    doc = holding(doc, board, k, 'l');
    let mum = yes(MUM, p, 15.0);
    mum = { ...mum, lean: mum.lean + 0.2 * writes, down: mum.down + 0.5 * writes + nod(p, 3.9) };
    mum = touch(mum, 'l', [board.x - 0.12 + 0.3 * wrote, board.y - 0.02 + 0.03 * Math.sin(p * 9) * writes, board.z + 0.2], writes);
    const dad = { ...yes(DAD, p, 15.5), side: 0.3 * writes };
    return {
      ...NONE, board, blind, doc, wrote, writes,
      days: seg(p, 6.2, 7.0) - seg(p, 19.2, 20), day: DAYS * clamp((p - 7.4) / 4.0) * (1 - seg(p, 19.9, 20)), dayOn: Math.max(p - 11.4, 0),
      say: { doc: { asks: ask }, 0: { yes: saying(p, 15.0) }, 1: { yes: saying(p, 15.5, 1.1) } },
      folk: parents(mum, dad, span(p, 0.1, 0.8, 5.0, 5.9) + span(p, 12.5, 13.2, 16.9, 17.8)), // (and in between: twenty-eight days beside it)
    };
  },
  // Melbourne: two come to learn from it, and nobody asks. For a hall they are asked; for a study there are forms.
  ({ p, n, r }) => {
    const second = isNo(n, r) ? 0 : 1; // whether the hall gets it
    const one = (a, stays = 6) => ({ here: p < a + stays ? seg(p, a, a + 1.7) : 1 - seg(p, a + stays + 1.3, a + stays + 3.0), wants: span(p, a + 1.8, a + 2.2, a + 3.3, a + 3.7), ask: asking(p, a + 3.4, 1.4), away: p > a + stays, says: a + 4.9, gives: seg(p, a + 5.7, a + 6.9), opens: span(p, a + 1.7, a + 2.1, a + 6.8, a + 7.15) }); // (open before anybody has said yes)
    const [h, s] = [one(3.6), one(13.2, 7.6)];
    const ask = h.ask;
    const forms = Math.max(p - 17.7, 0) * (p < 24 ? 1 : 0); // (seconds since the first)
    const hands = span(p, 16.7, 17.3, 20.2, 20.9);
    const flick = hands * Math.max(0, ...Array.from({ length: FORMS.n }, (_, i) => span(forms, i * FORMS.every - 0.16, i * FORMS.every + 0.02, i * FORMS.every + 0.04, i * FORMS.every + 0.22)));
    const looks = Math.max(s.wants, h.wants);
    const teaches = (n ? 1 : seg(p, 1.6, 2.3)) * (1 - span(p, 5.0, 5.4, 9.6, 10.2) - span(p, 14.6, 15.0, 21.6, 22.2));
    let doc = doctor({ asks: ask, side: -0.9 * looks * (1 - hands), turns: Math.max(0.55 * teaches, 0.85 * hands), pulls: teaches, blind: 0.5 + 0.2 * Math.sin(p * 0.9) });
    // The clipboard before him, and off it with them, one by one.
    doc = { ...doc, down: doc.down + 0.35 * hands * (1 - flick), l: mixed(doc.l, [-0.36, 0.66, 0.5], hands) };
    doc.r = mixed(doc.r, mixed([-0.02, 0.86, 0.68], [0.08, 1.0, 0.92], flick), hands);
    const mum = second ? yes(MUM, p, h.says) : no(MUM, p, h.says);
    const dad = second ? yes(DAD, p, h.says + 0.4) : { ...DAD, side: -0.5 * span(p, h.says, h.says + 0.4, h.says + 1.6, h.says + 2) };
    const [load, last] = [FORMS.n, (FORMS.n - 1) * FORMS.every + FORMS.flies];
    // (Its lid tries twice to come down on them.)
    const visitor = (who, it, gets) => {
      const w = comes(who, it.here, it.away);
      const sorry = gets || it === s ? 0 : span(p, it.says + 0.9, it.says + 1.3, it.says + 1.6, it.says + 2.0);
      const bag = { x: w.x - 0.66, z: w.z + 0.3, open: it === s ? span(p, 14.9, 15.3, 99, 100) - 0.22 * span(forms, last + 0.15, last + 0.4, last + 0.45, last + 0.6) - 0.16 * span(forms, last + 0.75, last + 0.95, last + 1.0, last + 1.15) : it.opens };
      const walker = { ...w, lean: 0.3 * it.wants, down: 0.5 * sorry + (it === s ? nod(p, 21.0) : nod(p, it.says + 1.0)), r: mixed(w.r, [0.36, 0.86, 0.5], it.wants) };
      return [touch(walker, 'l', [bag.x + GRIP[0], GRIP[1], bag.z + GRIP[2]], 1), bag];
    };
    const [[a, bagA], [b, bagB]] = [visitor(STUDY, s, false), visitor(HALL, h, second)];
    // Back a little at each that lands; and it is heavy.
    for (let i = 0; i < load; i++) { const hit = i * FORMS.every + FORMS.flies; const k = span(forms, hit - 0.1, hit, hit + 0.06, hit + 0.3); a.down += 0.3 * k; a.tall -= 0.03 * k; }
    a.lean += s.away ? -0.12 * a.walks : 0;
    // They look up at it, at him; and round at who comes in.
    const pupils = PUPILS.map((who, i) => {
      const k = n ? 1 : seg(p, i ? 0 : 0.25, i ? 2.1 : 2.35);
      const w = n ? who : { ...comes(who, k), x: mix(offOn(who, i).x, who.x, k) };
      return { ...w, side: (i ? -0.25 : -0.4) * teaches + (i ? 0.9 : 1.1) * looks * (w.walks ? 0 : 1), down: -0.12 * teaches + nod(p, 3.0 + i * 0.5) + nod(p, 11.2 + i * 0.7) };
    });
    return {
      ...NONE, doc,
      gives: second ? h.gives : 0, forms, bags: [bagA, bagB],
      say: { doc: { asks: ask }, 0: { yes: second ? saying(p, h.says) : 0, no: second ? 0 : saying(p, h.says) }, 1: { yes: second ? saying(p, h.says + 0.4, 1.1) : 0 }, 2: { study: s.wants }, 3: { hall: h.wants } },
      folk: [...withChild(mum, dad, span(p, 6.6, 7.2, 10.2, 11)), a, b, ...pupils],
      cam: { ...STATE.cam, x: -0.1, tx: -0.05, z: 13 },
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
  reel((n, r) => [[0, 13, mix(3, 6, r(1))], [13, 24.4, mix(6, 11, r(2))]], { seed: 16 }),
];

/** A form: a sheet with lines to fill in. */
function makeForm() {
  const g = new THREE.Group();
  g.add(slab(0.56, 0.4, 0.03, clay('#ffffff'), { r: 0.03, bevel: 0.008 }));
  [0.36, 0.42, 0.28].forEach((w, i) => {
    const o = slab(w, 0.035, 0.01, clay(INK.sky), { r: 0.016, bevel: 0.003 });
    o.position.set(w / 2 - 0.21, 0.1 - i * 0.1, 0.02);
    g.add(o);
  });
  return g;
}

const DAYS_AT = { x: 4.2, z: -2.4 }; // (behind the way of the recording, when it goes on)

export default ({ scene }) => asked({
  scene, name: 'family', journey: 3.4, near: NEAR, still: 3.4 + 14.2, places: PLACES, reels: AGAIN,
  folk: [{ tone: '#d7e2f3', hair: HAIR.dark, bun: true, size: 1.02 }, { tone: '#d7e2f3', hair: HAIR.fair, size: 1.1 }, { tone: ROLE.guide, hair: HAIR.grey }, { tone: '#a5b4f5', hair: HAIR.dark }, { tone: ROLE.nurse, size: 0.86 }, { tone: ROLE.other, size: 0.88 }],
  props(group, film, wanted, people) {
    // (High on its pole: their yes comes up over their heads, and the twenty-eight has to stay in sight.)
    const days = makeCalendar({ y: 3.15, word: 'DAY', heads: Array.from({ length: DAYS }, (_, i) => String(i + 1)) });
    const copy = screenOf(film, 1);
    const forms = Array.from({ length: FORMS.n }, makeForm);
    const cot = makeCot();
    const bags = [makeCase(INK.teal), makeCase(INK.iris)];
    group.add(days, copy, ...forms, cot, ...bags);
    return (s, { much, clock, far, unit }) => {
      // (Off they go looking where they go.)
      if (unit !== 3) [STUDY, HALL, ...PUPILS].forEach((who, i) => { people[2 + i].rotation.y = mix(who.ry, (i < 2 ? -0.5 : 1.5) * Math.PI, seg(who.x - s.folk[2 + i].x, 0, 0.5)); });
      bags.forEach((o, i) => {
        const bag = s.bags[i];
        o.visible = Math.abs(bag.x) < AWAY && much > 0.01;
        o.position.set(bag.x + far, 0, bag.z);
        o.scale.setScalar(Math.max(much, 0.001));
        o.open(bag.open);
      });
      cot.position.set(COT.x + far, 0, COT.z);
      cot.sleeps(clock);
      // It is rolled in from the side, as the days begin to count.
      const here = s.days;
      days.visible = here > 0.01 && much > 0.01;
      days.position.set(DAYS_AT.x + 4.5 * (1 - here), 0, DAYS_AT.z);
      days.rotation.y = -0.2;
      days.scale.setScalar(Math.max(much, 0.001));
      days.day(s.day, { per: 4 / DAYS, on: s.dayOn });
      // A copy: small, off the screen, over their head and into the case; and shut.
      {
        const [k, bag] = [s.gives, s.bags[1]];
        const [flies, sinks] = [seg(k, 0, 0.72), seg(k, 0.72, 1)];
        grow(copy, unit === 3 && k > 0.01 && k < 0.995 ? mix(0.12, 0.19, flies) * mix(1, 0.8, sinks) * much : 0);
        const from = on(s.box, -0.7, 0, 0.2);
        const to = [bag.x, SLOT + 0.42 - 0.6 * sinks, bag.z];
        copy.position.set(mix(from[0], to[0], flies), mix(from[1], to[1], flies) + 0.75 * Math.sin(Math.PI * flies), mix(from[2], to[2], flies));
        copy.rotation.set(0, 0.2 * (1 - flies), 0);
      }
      wanted.need[1] = s.gives > 0.01 && s.gives < 0.995;
      // The forms: off his hand, over their heads, and one on top of the other; there they stay.
      const [hx, hy, hz] = onBody(s.doc.r);
      const [c, n] = [Math.cos(s.doc.ry), Math.sin(s.doc.ry)];
      forms.forEach((o, i) => {
        const [k, bag] = [flying(s.forms, i), s.bags[0]];
        grow(o, unit === 3 && k > 0 && Math.abs(bag.x) < AWAY ? seg(k, 0, 0.12) * much : 0);
        // (Over it first, and only then down: whoever holds the case has a face.)
        const [goes, drops, lies] = [seg(k, 0, 0.74, (x) => x), seg(k, 0.66, 1, (x) => x * x), seg(k, 0.6, 0.85)];
        const turned = ((i * 7) % 5 - 2) * 0.06;
        o.position.set(mix(s.doc.x + hx * c + hz * n, bag.x, goes), mix(mix(hy + 0.12, 2.05, 1 - (1 - goes) ** 2.2), SLOT + 0.06 + i * FORMS.thick, drops), mix(s.doc.z - hx * n + hz * c, bag.z + 0.07, goes));
        o.rotation.set((-Math.PI / 2) * lies, turned * lies, 0.5 * Math.sin(2 * Math.PI * k) * (i % 2 ? -1 : 1) * (1 - lies), 'YXZ');
      });
    };
  },
});
