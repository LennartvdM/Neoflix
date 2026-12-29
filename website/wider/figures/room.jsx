/** room.jsx — “Who is in the room?” and beside it: a head for everybody, or a mark for every session and every recording. */
import React from 'react';
import { bare } from '../content/places.js';
import { Dot } from './people';

const of = (cell) => cell.match(/(\d+) of (\d+)/).slice(1).map(Number);

/** So many of so many: a head each. In a colour of its own: blue would say that they are all medical staff, and that isn't known. */
export function OfThem({ part }) {
  const [some, all] = of(part.figure);
  return (
    <div className="nfg-card nfg-of">
      <p><b>{part.figure}</b> {bare(part.what)}</p>
      <div aria-hidden="true">{Array.from({ length: all }, (_, n) => <Dot key={n} as={n < some ? 'guide' : 'nobody'} look={((n * 7) % 5) / 3 - 0.7} style={{ '--n': n }} />)}</div>
    </div>
  );
}

/** So many sessions, and so many recordings in them: a mark for each. How many there were in one session isn't known, so the two stand under each other and nothing ties them. */
export function Sessions({ part }) {
  const [sessions, recordings] = [part.figure, part.what].map((text) => Number(text.match(/\d+/)[0]));
  return (
    <div className="nfg-card nfg-of nfg-sessions-of">
      <p><b>{part.figure}</b> {bare(part.what)}</p>
      <section aria-hidden="true">
        <svg aria-hidden="true" viewBox="0 0 440 64">{Array.from({ length: sessions }, (_, n) => <circle key={n} cx={11 + (n % 20) * 22} cy={10 + Math.floor(n / 20) * 22} r="7.8" className="session" />)}</svg>
        <span>sessions</span>
        <svg aria-hidden="true" viewBox="0 0 440 116">{Array.from({ length: recordings }, (_, n) => <g key={n} transform={`translate(${11 + (n % 20) * 22} ${10 + Math.floor(n / 20) * 19.4})`} className="recording"><rect x="-9" y="-6.6" width="18" height="13.2" rx="3" /><path d="M-2.6 -3.6 L3.6 0 L-2.6 3.6 Z" /></g>)}</svg>
        <span>recordings</span>
      </section>
    </div>
  );
}
