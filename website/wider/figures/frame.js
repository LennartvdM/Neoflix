/**
 * frame.js — the camera of a scrollytell (Walk.jsx): what there is to see at a stop stands large in the panel, and level with the words beside it.
 *
 * The drawings are 560 wide with their people always at the same height, whoever there is and however few. The words stood halfway up the panel, and the picture's box too, but not what is in
 * it: three small figures low in a large empty one (the owner, 2026-12-28: "I don't understand how you could think this is good"). So it isn't the box that is placed, but what one sees.
 *
 *   seen(svg)                       the edges of all that shows in it, as parts of its width: [left, top, right, bottom]
 *   frame(edges, { wide, high, svg, left })   → { x, y, z } in px: how the svg, `svg` px wide, lies in a panel of `wide` by `high`, the picture on the left of it or on the right
 */
/** Not part of what one looks at: the room, whoever isn't there (yet), the circles that go on under the words, and what only a narrow page has. */
const ROOM = '.card, .floor, .title.said, .nfg-soft, .nfg-near, .nfg-who.gone, .nfg-room__set:not(.on), .nfg-rings circle, .sees, .ground, defs, clipPath, mask, title';
const AT_ONCE = 'path, rect, circle, ellipse, line, polyline, text, .nfg-who';

export function seen(svg) {
  const all = svg.getBoundingClientRect();
  const edge = [Infinity, Infinity, -Infinity, -Infinity];
  const looks = (el) => {
    if (el.matches(ROOM)) return;
    const style = getComputedStyle(el);
    if (style.display === 'none' || Number(style.opacity) < 0.05) return;
    if (el.matches(AT_ONCE)) {
      const b = el.getBoundingClientRect();
      if (b.width + b.height < 1) return;
      [b.left, b.top].forEach((v, i) => (edge[i] = Math.min(edge[i], v)));
      [b.right, b.bottom].forEach((v, i) => (edge[i + 2] = Math.max(edge[i + 2], v)));
      return;
    }
    if (style.clipPath !== 'none') return; // (what is on a screen: the screen is there as well)
    [...el.children].forEach(looks);
  };
  [...svg.children].forEach(looks);
  if (edge[0] === Infinity) return null;
  return edge.map((v, i) => (v - (i % 2 ? all.top : all.left)) / all.width);
}

/** Of the panel: what is left free round the picture, and how much of the width it has. The rest is for the words. */
const [AIR, PART, SMALL] = [0.045, 0.61, 0.58];
/** Never so near that three people fill the panel, nor so far off that a crowd is only dots. */
const [LEAST, MOST] = [0.78, 1.55];

export function frame([x0, y0, x1, y1], { wide, high, svg, left }) {
  const air = AIR * wide;
  const [w, h] = [(wide > 980 ? PART : SMALL) * wide - 1.6 * air, high - 2 * Math.min(air, high * 0.1)];
  const z = Math.max(LEAST, Math.min(MOST, w / ((x1 - x0) * svg), h / ((y1 - y0) * svg)));
  const middle = left ? air + w / 2 : wide - air - w / 2;
  return { x: middle - (z * svg * (x0 + x1)) / 2, y: high / 2 - (z * svg * (y0 + y1)) / 2, z };
}
