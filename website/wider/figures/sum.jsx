/**
 * sum.jsx — the hours for one's own ward (What does it take?). The page adds them up for Leiden, and for six people; here one does it with one's own numbers. Only what the page gives:
 * half an hour for everybody who comes, and two to three hours for whoever chairs. A full circle is an hour. The hours afterwards aren't in it, and it says so. Nothing is kept. Not on paper.
 */
import React, { useEffect, useState } from 'react';
import { Head } from './people';

const [WIDE, STEP] = [15, 36];
const half = (n) => (n % 1 ? `${Math.floor(n) || ''}½` : `${n}`);
const span = (low, high) => `${half(low)} to ${half(high)}`;

/** One hour, the first half of one, or one that may not be needed. */
const Hour = ({ x, y, is, part = 1 }) => (
  <g transform={`translate(${x} ${y})`} className={`hour ${is}`}><circle r="13" className="face" />{part === 1 ? <circle r="9.6" className="full" /> : <path d="M0 -9.6 A9.6 9.6 0 0 1 0 9.6 Z" className="full" />}</g>
);

function Picture({ people }) {
  const rows = Math.ceil(people / WIDE);
  const top = rows * 38 + 24;
  return (
    <svg viewBox={`0 0 ${WIDE * STEP + 8} ${top + 78}`} aria-hidden="true">
      {Array.from({ length: people }, (_, k) => <Head key={k} x={22 + (k % WIDE) * STEP} y={20 + Math.floor(k / WIDE) * 38} k={0.62} as={k === 0 ? 'guide' : k % 2 ? 'nurse' : 'doctor'} />)}
      {Array.from({ length: Math.ceil(people / 2) }, (_, k) => <Hour key={k} x={22 + k * STEP} y={top + 8} is="all" part={k < Math.floor(people / 2) ? 1 : 0.5} />)}
      <Head x={22} y={top + 54} k={0.62} as="guide" />
      {[0, 1, 2].map((k) => <Hour key={k} x={22 + (k + 1) * STEP} y={top + 54} is={k === 2 ? 'chair maybe' : 'chair'} />)}
    </svg>
  );
}

function Many({ says, one, n, set, least, most }) {
  return (
    <div className="nfg-sum__many" role="group" aria-label={says}>
      <span>{says}</span>
      <button type="button" aria-label={`One ${one} fewer`} disabled={n <= least} onClick={() => set(n - 1)}>−</button>
      <output aria-live="off">{n}</output>
      <button type="button" aria-label={`One ${one} more`} disabled={n >= most} onClick={() => set(n + 1)}>+</button>
    </div>
  );
}

export function Sum() {
  const [people, setPeople] = useState(6);
  const [times, setTimes] = useState(1);
  const [low, high] = [people / 2 + 2, people / 2 + 3];
  // Said aloud once, when somebody has stopped pressing, and not at every press.
  const is = `${people} people: ${span(low, high)} hours for a session${times > 1 ? `, and ${span(low * times, high * times)} hours a month` : ''}`;
  const [aloud, setAloud] = useState('');
  useEffect(() => { const soon = setTimeout(() => setAloud((had) => (had || people !== 6 || times !== 1 ? is : had)), 900); return () => clearTimeout(soon); }, [is]);
  return (
    <div className="nfg-sum__card">
      <h3>And for your own ward?</h3>
      <div className="nfg-sum__asks">
        <Many says="People who come" one="person" n={people} set={setPeople} least={2} most={30} />
        <Many says="Sessions a month" one="session a month" n={times} set={setTimes} least={1} most={8} />
      </div>
      <Picture people={people} />
      <p className="nfg-sum__is"><b>{span(low, high)} hours</b> for a session{times > 1 ? <>, and <b>{span(low * times, high * times)} hours</b> a month</> : null}</p>
      <p className="nfg-hear" role="status">{aloud}</p>
      <p>A circle is an hour of somebody’s time, for one session. That’s half an hour for everybody who comes, and two to three hours for whoever chairs, as in Leiden. The people in the recording also need time to look at it beforehand, and what has to be done afterwards comes on top.</p>
    </div>
  );
}
