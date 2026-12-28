/**
 * shape.js — the film's people, seen from the front and flat. Everybody in the film is one model (travelling/film/kit.js: `person`, `capGeometry`, `hair`); here are its measurements, projected,
 * so that who one meets on a page is who one just saw above it. (The owner, 2026-12-28: "when humans see two different character ontologies there's a small dissonance that they don't even
 * realise exist and must bridge".) If the build changes there, change these numbers and nothing else: the paths are worked out from them.
 *
 * A head is a ball of radius `R` round (0, 0); a person stands on y = 0 and is 75 high.
 */
/** kit.js, BUILD: head 0.432, its middle at 0.909, the top of the body at 0.538, a hand 0.09 at (0.4, 0.334); all of it 1.341 high. */
const UNIT = 75 / 1.341;
const n = (v) => Math.round(v * 100) / 100;
export const R = n(0.4321 * UNIT);
export const NECK = n(0.9087 * UNIT); // (how high the middle of a head is)
export const PALM = n(0.09 * UNIT);
export const AT = [[n(-0.4 * UNIT), n(-0.334 * UNIT)], [n(0.4 * UNIT), n(-0.334 * UNIT)]];
/** The body: a dome, its foot a little round (kit.js, TRUNK). */
export const TRUNK = 'M-9.5 0.9 C-14.2 0.7 -16.6 -1.2 -16.7 -5 C-16.8 -12.6 -14.6 -20.2 -10.6 -25.3 C-8 -28.6 -4.2 -30.1 0 -30.1 C4.2 -30.1 8 -28.6 10.6 -25.3 C14.6 -20.2 16.8 -12.6 16.7 -5 C16.6 -1.2 14.2 0.7 9.5 0.9 C4 1.5 -4 1.5 -9.5 0.9 Z';

/** One looks down on them a little, as in the film. */
const TILT = 0.16;
/**
 * `ear`: a round bite out of the hair on either side, as wide and as deep (radians): it leaves an ear free, and so one sees at once that it is hair and no cap (the owner, 2026-12-28).
 * What is on a head: tipped back by `back`, its edge `end` from its middle, on a ball of `edge`, its outside a ball of `out` round `mid`. All in heads. */
const ON = {
  cap: { back: 0.92, end: Math.PI * 0.53, edge: 1.012, out: 1.03, mid: [0, 0, 0], least: 0.16 },
  hair: { back: Math.PI / 4, end: 1.48, edge: 1.0, out: 1.01, mid: [0, 0.177, -0.177], ear: [0.21, 0.27], steps: 72, least: 0.5 },
};
const seen = ([x, y, z], yaw) => {
  const [a, b] = [x * Math.cos(yaw) + z * Math.sin(yaw), z * Math.cos(yaw) - x * Math.sin(yaw)];
  return [a, y * Math.cos(TILT) - b * Math.sin(TILT), y * Math.sin(TILT) + b * Math.cos(TILT)];
};
const STEPS = 18;
/** How far before the side of the head an ear is. */
const EAR = 0.06;
const made = new Map();
/** How far the head is turned: -1 to the left, 1 to the right, as `look` everywhere; `turned`: with their back to us. Nobody looks straight ahead (`least`): like that a ball with a cap is only a
 * ball; and who has hair turns a little further, so that one sees an ear. */
const yawOf = (look, turned, least) => (turned ? Math.PI + look * 0.5 : (Math.abs(look) < least ? (look < 0 ? -least : least) : look) * 1.02);

/** The outline of the cap, or of the hair: along its edge where one sees that, and back round the outside. Always as many points, so that one can go over into the other. */
export function onHead(what, look = 0, turned = false) {
  const key = `${what} ${turned} ${n(look)}`;
  if (made.has(key)) return made.get(key);
  const { back, end, edge, out, mid, ear, steps = STEPS, least } = ON[what];
  const yaw = yawOf(look, turned, least);
  const middle = seen([0, Math.cos(back), -Math.sin(back)], yaw);
  const aside = seen([1, 0, 0], yaw);
  const along = seen([0, Math.sin(back), Math.cos(back)], yaw);
  const bite = (a) => {
    if (!ear) return 0;
    const near = Math.max(0, Math.min(1, (Math.sign(Math.cos(a)) * aside[2] - 0.2) / 0.2)); // (only the ear that is turned to us)
    const off = Math.abs(Math.asin(Math.sin(a - EAR * Math.sign(Math.cos(a) || 1)))); // (from the nearest side of the head)
    return off < ear[0] ? near * ear[1] * Math.sqrt(1 - (off / ear[0]) ** 2) : 0;
  };
  const on = (a) => {
    const to = end - bite(a);
    return [0, 1, 2].map((i) => edge * (Math.cos(to) * middle[i] + Math.sin(to) * (Math.cos(a) * aside[i] + Math.sin(a) * along[i])));
  };
  // Where the edge comes round to the front, and where it goes behind again.
  const [A, B, C] = [Math.sin(end) * aside[2], Math.sin(end) * along[2], Math.cos(end) * middle[2]];
  const half = Math.acos(Math.max(-1, Math.min(1, -C / Math.hypot(A, B))));
  const from = Math.atan2(B, A) - half;
  const points = Array.from({ length: steps + 1 }, (_, i) => on(from + (2 * half * i) / steps));
  const [cx, cy] = seen(mid, yaw);
  const angle = ([x, y]) => Math.atan2(y - cy, x - cx);
  const [a, b] = [angle(points[steps]), angle(points[0])];
  // Round the outside, on the side where its middle is.
  let way = b - a;
  const goes = (w) => Math.cos(a + w / 2) * middle[0] + Math.sin(a + w / 2) * middle[1];
  while (way <= 0) way += Math.PI * 2;
  if (goes(way) < goes(way - Math.PI * 2)) way -= Math.PI * 2;
  for (let i = 0; i <= STEPS; i += 1) points.push([cx + out * Math.cos(a + (way * i) / STEPS), cy + out * Math.sin(a + (way * i) / STEPS)]);
  const d = `M${points.map(([x, y]) => `${n(x * R)} ${n(-y * R)}`).join(' L')} Z`;
  made.set(key, d);
  return d;
}
/** Where the knot of a cap is (ties.js), and the bun (`hair` in kit.js); `front`: on this side of the head. */
export const behind = (what, look = 0, turned = false) => {
  const [x, y, z] = seen(what === 'bun' ? [0, 0.935, -0.645] : [0, -0.324, -1.16], yawOf(look, turned, ON[what === 'bun' ? 'hair' : 'cap'].least));
  return { x: n(x * R), y: n(-y * R), front: z > 0 };
};
export const BUN = n(0.387 * R);
/** The light on a cap: on the side of it that one sees most of. */
export const shineAt = (look = 0) => n(-2 - look * 8);
/** Shade: the lower side away from the light, on a ball of `r`. */
export const shade = (r) => `M${n(r * 0.985)} ${n(r * 0.17)} A${r} ${r} 0 0 1 ${n(-r * 0.71)} ${n(r * 0.704)} A${n(r * 1.45)} ${n(r * 1.45)} 0 0 0 ${n(r * 0.985)} ${n(r * 0.17)} Z`;
