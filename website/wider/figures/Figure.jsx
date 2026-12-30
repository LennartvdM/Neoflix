/**
 * Figure.jsx — the door between a page (travelling/Page.jsx) and the figures: a small piece in the page's own chunk, and the figures themselves in
 * one of their own, asked for as soon as a page is. Until they are here a figure's place is kept, so that nothing one reads jumps.
 */
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { GLANCE, MOMENT, figureAt, sheetMark } from './where.js';
import { ALT } from './alt.js';
import '../../travelling/look.css';
import './figures.css';

export { GLANCE, MOMENT, figureAt, sheetMark };
let drawn = null;
const coming = import('./all.jsx').then((all) => { drawn = all.default; });

export default function Figure({ figure, part, line, high = 240 }) {
  const [, again] = useReducer((n) => n + 1, 0);
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (figure && !drawn) coming.then(again, () => {}); }, [figure]);
  // It moves once, when it comes into the window (figures.css, `.in`).
  useEffect(() => {
    if (!figure || seen || !ref.current) return undefined;
    const looks = new IntersectionObserver(([it]) => { if (it.isIntersecting) { setSeen(true); looks.disconnect(); } }, { rootMargin: '0px 0px -18% 0px', threshold: 0.12 });
    looks.observe(ref.current);
    return () => looks.disconnect();
  }, [figure, seen]);
  if (!figure) return null;
  const It = drawn?.[figure];
  return <div ref={ref} role={ALT[figure] ? 'img' : undefined} aria-label={ALT[figure]} className={`nfg nfg-${figure}${seen && It ? ' in' : ''}`} style={It ? undefined : { minHeight: high }}>{It ? <It part={part} line={line} /> : null}</div>;
}
