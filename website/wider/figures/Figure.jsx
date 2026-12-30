/**
 * Figure.jsx — the door between a page (travelling/Page.jsx) and the figures: a small piece in the page's own chunk, and the figures themselves in
 * one of their own, asked for as soon as a page is. Until they are here a figure's place is kept, so that nothing one reads jumps. If they don't come (a poor connection), the words a figure
 * stands in place of are there instead (Plain.jsx); and on paper too, for whoever prints before they are here.
 */
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { GLANCE, MOMENT, figureAt, sheetMark } from './where.js';
import { ALT } from './alt.js';
import Plain from './Plain.jsx';
import '../../travelling/look.css';
import './figures.css';

export { GLANCE, MOMENT, figureAt, sheetMark };
let drawn = null;
let failed = false;
const ask = () => import('./all.jsx').then((all) => { drawn = all.default; });
/** Once more after a moment, and then it is clear that they won't come. */
const coming = ask().catch(() => new Promise((goes) => { setTimeout(goes, 2500); }).then(ask)).catch(() => { failed = true; });

export default function Figure({ figure, part, line, how, high = 240 }) {
  const [, again] = useReducer((n) => n + 1, 0);
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (figure && !drawn) coming.then(again); }, [figure]);
  const here = !!(figure && drawn?.[figure]);
  // It moves once, when it comes into the window (figures.css, `.in`). A frame that steps aside (`display: contents`) is nowhere to be seen, so then it goes by the drawing in it. (Or 240 pixels of it: a very high one never has an eighth of itself in the window.)
  useEffect(() => {
    if (!figure || seen || !ref.current) return undefined;
    const looks = new IntersectionObserver(([it]) => { if (it.intersectionRatio >= 0.12 || it.intersectionRect.height > 240) { setSeen(true); looks.disconnect(); } }, { rootMargin: '0px 0px -18% 0px', threshold: [0.01, 0.03, 0.06, 0.12] });
    looks.observe(getComputedStyle(ref.current).display === 'contents' ? ref.current.firstElementChild : ref.current);
    return () => looks.disconnect();
  }, [figure, seen, here]);
  if (!figure) return null;
  const It = drawn?.[figure];
  if (!It) {
    // (Only what stands in place of the page's own words has words to give; a scene beside a text is simply not there.)
    const words = how === 'instead' && part ? <Plain part={part} line={line} /> : null;
    return <div ref={ref} className={`nfg nfg-${figure} not-here${failed ? ' failed' : ''}`} style={failed ? undefined : { minHeight: high }}>{words}</div>;
  }
  return <div ref={ref} role={ALT[figure] ? 'img' : undefined} aria-label={ALT[figure]} className={`nfg nfg-${figure}${seen ? ' in' : ''}`}><It part={part} line={line} /></div>;
}
