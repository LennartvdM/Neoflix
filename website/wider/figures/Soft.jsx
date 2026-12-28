/**
 * Soft.jsx — words in a picture that stand over something drawn: there the picture goes out of focus, so that no line runs through them (the owner, 2026-12-28: "Use a (baked?)
 * background blur for where the image and text overlap"). It is part of the drawing and not a filter over the page, so it costs nothing while one scrolls.
 *
 * `children`: what lies behind the words. `words`: [{ text, x, y, size?, start?, on? }], x and y as of the words themselves; `on`: whether they are there now.
 */
import React, { useId } from 'react';

export default function Soft({ words, children, wide = 560, high = 400 }) {
  const id = useId().replace(/:/g, '');
  const all = { maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: wide, height: high };
  const places = (fill) => words.map(({ text, x, y, size = 18, start, on = true }) => {
    const long = text.length * size * 0.56 + 26;
    return <rect key={`${text}${x}`} className="nfg-soft" x={start ? x - 13 : x - long / 2} y={y - size - 5} width={long} height={size * 1.4 + 10} rx="14" fill={fill} opacity={on ? 1 : 0} filter={`url(#${id}e)`} />;
  });
  return (
    <>
      <defs>
        <filter id={`${id}b`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`${id}e`} x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation="6" /></filter>
        <mask id={`${id}m`} {...all}><rect width={wide} height={high} fill="#fff" />{places('#000')}</mask>
        <mask id={`${id}w`} {...all}>{places('#fff')}</mask>
      </defs>
      <g mask={`url(#${id}m)`}>{children}</g>
      <g mask={`url(#${id}w)`} aria-hidden="true"><g filter={`url(#${id}b)`}>{children}</g></g>
    </>
  );
}
