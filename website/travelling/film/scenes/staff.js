/**
 * The staff's say: "Do the staff have to agree?" (asks.js: he asks, they say it)
 *
 *   Leiden: three opportunities to opt out. The camera in his hand: may I? Then
 *     the recording: still? Then two others come in to see it, and stand before it: and now? Three
 *     plates on the screen, and each yes is a tick on one, and on the list he
 *     carries. In one round of three somebody says no: then the blind stays down.
 *     And three is only how often he asks. (The owner, 2026-12-24: "of course people
 *     have the right to opt out in hindsight as well".) They have been watching it
 *     together for a while, and one of the two would rather not, after all: a nod,
 *     and it is gone from the screen, the ticks with it.
 *   Vienna: he asks, they say so: out loud, for their hands are full (full.js). A nod,
 *     and there goes the topmost towel; he catches it. Late in it both begin to speak, and stop.
 *   Philadelphia: nobody is asked, they are told: with a megaphone, from much too
 *     near (megaphone.js). But when somebody from elsewhere would have it, to teach
 *     with, there is a hand up: first ask. And that he does without it.
 *   Melbourne: a word before the camera goes on, and a firm yes, of both, before
 *     the blind goes up. Then the list for whoever comes to the session, which is also a yes to its
 *     rules: a name on paper. (She turns out not to have finished it.) Until 2026-12-25 that name was the
 *     second yes; the unit's page says that one is spoken, or sent.
 */
import { HEAD, ROLE, asDrawn, clamp, ease, mix, onBody, seg, span } from '../kit.js';
import { reel } from '../life.js';
import { AWAY, FIRST, ONE, SCREEN, SECOND, STATE, asked, asking, doctor, mixed, no, nod, saying, touch, yes } from './asks.js';
import { ENDS, NO_LOAD, UNDER, makeLoads } from './full.js';
import { NO_HORN, STANDS, makeHorn } from './megaphone.js';

/** Two more, for the session: in front, before the screen, with their backs to us. (Behind the first two, one of them was not to be seen.) And the one from elsewhere. */
const THIRD = { ...ONE, x: -0.35, z: 2.05, ry: -2.88 };
const FOURTH = { ...ONE, x: -1.85, z: 1.95, ry: -3.4 };
const ACROSS = 8.4; // so far they walk, before everybody: from beyond `AWAY`, or they are seen waiting when the room comes in from aside
const GUEST = { ...ONE, x: -3.35, z: 0.75, ry: 0.9 };
/** Vienna's two, each with something to carry. */
const TOWELS = { ...FIRST, x: 2.38 };
const TRAY = { ...SECOND, x: 3.68, z: 0.42, ry: -0.75 };
/** (Each as far as the other: who goes off beside somebody does not end up in them.) */
const gone = (who, side = 1, on = 0) => ({ ...who, x: side * (AWAY + on + Math.max(0, side * who.x - 1.8)) });
/** On foot, from outside the window or to it: `k` 0 there, 1 here. */
const comes = (who, k, side = 1, back = false, from = 5) => ({ ...who, x: who.x + side * from * (1 - k), ry: k > 0.999 ? who.ry : mix((back ? side : -side) * (Math.PI / 2), who.ry, clamp((k - 0.8) / 0.2)), walks: k > 0.001 && k < 0.999 ? Math.min(1, (1 - k) * 8) : 0 });
const only = (a, b) => [a, b, gone(THIRD, 1, 1.5), gone(FOURTH), gone(GUEST, -1)];

/** Before his face; and theirs, over their ears. */
const SPEAKS = asDrawn([0.05, 0.62, 0.74]);
const EARS = [-1, 1].map((side) => asDrawn([side * (HEAD.r + 0.07), HEAD.y, 0.06]));

const LEIDEN = 20.6;
const SITS = 16.2; // they are watching it, for as long as that takes
/** Afterwards one takes it back. (The first time always.) */
const takesBack = (n, r) => n === 0 || r(7) < 0.5;
/** In some rounds somebody does not. */
const isNo = (n, r) => n === 1 || (n > 2 && r(5) < 0.33);

const PLACES = [
  // Leiden: three times
  ({ p, n, r }) => {
    const stop = isNo(n, r) ? (n === 1 || r(6) < 0.5 ? 1 : 2) : 3;
    const at = [0.4, 5.2, 10.0]; // when he asks
    const until = (i) => i < stop; // so far they say yes
    const w = [1.9, 2.2, 2.9]; // how long they think about it
    const end = stop < 3 ? at[stop] + 4.4 : 99;
    const sorry = stop === 3 && takesBack(n, r) ? SITS + 0.5 : 99; // after all
    const over = stop < 3 ? seg(p, end, end + 1) : 0;
    const late = LEIDEN - 1.5;
    const reset = Math.max(seg(p, late, LEIDEN - 0.1), over);
    const ask = at.map((s, i) => (i <= stop ? asking(p, s) : 0));
    const tick = at.map((s, i) => (until(i) ? seg(p, s + w[i] + 0.35, s + w[i] + 0.75) * (1 - reset) : 0));
    // The same on his list. (The first one when he has his hand free again.)
    const marks = [4.15, 7.55, 13.35].map((s, i) => (until(i) ? s : 99));
    const checks = marks.map((s) => seg(p, s + 0.2, s + 0.5) * (1 - reset));
    const marking = marks.map((s) => span(p, s - 0.25, s + 0.1, s + 0.4, s + 0.65));
    const on = until(0) ? seg(p, 3.3, 3.9) - seg(p, 4.7, 5.2) : 0;
    const holds = seg(p, 0, 0.35) * (1 - seg(p, 3.4, 3.8));
    // The blind: up a little to show it after it was made, all the way for the session.
    const peek = until(0) ? span(p, 5.1, 5.8, 8.6, 9.3) * 0.62 : 0;
    const blind = clamp(1 - peek - (stop === 3 ? seg(p, 14.4, 15.3) : 0) + seg(p, late, LEIDEN - 0.3));
    const pulls = Math.max(until(0) ? span(p, 4.55, 5.1, 5.7, 6.25) + span(p, 8, 8.6, 9.3, 9.85) : 0, stop === 3 ? span(p, 13.75, 14.4, 15.3, 15.85) : 0, stop === 3 ? span(p, late - 0.6, late, LEIDEN - 0.35, LEIDEN) : 0);
    let doc = doctor({ asks: ask[0] + ask[1] + ask[2], pulls: clamp(pulls), blind, cam: on });
    // It is held out, and then it goes on, to his forehead.
    doc = { ...doc, r: mixed(mixed(doc.r, [0.34, 0.98, 0.6], holds), [0.05, 1.42, 0.42], span(p, 3.0, 3.35, 3.6, 4.0) * (until(0) ? 1 : 0)) };
    const reads = Math.max(...marking, ...marks.map((s) => span(p, s - 0.6, s - 0.25, s + 0.4, s + 0.9)));
    doc = { ...doc, down: doc.down + 0.45 * reads + (sorry < 99 ? nod(p, sorry + 1.1) : 0), l: mixed(doc.l, [-0.36, 0.66, 0.5], reads) };
    doc.r = mixed(doc.r, [-0.04, 0.9, 0.66], Math.max(...marking));
    let [a, b] = [FIRST, SECOND];
    const say = { doc: { asks: Math.max(...ask) }, 0: {}, 1: {} };
    at.forEach((s, i) => {
      if (i > stop) return;
      if (until(i)) {
        a = yes(a, p, s + w[i]);
        say[0].yes = Math.max(say[0].yes || 0, saying(p, s + w[i]));
      } else {
        a = no(a, p, s + w[i]);
        say[0].no = saying(p, s + w[i], 2);
      }
      b = yes(b, p, s + w[i] + 0.35);
      say[1].yes = Math.max(say[1].yes || 0, saying(p, s + w[i] + 0.35, 1.2));
    });
    // The third time: again? She looks at us, and then says it once more.
    if (stop === 3) {
      const [us, sigh] = [span(p, 10.9, 11.3, 12.1, 12.6), span(p, 11.5, 11.8, 12.0, 12.4)];
      a = { ...a, ry: a.ry + 0.75 * us, down: a.down + 0.35 * sigh, tall: a.tall - 0.05 * sigh };
    }
    if (sorry < 99) {
      a = no(a, p, sorry);
      say[0].no = saying(p, sorry, 1.7);
      b = { ...b, side: b.side - 0.5 * span(p, sorry, sorry + 0.4, sorry + 1.6, sorry + 2.1) };
    }
    // They come in for the session, in good time. They look round when it is asked; and when there is none after all, at each other, and go.
    const leave = stop === 3 ? SITS + 1.4 : end + 0.2;
    const here = (stop >= 2 ? 1 : 0) * (p < 11 ? seg(p, 7.0, 10.4, ease.sine) : 1 - seg(p, leave, leave + 3, ease.sine));
    const round = span(p, 10.6, 11, 13, 13.5) + (stop < 3 ? 0 : span(p, SITS + 0.4, SITS + 0.6, SITS + 0.9, SITS + 1.1));
    const well = span(p, leave - 0.55, leave - 0.35, leave - 0.05, leave + 0.15);
    const [third, fourth] = [THIRD, FOURTH].map((who, i) => {
      const it = comes({ ...who, ry: who.ry + (p > 11 ? 2 * Math.PI : 0) }, here, 1, p > 11, ACROSS);
      return { ...it, side: -0.8 * round + (i ? -0.7 : 0.7) * well };
    });
    return {
      ...STATE,
      box: { ...SCREEN, y: 1.32 }, plates: 1, ticks: tick, blind, doc, set: holds, say, checks, reads,
      folk: [a, b, third, fourth, gone(GUEST, -1)],
      cam: { ...STATE.cam, x: 0.1, tx: 0.35, z: 12.3 },
      says: ask.findIndex((_, i) => i <= stop && p > at[i] - 0.3 && p < at[i] + 4.2),
    };
  },
  // Vienna: by word of mouth. They have their hands full.
  ({ p }) => {
    const [first, second] = [asking(p, 0.4), asking(p, 3.4, 1.4)];
    const both = span(p, 10.2, 10.45, 10.8, 11.3);
    const after = span(p, 11.2, 11.7, 12.3, 12.9);
    const blind = 1 - seg(p, 7.6, 8.5) + seg(p, 13.4, 14.3);
    const pulls = Math.max(span(p, 6.85, 7.6, 8.5, 9.15), span(p, 12.75, 13.4, 14.3, 14.8));
    // She nods, and there goes the topmost. He has it; he asks the other one with it in his hand; and back it goes.
    const off = seg(p, 2.6, 2.95, ease.in) - seg(p, 6.0, 6.5);
    const has = span(p, 2.4, 2.8, 6.3, 6.8);
    const reaches = span(p, 2.4, 2.8, 3.1, 3.5) + span(p, 5.6, 6.0, 6.3, 6.8);
    let [a, b] = [yes(TOWELS, p, 2.1), yes(TRAY, p, 5.0)];
    a = { ...a, ...UNDER, full: 1, ry: a.ry + 0.3 * after, side: a.side - 0.3 + 0.7 * after - 0.2 * both, lean: 0.12 * both, tall: a.tall + 0.03 * span(p, 2.6, 2.8, 3.0, 3.3) };
    b = { ...b, ...ENDS, full: 1, side: b.side - 0.8 * after, lean: 0.1 * both };
    let doc = doctor({ asks: Math.max(first, second), side: 0.12 * second, pulls, blind });
    doc = { ...doc, ry: doc.ry - 0.2 * reaches, lean: doc.lean + 0.25 * reaches, down: doc.down + 0.25 * span(p, 2.7, 3.0, 3.2, 3.5) };
    if (has > 0) doc.r = mixed(doc.r, [0.56, 1.2, 0.46], has);
    doc = touch(doc, 'r', [1.55, 1.12, 1.1], clamp(reaches));
    const [c, n] = [Math.cos(doc.ry), Math.sin(doc.ry)];
    const [x, y, z] = onBody(doc.r);
    return {
      ...STATE, blind, doc,
      load: { k: 1, off, shakes: [span(p, 2.2, 2.4, 2.8, 3.6) + 0.6 * both + 0.5 * span(p, 6.4, 6.5, 6.6, 7.2), span(p, 5.1, 5.3, 5.7, 6.4) + 0.6 * both], by: [doc.x + x * c + z * n, y + 0.15, doc.z - x * n + z * c], ry: doc.ry },
      say: { doc: { asks: Math.max(first, second) }, 0: { yes: saying(p, 2.1), shows: both * 0.9 }, 1: { yes: saying(p, 5.0), shows: both * 0.9 } },
      folk: only(a, b),
    };
  },
  // Philadelphia: they are told
  ({ p, n }) => {
    const told = span(p, 1.25, 1.45, 2.7, 3.0);
    const takes = span(p, 0.1, 0.55, 3.85, 4.25); // his hand is where it stands
    const up = span(p, 0.6, 1.15, 3.05, 3.7);
    // The first time they had not seen it coming.
    const ears = span(p, n ? 0.5 : 1.35, n ? 0.95 : 1.6, 3.0, 3.5);
    const loud = span(p, 1.25, 1.5, 2.6, 3.1);
    const back = span(p, 1.3, 1.65, 3.5, 4.2);
    const here = p < 9 ? seg(p, 4.6, 6.4) : 1 - seg(p, 13.4, 15.2);
    const wants = span(p, 6.5, 6.9, 8.4, 8.8);
    const goes = 0.22 * seg(p, 7.4, 8.1) + 0.78 * seg(p, 12.0, 13.0) - seg(p, 14.2, 15.6);
    const stop = span(p, 8.0, 8.3, 9.2, 9.7); // a hand up: wait
    const ask = asking(p, 9.2, 1.5);
    const pushes = Math.max(span(p, 6.9, 7.4, 8.1, 8.6), span(p, 11.6, 12.0, 13.0, 13.4), span(p, 13.9, 14.2, 15.6, 15.9));
    const box = { ...SCREEN, x: SCREEN.x - 0.5 * goes, z: SCREEN.z + 0.3 * goes };
    let doc = doctor({ asks: ask, x: 0.9 - 0.3 * goes, z: 0.3 + 0.2 * goes, side: -0.75 * Math.max(wants, pushes) * (1 - ask), box });
    doc = touch(doc, 'r', [box.x + 1.5, 1.2, box.z + 0.55], pushes);
    doc = { ...touch(doc, 'r', [STANDS[0], STANDS[1], STANDS[2]], takes), lean: doc.lean + 0.4 * takes * (1 - up) + 0.12 * loud, side: doc.side + 0.35 * takes * (1 - up), down: doc.down + 0.35 * takes * (1 - up) };
    doc.r = mixed(doc.r, SPEAKS, up);
    const [c, s] = [Math.cos(doc.ry), Math.sin(doc.ry)];
    const [hx, hy, hz] = onBody(doc.r);
    let [a, b] = [yes({ ...FIRST, x: FIRST.x + 0.3 }, p, 10.9), yes({ ...SECOND, x: 3.5, z: 0 }, p, 11.2)] /* (as far off as the horn is long) */;
    [a, b] = [a, b].map((who, i) => ({ ...who, l: mixed(who.l, EARS[0], ears), r: mixed(who.r, EARS[1], ears), x: who.x + (i ? 0 : 0.2) * back, z: who.z - (i ? 0.12 : 0.02) * back, lean: who.lean - (i ? 0.28 : 0.45) * loud, down: who.down + 0.12 * loud + nod(p, 3.4 + 0.3 * i) }));
    a = { ...a, lean: a.lean + 0.25 * stop, tall: a.tall + 0.06 * stop, l: mixed(a.l, [-0.4, 1.6, 0.3], stop) };
    const guest = comes(GUEST, here, -1, p > 9);
    return {
      ...STATE, box, doc,
      horn: { k: 1, up, ry: doc.ry, at: takes > 0.999 ? [doc.x + hx * c + hz * s, hy + 0.16 * up, doc.z - hx * s + hz * c] : STANDS },
      say: { doc: { shows: told, asks: ask }, 0: { yes: saying(p, 10.9) }, 1: { yes: saying(p, 11.2, 1.2) }, 4: { shows: wants } },
      folk: [a, b, gone(THIRD, 1, 1.5), gone(FOURTH), { ...guest, lean: 0.3 * wants, down: nod(p, 12.4), r: mixed(guest.r, [0.35, 0.95, 0.5], wants), l: mixed(guest.l, [-0.35, 0.95, 0.5], wants) }],
      cam: { ...STATE.cam, x: 0.3, tx: 0.35, z: 13 },
    };
  },
  // Melbourne: a word, then a firm yes; and the list, for the session
  ({ p }) => {
    const again = asking(p, 6.7);
    const ask = Math.max(asking(p, 0.4), again);
    const on = seg(p, 3.5, 4.0) - seg(p, 5.8, 6.3);
    const holds = seg(p, 0, 0.35) * (1 - seg(p, 3.5, 3.9));
    const out = span(p, 11.8, 12.4, 17.4, 18.0);
    // Written. No: there is more.
    const wrote = (0.7 * clamp((p - 13.4) / 1.7) + 0.3 * seg(p, 15.7, 16.5)) * (1 - seg(p, 18.4, 19));
    const writes = span(p, 12.9, 13.3, 16.6, 17);
    const blind = 1 - seg(p, 10.4, 11.3) + seg(p, 19.2, 20.1);
    const pulls = Math.max(span(p, 9.75, 10.4, 11.3, 11.8), span(p, 18.55, 19.2, 20.1, 20.5));
    const board = { ...STATE.board, k: out, x: mix(1.75, 1.72, out), y: mix(0.6, 0.52, out), z: mix(1.2, 1.42, out), ry: 0.35, tip: 0 };
    const pen = [board.x - 0.12 + 0.3 * wrote, board.y - 0.02 + 0.03 * Math.sin(p * 9) * writes, board.z + 0.2];
    let doc = doctor({ asks: ask, pulls, blind, cam: on, side: 0.1 * writes });
    doc = { ...doc, r: mixed(mixed(doc.r, [0.34, 0.98, 0.6], holds), [0.05, 1.42, 0.42], span(p, 3.1, 3.5, 3.75, 4.15)) };
    doc = touch(doc, 'l', [board.x - 0.27, board.y - 0.1, board.z + 0.06], out);
    // The second time both, and with all of themselves.
    const firm = (s) => 0.07 * span(p, s - 0.2, s + 0.1, s + 0.9, s + 1.3);
    let a = yes(yes(FIRST, p, 2.0), p, 8.6);
    a = { ...a, tall: a.tall + firm(8.6) };
    a = touch({ ...a, lean: a.lean + 0.1 * writes, down: a.down + 0.42 * writes }, 'l', pen, writes);
    a = touch(a, 'r', [board.x + 0.28, board.y - 0.12, board.z + 0.08], span(p, 12.4, 12.9, 17.1, 17.5));
    let b = yes(SECOND, p, 8.95);
    b = { ...b, tall: b.tall + firm(8.95), down: b.down + 0.35 * writes, side: b.side - 0.15 * writes };
    return {
      ...STATE, blind, doc, set: holds, board, wrote, writes,
      say: { doc: { asks: ask }, 0: { yes: Math.max(saying(p, 2.0), saying(p, 8.6)) }, 1: { yes: saying(p, 8.95) } },
      folk: only(a, b),
      says: p > 0.1 && p < 6 ? 0 : p > 6.4 && p < 11.6 ? 1 : -1,
    };
  },
];
const TOLD_AGAIN = [
  reel((n, r) => (isNo(n, r) ? [[0, LEIDEN, mix(1.5, 3, r(1))]] : [[0, SITS, mix(6, 11, r(1))], [SITS, LEIDEN, mix(1.5, 3, r(2))]]), { seed: 3 }),
  reel((n, r) => [[0, 9.4, mix(3, 6, r(1))], [9.4, 13, mix(3, 7, r(3))], [13, 14.8, mix(1.5, 3, r(2))]], { seed: 4 }),
  reel((n, r) => [[0, 4.2, mix(1, 2, r(1))], [4.2, 13.2, mix(3, 6, r(3))], [13.2, 16, mix(6, 10, r(2))]], { seed: 5 }),
  reel((n, r) => [[0, 18.4, mix(6, 11, r(1))], [18.4, 20.5, mix(1.5, 3, r(2))]], { seed: 6 }),
];

export default ({ scene }) => asked({
  scene, name: 'staff', journey: 5.2, still: 5.2 + 13.9, places: PLACES.map((place) => (it) => ({ horn: NO_HORN, load: NO_LOAD, ...place(it) })), reels: TOLD_AGAIN,
  folk: [{ tone: ROLE.nurse, size: 1.04 }, { tone: ROLE.guide, size: 1.08 }, { tone: ROLE.other }, { tone: ROLE.nurse }, { tone: ROLE.guide, size: 1.05 }],
  props(group, film, wanted, people) {
    const loads = makeLoads(group, people);
    const horn = makeHorn();
    group.add(horn);
    return (s, { much, clock, far }) => {
      loads.draw(s.load, clock, much);
      // (It stands in the room, as they do: it came gliding along through the hall, all by itself.)
      horn.draw(far ? { ...s.horn, at: [s.horn.at[0] + far, s.horn.at[1], s.horn.at[2]] } : s.horn, much);
    };
  },
});
