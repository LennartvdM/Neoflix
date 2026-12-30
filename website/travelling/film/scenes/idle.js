/**
 * idle.js — a day at the desk, when you don't know yet what to do.
 *
 * The owner, 2026-12-22: "Before that step he doesn't yet know what to do, he
 * watches it, gets bored, spins his chair, starts walking to the back, to the
 * window, gazing outside. Sips a cup of coffee, notices its cold gets a fresh
 * cup of coffee, arbitrarily repeats these motions in random order".
 *
 * Not acts that all begin and end in the same place (lives.js), but one long
 * script that writes itself as time goes on, because things stay how they were
 * left: the chair as they got off it, the cup on the sill where they forgot
 * it; it gets cold there, and only a cold cup is exchanged for a fresh one.
 * What comes next is drawn from chance (`rnd`) out of what can come next. The
 * same second is always the same picture.
 *
 *   const day = idler()
 *   day.at(t)                  everything, at second t since they sat down (see `REST`)
 *   day.warm(t)                how warm the coffee is, 1 … 0; it steams above `COLD`
 *   day.speeds, day.stops      how the film ran, and when it stood still, as far as it is known (playback.js)
 *   stands(s, t)               what of it `who.put` and `room.draw` want: { one, chair, cup }
 *   script(from, t)            the same way of writing, from any moment on: `notes` brings them back with it
 */
import * as THREE from 'three';
import { clamp, ease, mix, rnd, seg, v3 } from '../kit.js';
import { grasp, hold } from '../acting.js';
import { glances } from '../improv.js';
import { CUP, DESK, MONITOR, SEAT } from '../office.js';
import { from as placeOf } from './troupe.js';

const TAU = Math.PI * 2;
export const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const { out: quick, in: falls, sine } = ease;
const even = (k) => k;
const jump = (k) => (k < 1 ? 0 : 1);

/**
 * Where one can go. The desk and the board leave little room between them:
 * one goes through there sideways, and thinner than one is (`stands`).
 */
const UP = { x: 1.98, z: -0.22 }; // beside the chair
const GAP = { x: 1.8, z: -1.2 };
const BEHIND = { x: 1.72, z: -2.3 };
const FURTHER = { x: 1.5, z: -4.0 };
const AROUND = { x: 0.3, z: -4.1 }; // behind the desk, on the way to the other side of it
const BACK = { x: -0.5, z: -2.5 }; // behind the screen, out of sight
const PEEPS = { x: -1.95, z: -2.35 }; // and past its edge
const WINDOW = { x: -3.65, z: -5.65 }; // left of the screen: the coffee is on the right
const MAKES = { x: 0.94, z: -4.9 }; // before the machine
const [CX, , CZ] = CUP.tray;
const TO_MACHINE = Math.atan2(CX - MAKES.x, CZ - MAKES.z);
const OFF = 1.96; // the way they get off the chair

/** Sitting, with their eyes on the screen and one hand on the thing that stops it. */
export const REST = {
  x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn, tall: 1, lean: 0.06, roll: 0, look: 0, down: 0.05, tilt: 0,
  eyes: 1, free: 1, // on the screen; and in how far they wander from it
  up: 0, off: 0, gait: 0, ph: 0, // on their feet; the right hand is not on the desk; walking, and how far into it
  chair: SEAT.turn,
  // their hands
  chin: 0, behind: 0, wide: 0, edge: 0, high: 0, push: 0, press: 0, shout: 0,
  // the cup: in their hand or not, where it stands, what the hand is after, before them, at their mouth, tipped
  held: 0, px: CUP.desk[0], py: CUP.desk[1], pz: CUP.desk[2], pt: SEAT.turn, reach: 0, ax: CUP.desk[0], ay: CUP.desk[1], az: CUP.desk[2], carry: 0, sip: 0, tip: 0, level: 0.7, pours: 0,
  // and one in the other hand (coffee.js): the same
  held2: 0, qx: CUP.desk[0], qy: CUP.desk[1], qz: CUP.desk[2], qt: 0, reach2: 0, bx: CUP.desk[0], by: CUP.desk[1], bz: CUP.desk[2], carry2: 0, sip2: 0, tip2: 0, level2: 0.7,
};
const COLD = 0.3;

/** Writes what happens, one thing after the other. */
class Script {
  constructor(from, t) {
    this.t = t;
    this.now = { ...REST, ...from };
    this.rows = {};
    for (const f in this.now) this.rows[f] = [[t, this.now[f], even]];
    this.fresh = -1e9; // when it was poured
    this.sips = [];
  }
  /** `values` are reached at second `b`, from where they are at `a`. */
  key(a, b, values, how = sine) {
    for (const f in values) {
      const row = this.rows[f];
      // What was still on its way is taken over from where it has got to.
      while (row.length > 1 && row[row.length - 2][0] >= a) row.pop();
      const last = row[row.length - 1];
      if (last[0] > a && row.length > 1) {
        const [t0, v0] = row[row.length - 2];
        const [t1, v1, old] = last;
        const cut = (a - t0) / (t1 - t0);
        const got = old(cut);
        row[row.length - 1] = [a, mix(v0, v1, got), (k) => (got ? old(k * cut) / got : k)];
      } else if (a > last[0] + 1e-6) row.push([a, last[1], even]);
      row.push([Math.max(b, a), values[f], how]);
      this.now[f] = values[f];
    }
    return this;
  }
  /** What is on the chair turns the chair. */
  all(v) {
    return 'turn' in v && !this.now.up ? { ...v, chair: v.turn } : v;
  }
  to(dt, values, how) {
    this.key(this.t, this.t + dt, this.all(values), how);
    this.t += dt;
    return this;
  }
  /** The same, meanwhile: nothing waits for it. */
  also(wait, dt, values, how) {
    return this.key(this.t + wait, this.t + wait + dt, this.all(values), how);
  }
  set(values) {
    return this.key(this.t, this.t, values, jump);
  }
  wait(dt) {
    this.t += dt;
    return this;
  }
  /** The nearest way to look `angle`. */
  way(angle) {
    return this.now.turn + near(angle - this.now.turn);
  }
  at(t) {
    const s = {};
    for (const f in this.rows) {
      const row = this.rows[f];
      let [a, b] = [0, row.length - 1];
      while (a < b) {
        const m = (a + b + 1) >> 1;
        if (row[m][0] <= t) a = m;
        else b = m - 1;
      }
      const next = row[a + 1];
      s[f] = !next || t <= row[a][0] ? row[a][1] : mix(row[a][1], next[1], next[2]((t - row[a][0]) / (next[0] - row[a][0])));
    }
    return s;
  }

  // ── on their feet ──
  /** Past `stops`, evenly, in a line without corners; `last`: the way they look at the end of it, if not ahead. */
  walk(stops, pace = 1.45, last = null) {
    if (stops.length === 1 && Math.hypot(stops[0].x - this.now.x, stops[0].z - this.now.z) < 0.08) return this.to(0.1, { x: stops[0].x, z: stops[0].z });
    const points = [this.now, ...stops].map(({ x, z }) => v3(x, 0, z));
    const line = points.length > 2 ? new THREE.CatmullRomCurve3(points, false, 'centripetal') : new THREE.LineCurve3(...points);
    const long = line.getLength();
    const D = long / pace + 0.35;
    const n = Math.max(6, Math.round(D / 0.07));
    const [p, q] = [v3(), v3()];
    // Off gently, and gently still again.
    const goes = (k) => {
      const e = 0.16;
      const v = (u) => (u < e ? (u * u) / (2 * e) : u > 1 - e ? 1 - e - ((1 - u) * (1 - u)) / (2 * e) : u - e / 2);
      return v(k) / (1 - e);
    };
    const t0 = this.t;
    const turn0 = this.now.turn;
    const ph0 = this.now.ph;
    let turn = turn0;
    for (let i = 1; i <= n; i += 1) {
      const k = goes(i / n);
      line.getPointAt(clamp(k), p);
      line.getTangentAt(clamp(k), q);
      turn += near(Math.atan2(q.x, q.z) - turn);
      let faces = mix(turn0 + near(turn - turn0), turn, 1);
      faces = mix(turn0, faces, seg(i / n, 0, Math.min(0.55 / D, 0.6)));
      if (last != null) faces = mix(faces, faces + near(last - faces), seg(i / n, 1 - Math.min(0.6 / D, 0.6), 1));
      this.key(t0 + ((i - 1) / n) * D, t0 + (i / n) * D, { x: p.x, z: p.z, turn: faces, ph: ph0 + (Math.PI * k * Math.max(1, Math.round(long / Math.max(0.62, pace * 0.55))))}, even);
    }
    this.key(t0, t0 + 0.3, { gait: 1 }).key(t0 + D - 0.35, t0 + D, { gait: 0 });
    this.t = t0 + D;
    // (Every step is the same one.)
    return this.set({ ph: 0 });
  }
  gets_up(fast = 1) {
    this.also(0, 0.25 * fast, { eyes: 0, look: 0, off: 1, chin: 0, edge: 0, wide: 0, free: 0, tilt: 0 });
    this.to(0.5 * fast, { turn: this.way(OFF), tall: 0.93, lean: 0.35, roll: 0 });
    this.to(0.1, { tall: 0.9 });
    this.set({ up: this.now.up });
    this.key(this.t, this.t + 0.34, { up: 1 });
    this.to(0.2, { x: mix(SEAT.x, UP.x, 0.55), z: mix(SEAT.z, UP.z, 0.55), y: SEAT.y + 0.1, tall: 1.08, lean: 0.1 }, even);
    this.to(0.18, { ...UP, y: 0, tall: 1.03 }, quick);
    return this.to(0.14, { tall: 0.93 }).also(0, 0.3, { tall: 1, lean: 0.06 });
  }
  sits_down(fast = 1) {
    this.to(0.4 * fast, { turn: this.way(OFF), tall: 0.95, lean: 0.12, look: 0, down: 0.05 });
    this.to(0.14, { tall: 0.88 });
    this.to(0.24, { x: mix(SEAT.x, UP.x, 0.4), z: mix(SEAT.z, UP.z, 0.4), y: SEAT.y + 0.16, tall: 1.08, lean: 0 }, even);
    this.to(0.18, { x: SEAT.x, z: SEAT.z, y: SEAT.y, tall: 0.97 }, quick);
    this.key(this.t - 0.1, this.t + 0.3, { up: 0 });
    // (The chair as they left it: from now on it goes round with them.)
    this.set({ chair: this.now.turn });
    this.now.up = 0;
    this.to(0.12, { tall: 0.86 });
    this.also(0, 0.35, { tall: 1.02 });
    return this.to(0.6 * fast, { turn: this.way(SEAT.turn), lean: 0.06, eyes: 1 });
  }
  /** Half round on the chair, to us; and to the screen again. */
  to_us(on = true) {
    return on ? this.also(0, 0.3, { eyes: 0, look: 0 }).to(0.6, { turn: this.way(SEAT.turn + 1.45) }) : this.to(0.6, { turn: this.way(SEAT.turn), eyes: 1 });
  }
  /** Once round is the same as not at all. */
  settles() {
    return this.set({ turn: SEAT.turn, chair: SEAT.turn });
  }
  back_to_desk(fast = 1.45) {
    const z = this.now.z;
    return this.walk([...[this.now.x < -0.5 ? AROUND : FURTHER, BEHIND, GAP].filter((p) => p.z > z + 0.3), UP], fast);
  }

  // ── the coffee ──
  after([ax, ay, az]) {
    return this.set({ ax, ay, az });
  }
  takes(place) {
    this.after(place).to(0.5, { reach: 1 }).set({ held: 1 });
    this.also(0, 0.15, { carry: 1 });
    return this.wait(0.15).to(0.4, { reach: 0 });
  }
  puts(place) {
    return this.lets_go(place).wait(0.12).to(0.4, { reach: 0 });
  }
  /** There it stands; the hand is still at it. */
  lets_go(place) {
    this.after(place).to(0.55, { reach: 1 }).set({ held: 0, px: place[0], py: place[1], pz: place[2], pt: this.now.turn });
    return this.also(0.02, 0.1, { carry: 0 });
  }
  /** The same, with the other hand. */
  other_takes([bx, by, bz]) {
    this.set({ bx, by, bz }).to(0.5, { reach2: 1 }).set({ held2: 1 });
    this.also(0, 0.15, { carry2: 1 });
    return this.wait(0.15).to(0.4, { reach2: 0 });
  }
  other_puts([bx, by, bz]) {
    this.set({ bx, by, bz }).to(0.55, { reach2: 1 }).set({ held2: 0, qx: bx, qy: by, qz: bz, qt: this.now.turn });
    return this.also(0.02, 0.1, { carry2: 0 }).wait(0.12).to(0.4, { reach2: 0 });
  }
  drinks(times = 1) {
    this.to(0.5, { sip: 1, down: 0.02 });
    for (let i = 0; i < times; i += 1) {
      this.to(0.32, { tip: 1, down: -0.32, lean: this.now.lean - 0.12 }).wait(0.35);
      this.sips.push(this.t);
      this.also(0, 0.3, { level: Math.max(this.now.level - 0.14, 0.12) });
      this.to(0.34, { tip: 0, down: 0.02, lean: this.now.lean + 0.12 });
      if (i < times - 1) this.wait(0.55);
    }
    return this.also(0, 0.45, { sip: 0, down: 0.08 }).wait(0.5);
  }
  /** Ugh. A look into it: that is why. */
  is_cold() {
    this.to(0.5, { sip: 1, down: 0.02 }).to(0.3, { tip: 1, down: -0.3 }).wait(0.22);
    this.sips.push(this.t);
    this.also(0, 0.3, { level: Math.max(this.now.level - 0.05, 0.12) });
    this.to(0.16, { tip: 0, sip: 0.45, tall: 1.1, lean: -0.55, down: 0.1, eyes: 0 }, quick).wait(0.3);
    this.to(0.35, { tall: 1, lean: 0.12, sip: 0.35, down: 0.75, look: 0 });
    return this.wait(0.35).to(0.25, { tilt: 0.24 }).wait(0.65).to(0.3, { tilt: 0 }).also(0, 0.4, { sip: 0, down: 0.05 }).wait(0.3);
  }
  /** At the machine: away with that, and a fresh one. */
  brews() {
    const [x, y, z] = CUP.tray;
    this.after([x - 0.02, y + 0.13, z + 0.06]).to(0.5, { reach: 1, down: 0.35, lean: 0.25 });
    this.to(0.4, { tip: -1.5 }).also(0, 0.35, { level: 0 }).wait(0.5).to(0.35, { tip: 0 });
    this.key(this.t, this.t + 0.35, { ax: x, ay: y, az: z }).wait(0.35);
    this.set({ held: 0, px: x, py: y, pz: z, pt: this.now.turn }).also(0.02, 0.1, { carry: 0 }).wait(0.12);
    this.to(0.35, { reach: 0, press: 1 }).to(0.12, { tall: 0.97 }).also(0, 0.3, { tall: 1 }).also(0, 0.2, { pours: 1 }).wait(0.1).also(0, 0.45, { press: 0, lean: 0.06, down: 0.15 });
    this.also(0.1, 2.0, { level: 0.95 }, even);
    // Meanwhile: on their toes, off them; out of the window.
    this.wait(0.5).to(0.4, { tall: 1.07, look: -0.7, down: -0.05 }).wait(0.45).to(0.3, { tall: 0.98 }).to(0.35, { look: 0, down: 0.3, tall: 1 });
    this.also(0, 0.2, { pours: 0 });
    this.fresh_at(this.t);
    this.wait(0.35).takes(CUP.tray);
    // How that smells.
    return this.to(0.45, { sip: 0.8, down: 0.25, lean: 0.12 }).to(0.4, { tall: 1.08, lean: -0.1, down: -0.12 }).wait(0.4).to(0.4, { sip: 0, tall: 1, lean: 0.06, down: 0.05 });
  }
  fresh_at(t) {
    this.pour = [...(this.pour || []), t];
  }
  warm(t) {
    const since = (this.pour || []).filter((at) => at <= t).at(-1);
    if (since == null) return this.kept ? clamp(this.kept(t)) : 0;
    const drunk = this.sips.filter((at) => at > since && at <= t).reduce((n, at) => n + seg(t, at, at + 0.6), 0);
    return clamp(1 - (t - since) / 75 - 0.13 * drunk) * seg(t, since - 0.01, since + 0.5);
  }
}

/** Whatever can come next. `can`: is it possible now; `then`: and so it goes. */
const THINGS = {
  // It runs. They have seen this by now; that bit once more?
  watches: { then(s, r) {
    s.also(0, 0.4, { free: 0 }).to(0.7, { lean: 0.42, tall: 0.98 });
    if (s.beats.length > 2 && r(1) > 0.35) {
      s.wait(0.5).to(0.2, { push: 1 }).also(0, 0.2, { push: 0 });
      const [a, back, on, on2] = [s.t, s.t + 0.6, s.t + 1.5, s.t + 1.9 + r(2)];
      s.speeds.push([a, 0], [back, -1.6], [on, 0], [on2, 1]);
      s.stops.push([a, on2]);
      s.wait(0.5).to(0.4, { lean: 0.2 }).wait(0.9).to(0.5, { lean: 0.6 });
      s.t = Math.max(s.t, on2);
    }
    const long = s.beats.length > 2 ? 1 : 0.3; // (the first time it is soon seen)
    s.wait((1.2 + 1.2 * r(3)) * long).to(0.4, { tilt: 0.18 }).wait((0.9 + r(4)) * long).to(0.45, { tilt: 0 }).to(0.7, { lean: 0.06, tall: 1 });
  } },
  // What is there to look for? Nearer, then: one side, the other side. Or is there more of it behind?
  searches: { then(s, r) {
    s.also(0, 0.4, { free: 0 }).to(0.5, { lean: 1.05, tall: 0.94, down: 0.05 }).wait(0.3);
    s.to(0.45, { roll: 0.2, tilt: 0.3 }).wait(0.35 + 0.3 * r(1)).to(0.55, { roll: -0.2, tilt: -0.3 }).wait(0.35 + 0.3 * r(2));
    s.to(0.4, { roll: 0, tilt: 0, lean: 0.06, tall: 1 }).wait(0.25);
    s.gets_up().walk([GAP, BEHIND, BACK], 1.75, Math.PI * 2);
    // Nothing at the back. And round the edge of it: it goes on, there at the front.
    s.wait(0.35).to(0.5, { ...PEEPS, roll: 0.22, look: 0.75, down: 0.1 }).wait(0.75 + 0.4 * r(3)).to(0.3, { tall: 1.08, look: 0.2, down: -0.05 }).wait(0.5);
    s.to(0.45, { ...BACK, roll: 0, look: 0, down: 0.05, tall: 1 }).back_to_desk(1.7).sits_down().settles().also(0, 0.4, { off: 0 });
  } },
  // On one hand. On that hand they slowly go down.
  bored: { then(s, r) {
    s.also(0, 0.4, { free: 0 }).to(0.7, { chin: 1, lean: 0.5, tilt: 0.2, tall: 0.96 });
    s.to(1.7 + r(1), { tall: 0.83, tilt: 0.42, lean: 0.75, down: 0.28 }).wait(0.5 + 0.6 * r(2));
    s.to(0.22, { tall: 1.02, tilt: 0, lean: 0.3, down: -0.05 }, quick).wait(0.5); // Oh. Still here.
    // To us, then. Down it goes again.
    s.also(0, 0.5, { off: 1, chin: 0 }).to_us().to(0.35, { lean: -0.35, tall: 1.05, down: -0.15 }).to(1.2 + 0.5 * r(3), { tall: 0.8, lean: -0.75, down: 0.05, tilt: -0.15 }).wait(0.8 + r(4));
    s.to(0.5, { tall: 1, lean: 0.06, down: 0.05, tilt: 0 }).to_us(false).also(0, 0.4, { off: 0 });
  } },
  // Nobody is looking? All the way round.
  spins: { then(s, r) {
    const rounds = TAU * (r(1) > 0.5 ? 2 : 1);
    s.also(0, 0.35, { free: 0, eyes: 0 }).to(0.35, { look: 0.5 }).to(0.45, { look: -0.5 }).to(0.3, { look: 0, off: 1 });
    s.also(0, 0.25, { edge: 1 }).to(0.35, { turn: SEAT.turn - 0.22, tall: 0.92, lean: 0.35 }).wait(0.1);
    s.also(0, 0.3, { edge: 0, wide: 1, lean: -0.3, tall: 1.05 });
    s.to(1.5 + rounds * 0.17, { turn: SEAT.turn + rounds + 0.14 }, (k) => 1 - (1 - (k - 0.1 * (1 - Math.exp(-k / 0.1))) / 0.9) ** 2);
    s.also(0, 0.4, { wide: 0, lean: 0.1, tall: 0.95 }).to(0.45, { turn: SEAT.turn + rounds });
    s.to(0.3, { roll: 0.09 }).to(0.42, { roll: -0.06 }).to(0.4, { roll: 0, tall: 1, lean: 0.06 }).also(0, 0.4, { eyes: 1, off: 0 }).wait(0.4).settles();
  } },
  stretches: { then(s, r) {
    s.also(0, 0.4, { free: 0, eyes: 0.4 }).to(0.5, { off: 1, tall: 0.94, lean: 0.2 }).to(0.8, { high: 1, tall: 1.16, lean: -0.3, down: -0.35 }).to(0.5, { roll: 0.1 }).to(0.8 + 0.4 * r(1), { roll: -0.08 });
    s.to(0.6, { high: 0, roll: 0, tall: 0.95, lean: 0.15, down: 0.1 }).to(0.5, { tall: 1, lean: 0.06, down: 0.05, off: 0, eyes: 1 });
  } },
  // To the back, to the window. What a lot there is, outside.
  window: { can: (s) => s.cup !== 'sill', then(s, r) {
    s.gets_up().wait(0.15).walk([GAP, BEHIND, AROUND, WINDOW], 1.6, Math.PI);
    gazes(s, r, false);
    s.back_to_desk().sits_down().settles().also(0, 0.4, { off: 0 });
  } },
  // And with a cup in one's hand it is even something one does.
  strolls: { can: (s) => s.cup === 'desk' && s.warm(s.t + 1) > COLD, then(s, r) {
    s.also(0, 0.4, { free: 0, off: 1 }).to(0.4, { lean: 0.4 }).takes(CUP.desk).also(0, 0.4, { lean: 0.06 });
    s.gets_up().wait(0.15).walk([GAP, BEHIND, AROUND, WINDOW], 1.5, 4.0); // (half turned: one sees them drink)
    gazes(s, r, true);
    if (r(5) > 0.3) {
      // On the sill, just for a moment. And there it stays.
      s.to(0.55, { turn: s.way(2.75) }).also(0, 0.5, { lean: 0.3, down: 0.3 }).puts(CUP.sill).also(0, 0.4, { lean: 0.06, down: 0 });
      s.cup = 'sill';
      s.wait(0.4).also(0, 0.5, { behind: 1 }).wait(1.6 + r(6)).also(0, 0.4, { behind: 0 });
      s.back_to_desk().sits_down().settles().also(0, 0.4, { off: 0 });
    } else brings_back(s);
  } },
  sips: { can: (s) => s.cup === 'desk' && s.warm(s.t + 1) > COLD, then(s, r) {
    s.also(0, 0.4, { free: 0, off: 1 }).to(0.4, { lean: 0.4 }).takes(CUP.desk).also(0, 0.4, { lean: 0.06 });
    s.to_us().drinks(1 + Math.floor(1.99 * r(1))).wait(0.6 + r(2)).to_us(false);
    s.also(0, 0.5, { lean: 0.4 }).puts(CUP.desk).to(0.4, { lean: 0.06, off: 0, down: 0.05 });
  } },
  // Cold. So there is something to do.
  cold: { can: (s) => s.cup === 'desk' && s.warm(s.t + 1) <= COLD, then(s) {
    s.also(0, 0.4, { free: 0, off: 1 }).to(0.4, { lean: 0.4 }).takes(CUP.desk).also(0, 0.4, { lean: 0.06 }).to_us().is_cold();
    s.gets_up().wait(0.1).walk([GAP, BEHIND, FURTHER, MAKES], 1.6, TO_MACHINE).brews();
    brings_back(s);
  } },
  // Their hand knows where it is. It isn't. Where … ah.
  misses: { can: (s) => s.cup === 'sill', then(s) {
    const [x, y, z] = CUP.desk;
    s.also(0, 0.4, { free: 0, off: 1 }).after([x, y - 0.05, z]).to(0.55, { reach: 1, lean: 0.4 }).to(0.3, { ax: x - 0.16 }).to(0.3, { ax: x + 0.12 }).wait(0.25);
    s.to(0.35, { eyes: 0, look: 0.3, down: 0.55 }).wait(0.7).to(0.5, { reach: 0, lean: 0.1 });
    s.to(0.4, { look: 0.75, down: 0.2 }).wait(0.4).to(0.5, { look: -0.7 }).wait(0.35);
    // Up, to look over the screen: there it is, on the other side.
    s.to(0.3, { look: -0.2, down: -0.15, tall: 1.22 }, quick).wait(0.6).to(0.3, { tall: 1 });
    s.gets_up().wait(0.1).walk([GAP, BEHIND, AROUND, WINDOW], 1.7, 2.75);
    s.also(0, 0.5, { lean: 0.3, down: 0.3 }).takes(CUP.sill).also(0, 0.4, { lean: 0.06, down: 0.05 });
    s.cup = 'hand';
    if (s.warm(s.t + 0.6) <= COLD) s.is_cold().walk([MAKES], 1.5, TO_MACHINE).brews();
    else s.drinks(1);
    brings_back(s);
  } },
};
function gazes(s, r, cup) {
  if (!cup) s.also(0, 0.6, { behind: 1 });
  s.to(0.7, { tall: 1.03, down: -0.1 }).wait(0.8 + r(1));
  if (cup) s.drinks(1).to(0.2, { down: -0.08 });
  s.to(0.8, { look: 0.6, roll: 0.03 }).wait(0.7 + r(2)).to(1.0, { look: -0.5, roll: -0.03, down: 0.12 }).wait(0.8 + r(3));
  // Something flies past. Or not.
  s.to(0.5, { tall: 1.12, look: -0.2, down: -0.4, roll: 0 }).wait(0.5).to(0.5, { tall: 1, look: 0, down: -0.05 }).wait(0.6 + 1.2 * r(4));
  if (cup) s.drinks(1);
  s.to(0.4, { tall: 0.95, down: 0.25 }).to(0.4, { tall: 1, down: 0.05, behind: 0 }); // Well.
}
function brings_back(s) {
  s.back_to_desk(1.3).sits_down().settles();
  s.also(0, 0.5, { lean: 0.4, down: 0.25 }).puts(CUP.desk).to(0.4, { lean: 0.06, off: 0, down: 0.05 });
  s.cup = 'desk';
}

/** How the first minute goes; after that whatever comes. */
const FIRST = ['watches', 'searches', 'bored', 'spins', 'cold', 'window'];
export function idler({ seed = 3 } = {}) {
  const s = new Script(REST, 0);
  s.cup = 'desk';
  s.speeds = [[0, 1]];
  s.stops = [];
  s.beats = [0];
  s.start = [];
  let n = 0;
  const done = [];
  s.wait(0.9);
  const more = () => {
    const r = (j) => rnd(seed * 23.3 + n * 5.9 + j * 2.7);
    let is = FIRST[n];
    if (!is) {
      const can = Object.keys(THINGS).filter((k) => (THINGS[k].can?.(s) ?? true) && !done.slice(-2).includes(k));
      // The coffee is not to be forgotten for long.
      const drinks = can.filter((k) => ['sips', 'strolls', 'cold', 'misses'].includes(k));
      const dry = !done.slice(-3).some((k) => ['sips', 'strolls', 'cold', 'misses'].includes(k));
      const of = dry && drinks.length ? drinks : can;
      is = of[Math.floor(r(0) * of.length * 0.999)];
    }
    s.beats.push(s.t);
    done.push(is);
    s.start.push(s.t);
    THINGS[is].then(s, r);
    s.beats.push(s.t);
    s.also(0, 0.5, { free: 1 }).wait((0.8 + 2.2 * r(9)) * (n < 2 ? 0.25 : 1));
    n += 1;
  };
  const until = (t) => {
    while (s.t < t + 12) more();
  };
  return {
    done,
    start: s.start,
    at(t) {
      until(t);
      return s.at(Math.max(t, 0));
    },
    warm(t) {
      until(t);
      return s.warm(Math.max(t, 0));
    },
    beat(t) {
      until(t);
      return s.beats.filter((b) => b <= t).length;
    },
    until,
    speeds: s.speeds,
    stops: s.stops,
  };
}
/** What is seen of how warm it is. */
export const steams = (warm) => seg(warm, COLD, COLD + 0.3, even);

export const script = (from, t = 0) => {
  const s = new Script(from, t);
  s.cup = 'hand';
  s.speeds = [];
  s.stops = [];
  return s;
};

const [hand, ear] = [v3(), v3()];
const EAR = [-0.14, 0, 0.02]; // from the hand to the middle of the cup, before them (in the other hand: to the other side)
/** For a hand of someone who stands like `one`, so that the middle of the cup is there. `side`: 1 the right one, -1 the other. */
export const forCup = (one, [x, y, z], side = 1) => {
  const [c, n] = [Math.cos(one.turn), Math.sin(one.turn)];
  return grasp(one, [x - (EAR[0] * side * c + EAR[2] * n), y - EAR[1], z - (-EAR[0] * side * n + EAR[2] * c)]);
};
/** And the cup that is in that hand. `near`: how much the hand is (still, or again) where it is put down; `held` is never 0 here. */
export function inHand(one, at, { side = 1, tip = 0, near = 0 } = {}) {
  placeOf(one, at, hand);
  const [c, n] = [Math.cos(one.turn), Math.sin(one.turn)];
  ear.set(EAR[0] * side * c + EAR[2] * n, EAR[1], -EAR[0] * side * n + EAR[2] * c);
  // (Its handle is where the hand is: in the other one it is the other way round.)
  return { x: hand.x + ear.x, y: hand.y + ear.y, z: hand.z + ear.z, pitch: side * (tip > 0 ? -0.95 * tip : -tip), turn: one.turn + (side < 0 ? Math.PI : 0), held: 1 - 0.99 * near };
}
/** From all of that: how they stand, where their hands are, and the cup. */
export function stands(s, t, clock) {
  const back = Math.cos(s.turn); // 1 they face us, -1 the window
  const thin = s.up * Math.exp(-(((s.z - GAP.z) / 0.42) ** 2));
  const stride = Math.sin(s.ph);
  const one = {
    x: s.x, z: s.z, turn: s.turn, y: s.y + 0.055 * s.gait * stride ** 2,
    tall: s.tall + 0.1 * thin, lean: s.lean + 0.1 * s.gait, roll: s.roll + 0.045 * s.gait * stride + 0.11 * thin * back,
  };
  const [glance, dip] = glances(t, [[0, 0.05], [0, 0.1], [-0.8, -0.1], [0, 0.05], [0.4, 0.4]], { seed: 9, every: [1.8, 4.5] });
  const eyes = near(Math.atan2(MONITOR.x - s.x, MONITOR.z - s.z) - s.turn);
  // (What is behind them they don't look at over either shoulder.)
  const sees = eyes * (1 - seg(Math.abs(eyes), 1.9, 2.9));
  one.look = clamp(s.look + s.eyes * sees + s.free * glance, -1.25, 1.25);
  one.down = mix(s.down, dip, s.free);
  const swing = 0.17 * s.gait * stride;
  const it = (to) => grasp(one, to);
  const l = hold([-0.34, 0.62, 0.42], [
    [Math.max(s.off * 0.9, s.up), [-0.4, 0.55, 0.12 + swing]],
    [s.chin, [-0.08, 0.92, 0.41]],
    [s.edge, s.edge ? it([0.82, DESK.y + 0.07, -0.85]) : null],
    [s.wide, [-0.62, 1.08, -0.05]],
    [s.high, [-0.32, 1.68, 0.02]],
    [s.behind * (1 - s.carry2), [-0.13, 0.62, -0.36]],
    [s.shout * s.held, [-0.32, 1.52, 0.2]],
    [s.carry2, [-0.3, 0.86, 0.43]],
    [s.carry2 * s.sip2, [-0.14, 1.1 + 0.03 * s.tip2, 0.45]],
    [s.reach2, s.reach2 ? forCup(one, [s.bx, s.by, s.bz], -1) : null],
  ]);
  const r = hold([0.34, 0.62, 0.42], [
    [0.98 * (1 - s.up), it([DESK.x + 1.5, DESK.y + 0.08 - 0.05 * s.push, DESK.z + 0.42])],
    [s.off, [0.42, 0.56, 0.14]],
    [s.up, [0.4, 0.55, 0.12 - swing]],
    [s.edge, s.edge ? it([1.12, DESK.y + 0.07, -0.85]) : null],
    [s.wide, [0.62, 1.08, -0.05]],
    [s.high, [0.32, 1.68, 0.02]],
    [s.behind * (1 - s.carry), [0.13, 0.62, -0.36]],
    [s.shout * (1 - s.held), [0.32, 1.52, 0.2]],
    [s.press, s.press ? it(CUP.button) : null],
    [s.carry, [0.3, 0.86, 0.43]],
    [s.carry * s.sip, [0.14, 1.1 + 0.03 * s.tip, 0.45]],
    [s.reach, s.reach ? forCup(one, [s.ax, s.ay, s.az]) : null],
  ]);
  // The cup: in that hand; or where it was put.
  const cup = { x: s.px, y: s.py, z: s.pz, pitch: 0, turn: s.pt, held: 0 };
  if (s.held) Object.assign(cup, inHand(one, r, { tip: s.tip, near: s.reach }));
  cup.level = s.level;
  const other = { x: s.qx, y: s.qy, z: s.qz, pitch: 0, turn: s.qt + Math.PI, held: 0 };
  if (s.held2) Object.assign(other, inHand(one, l, { side: -1, tip: s.tip2, near: s.reach2 }));
  other.level = s.level2;
  return { one: { ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] }, tilt: s.tilt, chair: { x: SEAT.x, z: SEAT.z, turn: s.chair }, cup, other, pours: s.pours };
}
/** The last that was seen of them, for whoever takes over (`notes`). */
const seen = new WeakMap();
export const leaves = (scene, how) => seen.set(scene, how);
export const left = (scene, clock) => {
  const how = seen.get(scene);
  return how && Math.abs(clock - how.clock) < 0.5 ? how : null;
};
