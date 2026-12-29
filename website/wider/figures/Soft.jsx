/**
 * Soft.jsx — words in a picture that stand over something drawn: there the picture goes out of focus, as with a lens: what is drawn is still there, only softer (the owner, 2026-12-28: "Use a (baked?)
 * background blur for where the image and text overlap", and then: "too blurred … it should sit slightly out of focus so it's not obtrusive"). It is part of the drawing and not a filter over the page, so it costs nothing while one scrolls.
 *
 * `children`: what lies behind the words. `words`: [{ text, x, y, size?, start?, on?, title? }], x and y as of the words themselves; `on`: whether they are there now; `title`: the picture's own title, which is only there above a text and not beside it.
 */
import React, { useId } from 'react';

export default function Soft({ words, children, wide = 560, high = 400 }) {
  const id = useId().replace(/:/g, '');
  const all = { maskUnits: 'userSpaceOnUse', x: -2 * wide, y: -high, width: 5 * wide, height: 3 * high } /* (what is behind them may go on all round, under the text of a walk) */;
  // (black and white here only say what is hidden and what shows)
  const places = (fill, more = 0) => words.map(({ text, x, y, size = 18, start, title, on = true }) => {
    const long = text.length * size * 0.56 + 26;
    return <rect key={`${text}${x}`} className={`nfg-soft${title ? ' title' : ''}`} x={(start ? x - 13 : x - long / 2) - more} y={y - size - 5 - more} width={long + 2 * more} height={size * 1.4 + 10 + 2 * more} rx="14" fill={fill} opacity={on ? 1 : 0} filter={`url(#${id}e)`} />;
  });
  return (
    <>
      <defs>
        <filter id={`${id}b`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.7" /></filter>
        <filter id={`${id}e`} x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation="6" /></filter>
        <mask id={`${id}m`} {...all}><rect x={-2 * wide} y={-high} width={5 * wide} height={3 * high} fill="#fff" />{places('black')}</mask>
        <mask id={`${id}w`} {...all}>{places('#fff', 18)}</mask>
      </defs>
      {/* The blurred one lies under it, and further than the hole in the sharp one: otherwise there is a pale edge where the two meet. */}
      <g mask={`url(#${id}w)`} aria-hidden="true"><g filter={`url(#${id}b)`}>{children}</g></g>
      <g mask={`url(#${id}m)`}>{children}</g>
    </>
  );
}
