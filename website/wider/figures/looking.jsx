/**
 * looking.jsx — two ways of looking (What if a mistake is on it?): eight moments of one recording, twice the same, and in one of them something falls. The one looks for that; the other looks at all eight,
 * and that one is among them. The words are the table's, a column under each.
 */
import React from 'react';
import { edge, real } from '../../travelling/film/palette.js';
import { Child } from './child';
import { Person } from './people';
import { Hand, LINE, Stroke } from './ranin';

/** Who is where in each of the eight; in the sixth it falls. */
const MOMENTS = [['doctor', 0.5, 16, 'nurse', -0.6, 60], ['doctor', 0.8, 24, 'nurse', -0.8, 64], ['nurse', 0.7, 18, 'doctor', -0.3, 56], ['doctor', 0.5, 20, 'nurse', 0.7, 62], ['nurse', 0.6, 22, 'doctor', -0.7, 60], ['doctor', 0.6, 15, 'nurse', -0.8, 50], ['nurse', 0.8, 18, 'doctor', -0.5, 58], ['doctor', 0.4, 22, 'nurse', -0.7, 64]];
const FALLS = 5;
const [W, H, GAP] = [76, 52, 7];
const place = (n) => [10 + (n % 4) * (W + GAP), 10 + Math.floor(n / 4) * (H + GAP)];
const Moment = ({ n, id }) => {
  const [a, la, xa, b, lb, xb] = MOMENTS[n];
  return (
    <g>
      <clipPath id={id}><rect width={W} height={H} rx="5" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width={W} height={H} fill={real('wall')} /><rect y="34" width={W} height="18" fill={real('floorLit')} />
        <Person x={xa} y={44} k={0.42} as={a} look={la} film hands={[]} /><Person x={xb} y={44} k={0.42} as={b} look={lb} film hands={[]} />
        <path d="M27 38 V48 M50 38 V48" stroke={edge('steel')} strokeWidth="2.2" /><rect x="22" y="35" width="33" height="4.6" rx="2.3" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="0.9" /><Child x={39} y={31} k={0.36} film />
        {n === FALLS ? <g transform="translate(66 39) rotate(24)"><rect x="-6.5" y="-4" width="13" height="8" rx="1.6" fill="#fff" stroke={edge('gloves')} strokeWidth="1.2" /><path d="M-4 -8 l-1.4 -4 M1 -8.4 v-4.4 M6 -7.4 l1.6 -3.8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></g> : null}
      </g>
      <rect width={W} height={H} rx="5" fill="none" stroke={LINE} strokeWidth="1.4" />
    </g>
  );
};
const Wall = ({ one }) => {
  const [fx, fy] = place(FALLS);
  return (
    <svg viewBox="0 0 348 226" aria-hidden="true">
      {MOMENTS.map((_, n) => { const [x, y] = place(n); return <g key={n} transform={`translate(${x} ${y})`} opacity={one && n !== FALLS ? 0.26 : 1}><Moment n={n} id={`nfg-looking-${one ? 'a' : 'b'}${n}`} /></g>; })}
      {one ? (
        <>
          <Person x={196} y={218} k={1.24} as="guide" look={-0.75} hands={[[22.4, -18.7]]} />
          <Stroke d={`M${fx + 66} ${fy + 58} L${fx + 80} ${fy + 78}`} w={7} c="#6c7aa8" /><circle cx={fx + 42} cy={fy + 27} r="39" fill="#fff" fillOpacity="0.16" stroke="#6c7aa8" strokeWidth="5" /><Hand x={fx + 80} y={fy + 80} as="guide" />
        </>
      ) : (
        <>
          <Person x={128} y={220} k={1.24} as="nurse" turned hands={[[-22.4, -18.7]]} /><Person x={190} y={222} k={1.24} as="guide" turned hands={[]} /><Person x={252} y={220} k={1.24} as="doctor" turned hands={[[22.4, -18.7]]} />
        </>
      )}
    </svg>
  );
};
export function Looking({ part, line }) {
  return (
    <div className="nfg-looking-of">
      {[1, 2].map((side) => (
        <section key={side}>
          <Wall one={side === 1} />
          <h3>{part.heads[side]}</h3>
          <dl>{part.rows.map((row) => <div key={row[0]}><dt>{row[0]}</dt><dd>{line(row[side])}</dd></div>)}</dl>
        </section>
      ))}
    </div>
  );
}
