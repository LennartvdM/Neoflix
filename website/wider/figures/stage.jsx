/**
 * stage.jsx — a room for a walk (Walk.jsx): the people in it stay the same people from stop to stop, and what they need comes and goes with them.
 *
 *   const Picture = stage(CAST, STOPS);
 *   CAST   { name: 'doctor' | 'nurse' | 'other' | 'grey' | 'office' }, those who stand behind first
 *   STOPS  one per stop of `tells`: { title, who: { name: [x, row, is, look] }, things: [[Thing, { is, x, … }]] }
 *          row: 'back' or 'front'; is: what the text calls them, one or more words with a space between; look: where to, -1 to 1 (else: to the middle).
 *          Who isn't named isn't there: they come and go in their own place (useStands, people.jsx).
 * A thing that stands there in two stops running (the same `key`) stays where it is. Blue is medical staff, green a nurse, grey somebody of whom it isn't said, `office` who works elsewhere in the building: no cap.
 * `you` has a word above the head: that is the reader, and we don't know what they are.
 */
import React from 'react';
import { Child, Recorded } from './child';
import { Body, useStands } from './people';
import './stage.css';

const W = 560;
const FEET = { back: 236, front: 322 };
const words = (is) => (is || '').split(' ');

function Somebody({ name, as, p, at, lit, points, k }) {
  const [, row, is, look] = p || [];
  const { x, y, comes, side } = useStands(p ? [p[0], FEET[row]] : null);
  const said = points && words(is).includes(lit);
  const eyes = look ?? Math.max(-1, Math.min(1, (W / 2 - x) / 260));
  return (
    <g className={`nfg-who ${as}${p ? '' : ' gone'}${comes}${points && p && !said ? ' dim' : ''}${said ? ' lit' : ''}`} data-is={words(is)[0] || undefined} style={{ transform: `translate(${x}px, ${y}px)`, '--k': k, '--from': k % 5, '--side': side }}>
      <g className={`nfg-who__walks ${at % 2 ? 'a' : 'b'}`}><g className="nfg-who__hops">
        <Body look={eyes} hair={as === 'office'} />
      </g></g>
      {name === 'you' ? <text y={y === FEET.back ? -86 : 18} textAnchor="middle" className="nfg-you">you</text> : null}
    </g>
  );
}

export function stage(cast, stops) {
  // Everything that ever stands there, once: with the stops it is there at.
  const things = [];
  stops.forEach((stop, s) => (stop.things || []).forEach(([Thing, props]) => {
    const key = props.key || `${Thing.name}-${props.is || ''}-${s}`;
    const had = things.find((t) => t.key === key);
    if (had) had.at.push(s); else things.push({ key, Thing, props, at: [s] });
  }));
  return function Stage({ at, lit }) {
    const now = stops[at];
    const points = lit && Object.values(now.who).some(([, , is]) => words(is).includes(lit));
    const drawn = (front) => things.filter((t) => !!t.props.front === front).map(({ key, Thing, props: { key: _, front: __, ...props }, at: there }) => (
      <g key={key} data-is={props.is} className={`nfg-room__set thing${there.includes(at) ? ' on' : ''}${lit && lit === props.is ? ' lit' : ''}`}><Thing {...props} /></g>
    ));
    return (
      <svg viewBox={`0 0 ${W} 360`} className="nfg-room nfg-stage" aria-hidden="true">
        <rect width={W} height="360" rx="16" className="card" />
        <rect y="248" width={W} height="96" className="floor" />
        {now.title ? <text x="20" y="34" className={`title${(now.things || []).some(([Thing]) => Thing === Dots || Thing === Bar) ? '' : ' said'}`}>{now.title}</text> : null}
        {drawn(false)}
        {Object.entries(cast).map(([name, as], k) => <Somebody key={name} name={name} as={as} k={k} at={at} lit={lit} points={points} p={now.who[name]} />)}
        {drawn(true)}
      </svg>
    );
  };
}

/* What can stand there. Each is drawn round (0, 0), and gets its place from x and y. */
export const Bed = ({ x = 280, y = 300 }) => <g transform={`translate(${x} ${y})`}><path d="M-50 6 V34 M50 6 V34" className="leg" /><rect x="-64" y="-8" width="128" height="17" rx="8" className="screen" /><Child y={-19.5} k={1.02} /></g>;
export const Phone = ({ x = 470, y = 322, on }) => <g transform={`translate(${x} ${y})`}>{on ? <><defs><linearGradient id="nfg-sees" gradientUnits="userSpaceOnUse" x1="-10" x2="-282" y1="0" y2="0"><stop offset="0" stopColor="var(--c-nurse-glove)" stopOpacity="0.42" /><stop offset="0.6" stopColor="var(--c-nurse-cap)" stopOpacity="0.2" /><stop offset="1" stopColor="var(--c-nurse-cap)" stopOpacity="0" /></linearGradient></defs><path d="M-10 -86 L-282 -150 V-14 Z" className="sees" /></> : null}<path d="M0 -62 V-30 M0 -34 L-20 0 M0 -34 L20 0 M0 -34 V0" className="leg" /><rect x="-11" y="-108" width="22" height="46" rx="5" className="device" /><circle cx="-4" cy="-100" r="3" className={on ? 'light on' : 'light'} /></g>;
export const Door = ({ x, says }) => <g transform={`translate(${x} 248)`}><rect x="-44" y="-138" width="88" height="138" rx="5" className="screen" /><circle cx="33" cy="-62" r="4" className="knob" /><text y="-150" textAnchor="middle" className="many">{says}</text></g>;
/** `small`: on the table between them; `near`: larger, for one row of people under it. */
export const Shows = ({ x = 280, y = 100, small, near }) => <g transform={`translate(${x} ${y}) scale(${small ? 0.72 : near ? 1.42 : 1})`}><rect x="-76" y="-44" width="152" height="88" rx="10" className="screen" /><Recorded /></g>;
export const Clock = ({ x = 502, y = 92, half }) => <g transform={`translate(${x} ${y})`} className="clock"><circle r="33" className="screen" />{half ? <path d="M0 0 V-27 A27 27 0 0 1 0 27 Z" className="half" /> : null}<path d={half ? 'M0 0 V-21 M0 0 V21' : 'M0 0 V-21 M0 0 L13 9'} className="hands-of" /></g>;
/** Something said: a question, or how it is told (lines). */
export const Says = ({ x, y = 120, what = 'asks' }) => <g transform={`translate(${x} ${y})`} className="says"><path d="M-30 -26 H30 Q40 -26 40 -16 V8 Q40 18 30 18 H-4 L-16 32 V18 H-30 Q-40 18 -40 8 V-16 Q-40 -26 -30 -26 Z" className="balloon" />{what === 'asks' ? <text y="6" textAnchor="middle" className="asks">?</text> : <path d="M-24 -12 H24 M-24 -2 H24 M-24 8 H8" className="lines" />}</g>;
export const Table = ({ x = 280, y = 296, wide = 200 }) => <g transform={`translate(${x} ${y})`}><path d={`M${14 - wide / 2} 6 V40 M${wide / 2 - 14} 6 V40`} className="leg" /><rect x={-wide / 2} y="-5" width={wide} height="13" rx="6.5" className="screen" /></g>;
export const Paper = ({ x, y = 268, ticks = true, big = 1 }) => <g transform={`translate(${x} ${y}) scale(${big})`}><rect x="-15" y="-20" width="30" height="40" rx="3" className="paper" /><path d={ticks ? 'M-8 -10 l3 3 l5 -6 M4 -9 H9 M-8 1 l3 3 l5 -6 M4 2 H9 M-8 12 H9' : 'M-8 -10 H8 M-8 -2 H8 M-8 6 H3'} className="lines" /></g>;
/** A month, and the day in it that has been agreed on. */
export const Calendar = ({ x = 280, y = 190, big = 1 }) => <g transform={`translate(${x} ${y}) scale(${big})`}><rect x="-44" y="-38" width="88" height="80" rx="8" className="paper" /><path d="M-44 -18 H44" stroke="var(--c-pen)" strokeWidth="1.6" /><path d="M-22 -45 v13 M22 -45 v13" className="leg" />{[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => (r === 1 && c === 3 ? null : <rect key={`${r}${c}`} x={-35 + c * 15} y={-10 + r * 16} width="10" height="10" rx="2.6" fill="var(--c-none)" />)))}<rect x="6" y="2" width="18" height="18" rx="4.5" fill="var(--c-doctor)" /><path d="M10.4 11.2 l3.2 3.2 l6 -6.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></g>;
export const Cups = ({ x = 280, y = 300 }) => <g transform={`translate(${x} ${y})`}><path d="M0 8 V36 M-18 36 H18" className="leg" /><ellipse cy="4" rx="44" ry="8" className="screen" />{[-17, 17].map((c) => <g key={c} transform={`translate(${c} -7)`}><path d="M-8 -7 H8 V2 Q8 8 2 8 H-2 Q-8 8 -8 2 Z" className="paper" /><path d="M8 -4 q7 1 0 7" className="lines" /></g>)}</g>;
/** So many of so many, a dot each: `of` in rows of `wide`, the first `n` in colour. */
export const Dots = ({ x = 280, y = 90, n, from = 0, wide = 20, says, pale }) => <g transform={`translate(${x} ${y})`} className={`dots${pale ? ' pale' : ''}`}>{says ? <text x="-6" y="-16" className="many">{says}</text> : null}{Array.from({ length: n }, (_, k) => <circle key={k} cx={((k + from) % wide) * 17} cy={Math.floor((k + from) / wide) * 17} r="6" />)}</g>;
/** How long something took: a line from the left, `n` of `most`, with what it was at its end. */
export const Bar = ({ x = 40, y = 100, n, most, wide = 440, says, pale }) => <g transform={`translate(${x} ${y})`} className={pale ? 'pale' : undefined}><rect width={(n / most) * wide} height="22" rx="6" className="long" /><text x="0" y="-9" className="many">{says}</text></g>;
/** Where a recording was. */
export const Gone = ({ x = 280, y = 120 }) => <g transform={`translate(${x} ${y}) scale(1.42)`}><rect x="-76" y="-44" width="152" height="88" rx="10" className="gone-from" /></g>;
