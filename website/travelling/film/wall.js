/**
 * wall.js — the fork: nine little rooms in a wall, one for every question and one for whoever
 * wants to begin themselves. How they stand, and what they do when one is pointed at.
 *
 * (The owner, 2026-12-25: "The eight questions could be a fork. […] a hover animation (and a scale that
 * grows the path while shrinking/pushing the rest backward)". And: "The fork shouldn't imply that these are
 * mutually exlusive choicss so a 4x2 grid […] or a 9x9 and the last one leading to the toolbox".)
 *
 * Three rows of three, as a page of a comic: in every row another one is the wide one. Node-safe: captions.js
 * has the places of the buttons from here, scenes/fork.js the rooms.
 */
import { STAGE } from '../world.js';

export const H = 2.2; // how high a room is, before `REST`
const REST = 0.735;
const [WIDE, SLIM, GAP] = [4.3, 3.45, 0.17];
const ROWS = [[WIDE, SLIM, SLIM], [SLIM, WIDE, SLIM], [SLIM, SLIM, WIDE]];
const ALL = { w: (WIDE + 2 * SLIM + 2 * GAP) * REST, h: (3 * H + 2 * GAP) * REST };
export const MID = 2.68; // the middle of the wall, above the floor
/** In a window that is higher than wide the rooms are small, and a question would lie over what they show: there the rows stand apart, with the questions in between. */
const APART = [0.76 * REST, 0.98 * REST]; // (two lines: they are questions; and further where the window is higher: the letters are larger there)
const apart = () => APART[0] + (APART[1] - APART[0]) * Math.max(0, Math.min(1, (STAGE.h / STAGE.w - 1.46) / 0.32));
const Z = -0.4;
/** The one pointed at: how much larger, and how much nearer; and what the others do: smaller, further, and out of its way. */
const OPENED = { s: 0.5, z: 1.5 };
const YIELDS = { s: 0.13, z: 0.38, aside: 0.2 };
/** The one that is gone into fills the picture. */
const ENTERED = { s: 1.1, z: 1.2 };

export const ROOMS = ROWS.flatMap((row, r) => row.map((w, c) => {
  const left = row.slice(0, c).reduce((all, one) => all + one + GAP, 0);
  return { w, r, c, x: (left + w / 2) * REST - ALL.w / 2, y: MID + ((1 - r) * (H + GAP)) * REST };
}));

/** What colour each one is inside. */
export const TONES = ['#aebff2', '#b7d4e6', '#bccaf0', '#aed6dc', '#c3cdf4', '#b4c8ee', '#bccaf0', '#b7dcdc', '#a3b4f3'];

export const middleOf = (high) => MID + (high ? apart() : 0); // (it stands on the same floor)

const [mix, held] = [(a, b, k) => a + (b - a) * k, (v, most) => Math.max(-most, Math.min(most, v))];
/**
 * Where all nine are: `near[i]`, how far each is pointed at; `into[i]`, how far it is gone into. Of each: the middle of its
 * foot (`x`, `y`, `z`) and its size. `high`: in a window that is higher than wide. It grows within the wall: over its neighbours, never over the words.
 */
export function standing(near, into = [], high = false) {
  const [by, middle] = [high ? apart() : 0, middleOf(high)];
  const tall = ALL.h + 2 * by;
  const rooms = by ? ROOMS.map((room) => ({ ...room, y: room.y - MID + middle + (1 - room.r) * by })) : ROOMS;
  return rooms.map((room, i) => {
    const [n, d] = [near[i], into[i] || 0];
    let [others, ax, ay] = [0, 0, 0];
    rooms.forEach((o, j) => {
      if (j === i || !near[j]) return;
      const [dx, dy] = [room.x - o.x, room.y - o.y];
      const far = Math.hypot(dx, dy);
      others = Math.max(others, near[j]);
      ax += (dx / far) * near[j];
      ay += (dy / far) * near[j];
    });
    others *= 1 - n;
    const s = REST * (1 + OPENED.s * n - YIELDS.s * others + ENTERED.s * d);
    const [w, h] = [room.w * s, H * s];
    // Nearer is larger, and further out: so it stays that much further in.
    const x = mix(room.x + ax * YIELDS.aside * (1 - n), held(room.x, Math.max((ALL.w * 0.94 - w) / 2, 0)) * mix(1, 0.87, n), n) * (1 - d);
    const y = mix(room.y + ay * YIELDS.aside * (1 - n), middle + held(room.y - middle, Math.max((tall * 0.96 - h) / 2, 0)) * mix(1, 0.9, n), n);
    return { x, y: mix(y, middle, d) - h / 2, z: Z + OPENED.z * n - YIELDS.z * others + ENTERED.z * d, s, w, h };
  });
}

/** How the camera looks at the wall once it stands still there (scenes/fork.js has it from here). */
export const looksOn = (high) => ({ x: 0, y: middleOf(high) + 0.1, z: 12.9, tx: 0, ty: middleOf(high) - 0.02, tz: 0 });
const HALF = Math.tan((26 / 2) * (Math.PI / 180)); // (its lens: CAMERA_HOME.fov, stage.js)
/**
 * Where a point of the wall is on the stage, in pixels, for as long as there is no film yet to ask: its rooms stand
 * where they stand, so whoever comes in here has something to choose from at once. `film`: where the picture is (captions.js).
 */
export function seenAt([x, y, z], film, high) {
  const c = looksOn(high);
  const [dy, dz] = [c.ty - c.y, c.tz - c.z];
  const far = Math.hypot(dy, dz);
  const [fy, fz] = [dy / far, dz / far];
  const [ry, rz] = [y - c.y, z - c.z];
  const k = film.tall / 2 / HALF / (ry * fy + rz * fz);
  return { x: film.x + x * k, y: film.y - (rz * fy - ry * fz) * k };
}
