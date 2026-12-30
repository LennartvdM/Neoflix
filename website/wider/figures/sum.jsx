/**
 * sum.jsx — the hours for one's own ward (What does it take?). The page adds them up for Leiden, and for six people; here one does it with one's own numbers. Only what the page gives:
 * half an hour for everybody who comes, and two to three hours for whoever chairs. A full clock is an hour. The hours afterwards aren't in it, and it says so. Nothing is kept. Not on paper.
 */
import React, { useEffect, useState } from 'react';
import { Head } from './people';

const half = (n) => (n % 1 ? `${Math.floor(n) || ''}½` : `${n}`);
const span = (low, high) => `${half(low)} to ${half(high)}`;

/** An hour of somebody's time as a small clock: all of it, half of it, or one that may not be needed. */
const Hour = ({ y, is, part = 1 }) => <g transform={`translate(18 ${y})`} className={`hour ${is}`}><circle r="13" className="face" />{part === 1 ? <circle r="9.6" className="full" /> : <path d="M0 -9.6 A9.6 9.6 0 0 1 0 9.6 Z" className="full" />}</g>;

/** Whoever comes, each with their own half hour under them; and whoever chairs, with the hours it takes them. Both rows say what they are: for a while they didn't, and nobody could have told. */
const Rows = ({ people }) => (
  <dl className="nfg-sum__rows">
    <div><dt>Everybody who comes, half an hour each</dt><dd><b>{half(people / 2)} {people === 2 ? 'hour' : 'hours'}</b></dd>
      <dd className="them" aria-hidden="true">{Array.from({ length: people }, (_, k) => <svg key={k} aria-hidden="true" viewBox="0 0 36 68"><Head x={18} y={18} k={0.62} as={k === 0 ? 'guide' : k % 2 ? 'nurse' : 'doctor'} /><Hour y={52} is="all" part={0.5} /></svg>)}</dd></div>
    <div><dt>Whoever chairs, to prepare it</dt><dd><b>2 to 3 hours</b></dd>
      <dd className="them" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 36 36"><Head x={18} y={18} k={0.62} as="guide" /></svg>{[0, 1, 2].map((k) => <svg key={k} aria-hidden="true" viewBox="0 0 36 36"><Hour y={18} is={k === 2 ? 'chair maybe' : 'chair'} /></svg>)}</dd></div>
  </dl>
);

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
      <Rows people={people} />
      <p className="nfg-sum__is"><b>{span(low, high)} hours</b> for a session{times > 1 ? <>, and <b>{span(low * times, high * times)} hours</b> a month</> : null}</p>
      <p className="nfg-hear" role="status">{aloud}</p>
      <p>With the hours as they are in Leiden. The people in the recording also need time to look at it beforehand, and what has to be done afterwards comes on top.</p>
    </div>
  );
}
