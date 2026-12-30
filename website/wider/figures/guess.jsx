/**
 * guess.jsx — how long is thirty seconds? (We already debrief): the page says how hard it is to tell how long something took, and here one finds out on oneself. One presses, reads on below,
 * and presses again when one thinks thirty seconds have gone by. Nothing is kept, and nothing moves while it runs: the watch is out of sight then, that's the point. Not on paper.
 */
import React, { useRef, useState } from 'react';
import { Person } from './people';

const R = 40;
const LONG = 30;
const point = (s) => { const a = (s / 60) * 2 * Math.PI; return `${(R * Math.sin(a)).toFixed(2)} ${(-R * Math.cos(a)).toFixed(2)}`; };
const slice = (s) => `M0 0 L0 ${-R} A${R} ${R} 0 ${s > 30 ? 1 : 0} 1 ${point(s)} Z`;

/** One turn is a minute, as on the stopwatches of What else can you use it for? */
const Picture = ({ on, took }) => (
  <svg viewBox="0 0 230 176" aria-hidden="true">
    <Person x={64} y={166} k={1.6} as="nurse" look={on ? -0.75 : 0.6} hands={on ? undefined : [[-26, -22], [30, -34]]} />
    <g transform="translate(166 92)">
      <path d="M0 -50 V-60 M-9 -61 H9" stroke="var(--c-pen)" strokeWidth="5" strokeLinecap="round" /><circle r="48" fill="#fff" stroke="var(--c-pen)" strokeWidth="2.4" />
      {on ? <text y="13" textAnchor="middle">?</text> : took == null ? <path d={slice(LONG)} fill="var(--c-nurse-cap)" /> : (
        <>{took >= 60 ? <circle r={R} fill="var(--c-doctor-pale)" /> : null}{took % 60 >= 0.5 ? <path d={slice(took % 60)} fill="var(--c-doctor-cap)" /> : null}<path d={`M0 ${R - 9} V${R + 7}`} stroke="var(--c-nurse)" strokeWidth="4" strokeLinecap="round" /></>
      )}
    </g>
  </svg>
);
const said = (s) => (s < 60 ? `${s} second${s === 1 ? '' : 's'}` : `${Math.floor(s / 60)} minute${s < 120 ? '' : 's'}${s % 60 ? ` and ${s % 60} second${s % 60 === 1 ? '' : 's'}` : ''}`);

export function Guess() {
  const from = useRef(0);
  const [on, setOn] = useState(false);
  const [took, setTook] = useState(null);
  const press = () => {
    if (on) { setTook(Math.round((performance.now() - from.current) / 1000)); setOn(false); } else { from.current = performance.now(); setTook(null); setOn(true); }
  };
  return (
    <div className="nfg-guess__card">
      <Picture on={on} took={took} />
      <div>
        <h3>How long is thirty seconds?</h3>
        <p aria-live="polite">{took != null
          ? <><b>It was {said(took)}.</b> {Math.abs(took - LONG) <= 3 ? 'That’s close. The people interviewed above found it especially hard to say afterwards how long something had taken.' : 'It’s hard to tell, also when nothing else is going on.'}</>
          : on ? 'It’s running. Read on below, and press again when you think thirty seconds have gone by.' : 'Try it on yourself. Press start, read on below, and press again when you think they have gone by.'}</p>
        <button type="button" onClick={press}>{on ? 'Now' : took == null ? 'Start' : 'Once more'}</button>
      </div>
    </div>
  );
}
