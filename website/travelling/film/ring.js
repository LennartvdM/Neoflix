/**
 * ring.js — the ring on the floor, for before there is a film.
 *
 * Until the film is there (it is fetched after the page, and then built) the place for it was empty: words, and over
 * or beside them nothing. Now the first thing of it is there at once: the ring on the floor draws itself, flat, in
 * the page, exactly where the film's own lies when that opens with an empty room. Then they come and stand in it.
 * Node-safe, no three.js: that is what is being waited for.
 */
export const LINE = { z: 2.05, r: 3.35, half: 0.055, y: 0.013 }; // the line on the floor, the ring it runs into at a place, and half its width
/** From where one sees the first scene (`moment`), and through what (`CAMERA_HOME` in stage.js). */
export const FIRST = { x: -0.4, y: 2.05, z: 9.6, tx: 0.1, ty: 1.72, tz: 0 };
const FOV = 26;

/** A point of the room in the window, in the frame the picture has there ({ x, y, tall }). */
function where([px, py, pz], cam, frame) {
  const unit = (v) => v.map((c) => c / Math.hypot(...v));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a.reduce((sum, c, i) => sum + c * b[i], 0);
  const ahead = unit([cam.tx - cam.x, cam.ty - cam.y, cam.tz - cam.z]);
  const right = unit(cross(ahead, [0, 1, 0]));
  const up = cross(right, ahead);
  const p = [px - cam.x, py - cam.y, pz - cam.z];
  const k = frame.tall / 2 / Math.tan((FOV * Math.PI) / 360) / dot(p, ahead);
  return [frame.x + dot(p, right) * k, frame.y - dot(p, up) * k];
}

/** `ring`: its shape in the window. `round`: the way along its middle, from the back on the left; `wide`: at least as wide as it is anywhere. `runs`: the same as a round, flattened by `flat`, for what runs along it. */
export function ringIn(frame, cam = FIRST) {
  const N = 96;
  const loop = (r) => Array.from({ length: N + 1 }, (_, i) => {
    const a = Math.PI * 1.25 + (i / N) * Math.PI * 2;
    return where([Math.sin(a) * r, LINE.y, LINE.z - LINE.r + Math.cos(a) * r], cam, frame);
  });
  const d = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
  const mid = loop(LINE.r);
  const [left, right, top, foot] = [[0, Math.min], [0, Math.max], [1, Math.min], [1, Math.max]].map(([k, most]) => most(...mid.map((p) => p[k])));
  const size = right - left;
  const runs = { left, top: (top + foot - size) / 2, size, flat: (foot - top) / size, half: (LINE.half / LINE.r) * 100 };
  return { runs, ring: d(loop(LINE.r + LINE.half)) + d(loop(LINE.r - LINE.half)), round: d(loop(LINE.r)), wide: frame.tall / 24 };
}
