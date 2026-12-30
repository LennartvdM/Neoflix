/**
 * people.jsx — the film's people, flat: a very large head on a small body, a cap that is tied behind, no face, two hands that float beside it. Their build is the film's own (shape.js); the light
 * comes from the left above, as there. Outlines in their own colour. Everybody on every page is from here: never draw a head by hand.
 */
import { edge, real } from './filmed.js';
import React, { useRef } from 'react';
import { AT, BUN, NECK, PALM, R, TRUNK, behind, onHead, shade, shineAt } from './shape';

export const TONES = {
  doctor: { cap: 'var(--c-doctor-cap)', body: 'var(--c-doctor-body)', line: 'var(--c-doctor)', skin: 'var(--c-doctor-skin)' },
  nurse: { cap: 'var(--c-nurse-cap)', body: 'var(--c-nurse-body)', line: 'var(--c-nurse)', skin: 'var(--c-nurse-skin)' },
  other: { cap: 'var(--c-colleague-cap)', body: 'var(--c-colleague-body)', line: 'var(--c-colleague)', skin: 'var(--c-colleague-skin)' },
  guide: { cap: 'var(--c-senior-cap)', body: 'var(--c-senior-body)', line: 'var(--c-senior)', skin: 'var(--c-senior-skin)' },
  // (no caps: who doesn't work on the ward has hair, and is in white, as in the film)
  parent: { cap: 'var(--c-senior-cap)', body: 'var(--c-wash-light)', line: 'var(--c-pen)', skin: 'var(--c-wash-white)', hair: true },
  partner: { cap: 'var(--c-senior)', body: 'var(--c-wash)', line: 'var(--c-senior)', skin: 'var(--c-wash-white)', hair: true, bun: true },
  nobody: { cap: 'var(--c-wash-light)', body: 'var(--c-wash-light)', line: 'var(--c-pen-soft)', skin: 'var(--c-wash-white)' },
};
/** The same people on film: their real colours (travelling/film/palette.js). */
export const FILMED = Object.fromEntries(['doctor', 'nurse', 'other', 'guide'].map((as) => [as, { cap: real(as), body: real(as), line: edge(as), skin: real(`${as}Skin`) }]));
for (const [as, hair, more] of [['parent', 'fair'], ['partner', 'dark', { bun: true }]]) FILMED[as] = { cap: real(hair), body: real('family'), line: edge(hair), skin: real('familySkin'), hair: true, ...more };
/** The same for what the CSS colours (`.nfg-filmed`, figures.css): on the group that is seen through a camera. */
/**
 * Where somebody in a scrollytell stands, `place` = [x, y], or null when they aren't there. Who joins is there at once, in their own place, with one step from the nearer side; who leaves goes from where
 * they stood. (They used to walk in from beside the picture. There is no beside any more, so six people came out of one spot, through each other.)
 */
export function useStands(place) {
  const was = useRef({ here: false, at: null, comes: false });
  const here = !!place;
  if (here !== was.current.here || (here && String(place) !== String(was.current.at))) was.current = { here, at: place || was.current.at, comes: here && !was.current.here };
  const { at, comes } = was.current;
  return { x: at?.[0] ?? 0, y: at?.[1] ?? 0, comes: comes ? ' comes' : '', side: (at?.[0] ?? 0) < 280 ? -1 : 1 };
}
export const filmed = { '--rec': real('rec'), '--wall': real('wall'), '--floor': real('floorLit'), '--sheet': real('sheet'), '--steel': real('steel'), '--iron': real('iron'), ...Object.fromEntries(Object.entries(FILMED).flatMap(([as, t]) => [[`--${as}`, t.body], [`--${as}-line`, t.line], [`--${as}-skin`, t.skin]])) };
const LINE = 1.4;
const SHADE = shade(R);
/** Two short ends and a knot (ties.js). */
const Tie = ({ look, turned, ...ink }) => {
  const { x, y } = behind('knot', look, turned);
  const aside = Math.abs(x) > 8 ? Math.sign(x) : 0; // (from the side they hang away from the head)
  return <g style={{ transform: `translate(${x}px, ${y}px)` }} {...ink}><path d={aside ? `M0 -1 L${aside * 11} 5 L${aside * 9} 9.4 L0 2 Z M${aside} 0 L${aside * 4.6} 11.6 L${aside * 0.2} 12 L${-aside} 1 Z` : 'M-1 0 L-7.6 8.6 L-3.6 10.4 L0.4 1.4 Z M0.2 1 L1.6 10.8 L5.8 9.4 L2.2 -0.4 Z'} /><circle r="2.9" /></g>;
};

/** A head round (x, y). `look`: -1 to the left, 1 to the right; `turned`: with its back to us. */
export function Head({ x = 0, y = 0, k = 1, as = 'doctor', look = 0, turned, film }) {
  const t = (film && FILMED[as]) || TONES[as];
  const sheet = { fill: t.cap, stroke: t.line, strokeWidth: LINE, strokeLinejoin: 'round' };
  const bun = t.bun ? behind('bun', look, turned) : null;
  const knot = <Tie look={look} turned={turned} {...sheet} strokeWidth={1.1} />;
  const knob = bun ? <circle cx={bun.x} cy={bun.y} r={BUN} {...sheet} /> : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {turned ? null : knob}{turned || t.hair ? null : knot}
      <circle r={R} data-look={turned ? undefined : look} fill={t.skin} stroke={t.line} strokeWidth={LINE} />
      <path d={onHead(t.hair ? 'hair' : 'cap', look, turned)} {...sheet} />
      <path d={SHADE} fill={t.line} opacity="0.2" />
      {turned ? knob : null}{turned && !t.hair ? knot : null}
      <ellipse cx={shineAt(turned ? 0.6 : look)} cy="-18.6" rx="6.5" ry="2.7" transform={`rotate(${-14 - 14 * look} ${shineAt(look)} -18.6)`} fill="#fff" opacity="0.32" />
    </g>
  );
}

/** Somebody, standing on (x, y): 75 high. `hands`: where the two are, from the middle of the body. */
export function Person({ x = 0, y = 0, k = 1, as = 'doctor', look = 0, turned, film, hands = AT }) {
  const t = (film && FILMED[as]) || TONES[as];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx="4" cy="0.6" rx="19" ry="3.4" fill="var(--c-screen-light)" opacity="0.1" />
      <path d={TRUNK} fill={t.body} stroke={t.line} strokeWidth={LINE} />
      <path d="M16.6 -8 C16.8 -1.6 14.6 0.6 9.5 0.9 C4 1.5 -4 1.5 -9.5 0.9 C1 -1 11 -3.4 16.6 -8 Z" fill={t.line} opacity="0.28" />
      <Head y={-NECK} as={as} look={look} turned={turned} film={film} />
      {hands.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={PALM} fill={t.skin} stroke={t.line} strokeWidth="1.3" />)}
    </g>
  );
}
/** One small head as a picture in a line of them. */
export const Dot = ({ as, look, className, style }) => <svg viewBox="-27 -27 54 54" className={className} style={style} aria-hidden="true"><Head as={as} look={look} /></svg>;

/**
 * Somebody in the room of a walk (comes.jsx, stage.jsx, props.jsx): coloured by `.nfg-who`, so that they can change while they stand there. `look`: as for a head; `hair`: who doesn't work on
 * the ward. They turn their head as in the film, where the browser can go from one shape over into another; elsewhere they have turned it.
 */
export const Body = ({ look = 0, hair, bun }) => {
  const at = bun ? behind('bun', look) : null;
  const d = onHead(hair ? 'hair' : 'cap', look);
  return (
    <>
      <ellipse cx="4" cy="0.6" rx="19" ry="3.4" className="ground" />
      <path d={TRUNK} className="body" />
      <path d="M16.6 -8 C16.8 -1.6 14.6 0.6 9.5 0.9 C4 1.5 -4 1.5 -9.5 0.9 C1 -1 11 -3.4 16.6 -8 Z" className="shade more" />
      <g transform={`translate(0 ${-NECK})`}>
        {bun ? <circle r={BUN} className="cap" style={{ transform: `translate(${at.x}px, ${at.y}px)` }} /> : null}
        {hair ? null : <Tie look={look} className="cap tie" />}
        <circle r={R} data-look={look} className="face" />
        <path d={d} style={{ d: `path("${d}")` }} className="cap" />
        <path d={SHADE} className="shade" />
        <ellipse cy="-18.6" rx="6.5" ry="2.7" className="shine" style={{ transform: `translateX(${shineAt(look)}px)` }} />
      </g>
      {AT.map(([x, y], k) => <circle key={x} cx={x} cy={y} r={PALM} className={k ? 'hand right' : 'hand'} />)}
    </>
  );
};
