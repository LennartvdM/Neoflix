/**
 * gaps.jsx — what a recording doesn't have (What do you record?). `Missed`: one recording as a strip of four pictures, and which of them aren't there; the words are the part's own steps, beside
 * their strip. `Sound`: the same recording three times over one line of sound: nothing, everything at once, and then who speaks. The voices are the same in the second and the third, so one can see that
 * they were there. The lines are drawn and not measured: nothing can be read off them, and there are no numbers.
 */
import React from 'react';
import { Recorded } from './child';
import { Person } from './people';

/** Per step, picture by picture: there, not there, or somebody in front of it. */
const STRIPS = [['', '', '', ''], ['', '', 'on', 'on'], ['on', 'on', 'on', ''], ['on', 'behind', 'behind', 'on']];
const Strip = ({ of }) => (
  <svg viewBox="0 0 334 62" aria-hidden="true">
    {of.map((it, k) => (
      <g key={k} transform={`translate(${42 + k * 83.4} 31)`} className={it || 'none'}>
        <rect x="-39" y="-24" width="78" height="48" rx="6" className="frame" />
        {it ? <svg x="-38" y="-23" width="76" height="46" viewBox="-75 -44 150 88" preserveAspectRatio="xMidYMid slice"><Recorded />{it === 'behind' ? <Person x={6} y={166} k={2.6} as="doctor" turned film /> : null}</svg> : null}
      </g>
    ))}
  </svg>
);
export const Missed = ({ part, line }) => (
  <ol className="nfg-missed-of">{part.steps.map(({ title, text }, n) => <li key={title}><Strip of={STRIPS[n]} /><div><h3>{title}</h3><p>{line(text)}</p></div></li>)}</ol>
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
