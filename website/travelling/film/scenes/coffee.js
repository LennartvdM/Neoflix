/**
 * coffee.js — one for whoever comes by.
 *
 * The owner, 2026-12-23: "While the two are staring at the screen the newcomer
 * also craves a cup of coffee and blue being a great host makes it for the
 * newcomer so they can both enjoy the coffee. The coffee then, once made,
 * doesn't loop out or disappear."
 *
 * So it happens once (`peer`, the first thing after the piece). From then on
 * there are two cups in that room, and they are where somebody put them.
 * Whose room it is goes by the same script as on the day alone (idle.js),
 * with a cup in either hand; the colleague by poses, at the seconds that
 * script says: whose walk takes longer is waited for.
 *
 *   const round = serves(MATE)
 *   round.host.at(t)             as `stands` (idle.js) wants it; round.lasts
 *   round.guest(t)               how the colleague stands, and: wants 0..1 (it is over their head), grabs (their hand is at `at`), has, sip, tip
 *   round.ready                  the second at which there is coffee in them; round.over: the second it changes hands
 *   homeward(s)                  told to go in the middle of it: back to the desk with whatever is in their hands. { s, takes }
 */
import { ease } from '../kit.js';
import { poses } from '../acting.js';
import { CUP, SEAT } from '../office.js';
import { REST, near, script } from './idle.js';

const { out: quick, sine } = ease;
const [GAP, BEHIND, FURTHER, MAKES, UP] = [{ x: 1.8, z: -1.2 }, { x: 1.72, z: -2.3 }, { x: 1.5, z: -4.0 }, { x: 0.98, z: -4.85 }, { x: 1.98, z: -0.22 }];
const [CORNER, BEFORE] = [{ x: 1.98, z: 0.78 }, { x: 1.0, z: 1.2 }]; // round the chair, to this side of the desk
/** Where they stand when it changes hands; and where that is. */
const [GIVES, GETS] = [{ x: 0.02, z: 0.95 }, { x: -1.86, z: 0.72 }];
const PASSED = [-0.92, 1.08, 1.02];
const [CLINK, CLINKS] = [[-0.79, 1.22, 1.02], [-1.03, 1.22, 1.02]];
const TRAY = [-0.11, 0.11].map((x) => [CUP.tray[0] + x, CUP.tray[1], CUP.tray[2]]);
const to = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

function hosts() {
  const s = script({ ...REST, free: 0, px: CUP.shelf[0], py: CUP.shelf[1], pz: CUP.shelf[2], pt: 0, level: 0 });
  const at = {};
  // The screen. The screen. Something beside them sighs.
  s.wait(1.9).to(0.4, { eyes: 0, look: 0.8, down: -0.05 }).wait(0.35);
  at.notices = s.t;
  // Up, to what is over that head. Oh! But of course!
  s.to(0.35, { down: -0.4 }).wait(0.35).to(0.18, { tall: 1.12, lean: -0.2, down: -0.1 }, quick).wait(0.12);
  s.also(0, 0.4, { off: 1 }).to(0.45, { turn: s.way(SEAT.turn + 0.7), look: 0.1, tall: 1, lean: 0.2 });
  s.to(0.2, { down: 0.4 }).to(0.22, { down: 0 }).to(0.2, { down: 0.35 }).to(0.22, { down: 0.05 });
  s.to(0.45, { turn: s.way(SEAT.turn), look: 0, lean: 0.35 }).other_takes(CUP.desk).also(0, 0.3, { lean: 0.06 });
  at.leaves = s.t;
  s.gets_up(0.85).wait(0.05).walk([GAP, BEHIND, FURTHER, MAKES], 1.9, Math.PI);
  // A clean one. And what is left in the other goes.
  s.also(0, 0.4, { lean: 0.25, down: 0.3 }).takes(CUP.shelf);
  s.to(0.3, { turn: s.way(to(MAKES, { x: CUP.tray[0], z: CUP.tray[2] })) });
  s.set({ bx: CUP.tray[0], by: CUP.tray[1] + 0.13, bz: CUP.tray[2] + 0.06 }).to(0.4, { reach2: 1 }).to(0.3, { tip2: -1.5 }).also(0, 0.3, { level2: 0 }).wait(0.35).to(0.3, { tip2: 0 });
  // Both of them under it.
  const [a, b] = TRAY;
  s.key(s.t, s.t + 0.3, { bx: a[0], by: a[1], bz: a[2] });
  s.wait(0.3).set({ held2: 0, qx: a[0], qy: a[1], qz: a[2], qt: s.now.turn }).also(0.02, 0.1, { carry2: 0 }).also(0.12, 0.35, { reach2: 0 });
  s.set({ level: 0 }).puts(b);
  s.to(0.3, { press: 1 }).to(0.12, { tall: 0.97 }).also(0, 0.3, { tall: 1 }).also(0, 0.2, { pours: 1 }).wait(0.1).also(0, 0.4, { press: 0, lean: 0.06, down: 0.15 });
  s.also(0.1, 2.0, { level: 0.95, level2: 0.95 }, (k) => k);
  // Meanwhile, on their toes; over their shoulder: coming!
  s.wait(0.35).to(0.4, { tall: 1.08, look: -1.1, down: -0.1, roll: 0.05 }).wait(0.7).to(0.35, { look: 0, down: 0.3, tall: 1, roll: 0 }).wait(0.25);
  s.also(0, 0.2, { pours: 0 }).wait(0.2);
  at.ready = s.t;
  // One in either hand.
  s.key(s.t, s.t, { ax: b[0], ay: b[1], az: b[2], bx: a[0], by: a[1], bz: a[2] }, (k) => (k < 1 ? 0 : 1));
  s.to(0.45, { reach: 1, reach2: 1, lean: 0.25 }).set({ held: 1, held2: 1 }).also(0, 0.12, { carry: 1, carry2: 1 }).wait(0.12).to(0.4, { reach: 0, reach2: 0, lean: 0 });
  at.back = s.t;
  // Careful now: they are full.
  s.also(0.2, 0.4, { down: 0.35 }).walk([FURTHER, BEHIND, GAP, UP, CORNER, BEFORE, GIVES], 1.5, to(GIVES, GETS));
  s.also(0, 0.3, { down: 0.05 });
  at.comes = s.t;
  s.key(s.t, s.t, { ax: PASSED[0], ay: PASSED[1], az: PASSED[2] }, (k) => (k < 1 ? 0 : 1)).to(0.5, { reach: 1, lean: 0.3 }).wait(0.12);
  at.over = s.t;
  s.set({ held: 0 }).also(0.12, 0.35, { reach: 0, carry: 0, lean: 0.05 }).wait(0.75);
  // Cheers.
  s.key(s.t, s.t, { bx: CLINK[0], by: CLINK[1], bz: CLINK[2] }, (k) => (k < 1 ? 0 : 1)).to(0.4, { reach2: 1, lean: 0.25 }, quick);
  at.clink = s.t;
  s.also(0.05, 0.35, { reach2: 0, lean: 0.05 }).wait(0.3).to(0.4, { sip2: 1, down: 0 }).to(0.3, { tip2: 1, down: -0.3, lean: -0.1 }).wait(0.5).to(0.3, { tip2: 0, down: 0.02, lean: 0.05 });
  s.to(0.3, { sip2: 0, tall: 1.08, down: -0.12 }).wait(0.35).to(0.35, { tall: 1, down: 0.05 }); // Ahh.
  at.drank = s.t;
  s.walk([BEFORE, CORNER, UP], 1.7).sits_down(0.9).settles();
  s.also(0, 0.4, { lean: 0.4, down: 0.2 }).other_puts(CUP.desk).to(0.4, { lean: 0.06, off: 0, down: 0.05, free: 0 });
  at.sits = s.t;
  return { s, at };
}

/** `base`: how the colleague stands before and after; they look at the screen. */
export function serves(base) {
  const { s, at } = hosts();
  const SEES = base.turn;
  const { x, z } = base;
  const stand = { ...base, wants: 0, grabs: 0, ax: 0, ay: 0, az: 0, has: 0, sip: 0, tip: 0, near: 0, shy: 0, gait: 0 };
  const go = (r) => r.sort((p, q) => p[0] - q[0]);
  const rows = {};
  /** From `a` on, there after `d`: whatever it was until then. */
  const on = (a, d, values, how = sine) => {
    for (const f in values) {
      const row = (rows[f] ??= [[0, stand[f]]]);
      const last = row.at(-1);
      row.push([Math.max(a, last[0]), last[1]], [Math.max(a, last[0]) + Math.max(d, 0.01), values[f], how]);
    }
  };
  const [HOT, WALL] = [to(base, { x: CUP.desk[0], z: CUP.desk[2] }), to(base, MAKES)];
  const [FACES, L] = [to(GETS, GIVES), at.leaves];
  // It smells of it. If only …
  on(0.1, 0.5, { turn: HOT, lean: 0.5, down: 0.3, look: 0 });
  on(0.75, 0.35, { wants: 1 }, quick);
  on(0.9, 0.5, { tall: 1.08, lean: 0.3, down: -0.1 });
  on(1.5, 0.6, { tall: 0.94, down: 0.25, roll: 0.1 }); // (a sigh)
  // Caught. Oh, no, please! Well …
  on(at.notices + 0.75, 0.2, { tall: 1.1, lean: -0.25, down: 0, roll: 0, turn: 1.75 }, quick);
  on(at.notices + 0.85, 0.25, { shy: 1 });
  on(at.notices + 2.0, 0.4, { shy: 0, tall: 1, lean: 0.1 });
  on(L - 0.2, 0.2, { down: 0.45 });
  on(L + 0.05, 0.25, { down: 0.05 });
  // They look after them; the screen; is it coming? On their toes, over the desk.
  on(L + 0.9, 1.6, { turn: WALL });
  on(L + 3.4, 0.6, { turn: SEES });
  on(L + 5.4, 0.6, { turn: WALL, tall: 1.09, lean: 0.25 });
  on(at.ready + 0.2, 0.3, { tall: 1, lean: 0.05 });
  // There it comes: round to them, to this side.
  on(at.back + 1.4, 2.2, { turn: 1.75 });
  on(at.comes - 1.9, 1.4, { x: GETS.x, z: GETS.z, turn: FACES });
  on(at.comes - 1.9, 0.2, { gait: 1 });
  on(at.comes - 0.7, 0.2, { gait: 0 });
  on(at.comes - 0.3, 0.3, { down: 0.25, wants: 0 });
  on(at.over - 0.6, 0.01, { ax: PASSED[0], ay: PASSED[1], az: PASSED[2] });
  on(at.over - 0.5, 0.5, { grabs: 1, lean: 0.3 });
  on(at.over, 0.01, { has: 1 });
  on(at.over + 0.12, 0.4, { grabs: 0, lean: 0.05 });
  // How that smells.
  on(at.over + 0.35, 0.3, { sip: 0.7, tall: 1.06 });
  on(at.clink - 0.42, 0.01, { ax: CLINKS[0], ay: CLINKS[1], az: CLINKS[2] });
  on(at.clink - 0.4, 0.4, { grabs: 1, lean: 0.25, sip: 0, tall: 1, down: 0.05 }, quick);
  on(at.clink + 0.05, 0.35, { grabs: 0, lean: 0.05 });
  on(at.clink + 0.4, 0.4, { sip: 1 });
  on(at.clink + 0.85, 0.3, { tip: 1, down: -0.3, lean: -0.1 });
  on(at.clink + 1.9, 0.3, { tip: 0, down: 0, lean: 0.05 });
  on(at.clink + 2.25, 0.3, { sip: 0, tall: 1.12, down: -0.2 }, quick); // Oh yes.
  on(at.clink + 2.8, 0.4, { tall: 1, down: 0.05 });
  // And back to what they were at: with a cup in their hand it is still better.
  on(at.drank + 0.2, 1.5, { x, z, turn: SEES });
  on(at.drank + 0.2, 0.2, { gait: 1 });
  on(at.drank + 1.5, 0.2, { gait: 0 });
  on(at.drank + 2.9, 0.4, { sip: 1 });
  on(at.drank + 3.35, 0.3, { tip: 1, down: -0.3, lean: -0.08 });
  on(at.drank + 4.2, 0.3, { tip: 0, down: 0.05, lean: 0.05 });
  on(at.drank + 4.55, 0.4, { sip: 0 });
  const puts = Math.max(at.drank + 5.4, at.sits - 0.4);
  on(puts, 0.55, { near: 1, lean: 0.5, turn: SEES + 0.1 });
  on(puts + 0.6, 0.01, { has: 0 });
  on(puts + 0.72, 0.5, { near: 0, lean: base.lean, turn: SEES });
  for (const f of ['down', 'roll', 'look', 'tall']) on(puts + 0.7, 0.4, { [f]: base[f] });
  const guest = poses(go(Object.entries(rows).flatMap(([f, row]) => row.map(([t, v, how]) => [t, { [f]: v }, how]))));
  return { host: s, guest: (t) => ({ ...stand, ...guest(t) }), ready: at.ready, over: at.over, leaves: at.leaves, lasts: Math.max(at.sits, puts + 1.25) + 0.2 };
}

/** That's it, we're off! With whatever they have in their hands, to the desk. */
export function homeward(from) {
  const s = script(from);
  const up = s.now.up > 0.5;
  s.also(0, 0.25, { press: 0, pours: 0, gait: 0, tip: 0, tip2: 0, sip: 0, sip2: 0, reach: 0, reach2: 0, look: 0, roll: 0, off: 1, carry: s.now.held, carry2: s.now.held2, eyes: 0 });
  s.to(0.14, { tall: 0.92, down: 0 }).to(0.2, { tall: 1.1, lean: -0.2 }, quick);
  if (up) {
    s.key(s.t, s.t + 0.15, { up: 1, y: 0 }).also(0, 0.25, { tall: 1, lean: 0.16 });
    if (s.now.z > 0.3) s.walk([...(s.now.x < 1 ? [BEFORE] : []), ...(s.now.x < 1.7 ? [CORNER] : []), UP], 2.8);
    else if (Math.hypot(s.now.x - UP.x, s.now.z - UP.z) > 0.35) s.back_to_desk(2.8);
    s.sits_down(0.5);
  } else s.key(s.t, s.t + 0.2, { up: 0, x: SEAT.x, y: SEAT.y, z: SEAT.z }).to(0.4, { turn: SEAT.turn + near(s.now.turn - SEAT.turn), tall: 1 }).to(0.2, { turn: s.way(SEAT.turn) });
  if (s.now.held2) s.also(0, 0.3, { lean: 0.35 }).other_puts(CUP.desk);
  if (s.now.held) s.also(0, 0.3, { lean: 0.35 }).puts(CUP.spare);
  s.to(0.25, { lean: 0.06, off: 0, down: 0.05, tall: 1, eyes: 0 });
  return { s, takes: s.t };
}
