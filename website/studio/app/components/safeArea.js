/**
 * safeArea.js — the geometry behind overlays that let go once the pointer
 * wanders a margin away from them.
 *
 * The idea comes from the privacy panel in Vragenlijst-Executive-Search:
 * a popover stays while the pointer is on its trigger, on the popover, or
 * within 20px of either, and closes shortly after it leaves. That version
 * drew an invisible "safe zone" div around the popover and listened for
 * mouseleave on each piece. Here it is computed instead:
 *
 *   - the safe area is the convex hull of the trigger and the overlay
 *     (and of any overlay opened from it), so the corridor between a
 *     button and its menu is inside it — travelling diagonally from one to
 *     the other never counts as leaving;
 *   - the pointer may stray `margin` px outside that hull before the
 *     overlay starts to close.
 *
 * Pure functions, no DOM: rects are plain {left, top, right, bottom}.
 */

/** The four corners of a rect. */
export function corners(r) {
  return [
    [r.left, r.top],
    [r.right, r.top],
    [r.right, r.bottom],
    [r.left, r.bottom],
  ];
}

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Convex hull (Andrew's monotone chain), counter-clockwise in screen space, no repeated end point. */
export function hull(points) {
  const pts = [...new Map(points.map((p) => [`${p[0]},${p[1]}`, p])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function segmentDistance(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** Distance from point `p` to a convex polygon `poly` (0 when inside or on it). */
export function distanceToHull(p, poly) {
  if (!poly.length) return Infinity;
  if (poly.length === 1) return Math.hypot(p[0] - poly[0][0], p[1] - poly[0][1]);
  if (poly.length === 2) return segmentDistance(p, poly[0], poly[1]);
  let inside = true;
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (cross(a, b, p) < 0) inside = false;
    best = Math.min(best, segmentDistance(p, a, b));
  }
  return inside ? 0 : best;
}

/** How far the point is outside the safe area made of these rects (0 = inside). */
export function distanceOutside(p, rects) {
  const pts = rects.filter((r) => r && r.right > r.left && r.bottom > r.top).flatMap(corners);
  return distanceToHull(p, hull(pts));
}

/**
 * The spotlight's hole: a radial-gradient ellipse, clear in the middle and
 * fading into the blur. The clear part must hold the whole rect — an
 * ellipse through a rect's corners has radii w/2·√2 by h/2·√2 — plus
 * `pad`. A gradient's stops scale both radii alike, so the fade is set by
 * where the clear part stops (`stop`, a fraction of the outer radii),
 * chosen so the shorter side still fades over about `feather` px.
 */
export function spotlightEllipse(r, { pad = 6, feather = 26 } = {}) {
  const rx = ((r.right - r.left) / 2) * Math.SQRT2 + pad;
  const ry = ((r.bottom - r.top) / 2) * Math.SQRT2 + pad;
  const short = Math.min(rx, ry);
  const stop = Math.max(0.45, Math.min(0.85, short / (short + feather)));
  return { cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, ox: rx / stop, oy: ry / stop, stop };
}
