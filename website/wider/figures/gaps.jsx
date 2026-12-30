/**
 * gaps.jsx — what a recording doesn't have (What do you record?). `Missed`: one recording as a strip of four pictures, and which of them aren't there, and under it how that came about; the words are the part's own steps,
 * beside it. `Sound`: the same recording three times over one line of sound: nothing, everything at once, and then who speaks. The voices are the same in the second and the third, so one can see that
 * they were there. The lines are drawn and not measured: nothing can be read off them, and there are no numbers.
 */
import React from 'react';
import { Child, Recorded } from './child';
import { Person, TONES } from './people';

/** Per step, picture by picture: there, not there, or somebody in front of it. */
const STRIPS = [['', '', '', ''], ['', '', 'on', 'on'], ['on', 'on', 'on', ''], ['on', 'behind', 'behind', 'on']];
const LINE = 'var(--c-pen)'; const FLOOR = 186;
const Hand = ({ x, y, as, r = 6.6 }) => <circle cx={x} cy={y} r={r} fill="var(--c-wash-white)" stroke={TONES[as].line} strokeWidth="1.8" />;
const Shade = ({ x, w = 30 }) => <ellipse cx={x} cy={FLOOR + 1} rx={w} ry="4.6" fill="var(--c-screen-light)" opacity="0.1" />;
/** The camera on its stand, looking to the left: `on`, and then it sees something, or not. */
const Camera = ({ x = 292, on }) => (
  <g>
    {on ? <path d={`M${x - 16} 108 L96 96 V170 Z`} fill="var(--c-nurse-light)" opacity="0.32" /> : null}<Shade x={x} w={24} />
    <path d={`M${x} 122 L${x - 17} ${FLOOR} M${x} 122 L${x + 17} ${FLOOR} M${x} 122 V${FLOOR - 4}`} stroke={LINE} strokeWidth="4" strokeLinecap="round" />
    <rect x={x - 18} y="92" width="38" height="28" rx="6" fill="var(--c-rule)" stroke={LINE} strokeWidth="1.8" /><rect x={x - 26} y="99" width="10" height="14" rx="3" fill={on ? 'var(--c-pen-dark)' : '#fff'} stroke={LINE} strokeWidth="1.8" /><circle cx={x + 11} cy="100" r="3.2" fill={on ? 'var(--c-nurse)' : '#fff'} stroke={on ? 'var(--c-nurse)' : LINE} strokeWidth="1.4" />
  </g>
);
/** The two who are busy, one on each side of the baby: the same in all four. (Close together and turned to each other they would be kissing.) */
const Busy = () => (
  <g>
    <Shade x={86} w={72} /><Person x={38} y={FLOOR - 6} k={1.12} as="doctor" look={0.4} hands={[]} /><Person x={134} y={FLOOR - 6} k={1.12} as="nurse" look={-0.4} hands={[]} />
    <path d="M24 164 V186 M148 164 V186" stroke={LINE} strokeWidth="4.6" strokeLinecap="round" /><rect x="8" y="155" width="156" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><Child x={90} y={145} k={0.94} />
    <Hand x={66} y={128} as="doctor" /><Hand x={110} y={134} as="nurse" />
  </g>
);
/** Why it isn't there: nobody has come to the camera; somebody comes running; somebody has switched it off already; somebody stands in front of it. */
const WHY = [
  <><Busy /><Camera /></>,
  <><Busy /><Camera /><Shade x={222} /><g className="nfg-a-up"><g transform="rotate(12 222 186)"><Person x={222} y={FLOOR - 2} k={1.16} as="other" look={0.85} hands={[[-26, -26]]} /></g><Hand x={260} y={122} as="other" /></g><path d="M178 124 h15 M172 138 h18" stroke="var(--c-pen-soft)" strokeWidth="3" strokeLinecap="round" /></>,
  <><Busy /><Camera /><Shade x={240} /><Person x={240} y={FLOOR} k={1.16} as="other" look={0.8} hands={[[-22.4, -18.7]]} /><Hand x={288} y={88} as="other" /></>,
  <><Camera on /><Busy /><Shade x={214} /><Person x={212} y={FLOOR + 3} k={1.36} as="doctor" turned /></>,
];
const Strip = ({ of, why }) => (
  <svg viewBox="0 0 334 194" aria-hidden="true">
    {of.map((it, k) => (
      <g key={k} transform={`translate(${42 + k * 83.4} 31)`} className={it || 'none'}>
        <rect x="-39" y="-24" width="78" height="48" rx="6" className="frame" />
        {it ? <svg x="-38" y="-23" width="76" height="46" viewBox="-75 -44 150 88" preserveAspectRatio="xMidYMid slice"><Recorded />{it === 'behind' ? <Person x={6} y={166} k={2.6} as="doctor" turned film /> : null}</svg> : null}
      </g>
    ))}
    {why}
  </svg>
);
export const Missed = ({ part, line }) => (
  <ol className="nfg-missed-of">{part.steps.map(({ title, text }, n) => <li key={title}><Strip of={STRIPS[n]} why={WHY[n]} /><div><h3>{title}</h3><p>{line(text)}</p></div></li>)}</ol>
);

/** One of three pieces of the line: 46 bars, each half as high as it says. Who speaks: one, then the other, then the first again. */
const BARS = Array.from({ length: 46 }, (_, k) => k);
const wave = (k, a, b) => Math.abs(Math.sin(k * a) * 0.6 + Math.sin(k * b + 1) * 0.4);
const SPEAKS = [[4, 14, 'doctor'], [19, 30, 'nurse'], [35, 42, 'doctor']];
const voice = (k) => { const it = SPEAKS.find(([from, to]) => k >= from && k <= to); return it ? { who: it[2], high: 7 + 17 * wave(k, 1.7, 0.9) * Math.sin(((k - it[0] + 1) / (it[1] - it[0] + 2)) * Math.PI) ** 0.5 } : null; };
const Line = ({ n }) => (
  <svg viewBox="0 0 276 64" className="line" aria-hidden="true">
    {BARS.map((k) => {
      const says = n ? voice(k) : null;
      const noise = n === 1 ? 13 + 15 * wave(k, 2.3, 1.1) : 1.5;
      return <g key={k} transform={`translate(${3 + k * 6} 32)`} style={{ '--n': k }}><rect x="-1.7" y={-noise} width="3.4" height={noise * 2} rx="1.7" className="noise" />{says ? <rect x="-1.7" y={-says.high} width="3.4" height={says.high * 2} rx="1.7" className={says.who} /> : null}</g>;
    })}
  </svg>
);
export const Sound = ({ part, line }) => (
  <ol className="nfg-sound-of">
    {part.steps.map(({ title, text }, n) => (
      <li key={title} className={['silent', 'noisy', 'clear'][n]}>
        <svg viewBox="-77 -45 154 90" aria-hidden="true"><rect x="-76" y="-44" width="152" height="88" rx="10" className="screen" /><Recorded who={n > 0} /></svg>
        <Line n={n} />
        <h3>{title}</h3><p>{line(text)}</p>
      </li>
    ))}
  </ol>
);
