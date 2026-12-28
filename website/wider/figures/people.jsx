/** people.jsx — the film's people, flat: a big round head with a cap, no face, a small body, loose round hands. Outlines in their own colour. */
import React from 'react';

export const TONES = {
  doctor: { cap: '#8fa1f4', body: '#8296f0', line: '#5f76e6' },
  nurse: { cap: '#86d3d9', body: '#74bcc6', line: '#1f9298' },
  other: { cap: '#c3cfe8', body: '#b9c8e4', line: '#8b9ac2' },
  guide: { cap: '#a9b5d8', body: '#93a0c8', line: '#6c7aa8' },
  nobody: { cap: '#e9eef8', body: '#e9eef8', line: '#b9c5de' },
};

/** A head, 48 across round (x, y). `look`: -1 to the left, 1 to the right; `turned`: with its back to us. */
export function Head({ x = 0, y = 0, k = 1, as = 'doctor', look = 0, turned }) {
  const t = TONES[as];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r="23" fill={t.cap} stroke={t.line} strokeWidth="1.8" />
      <path d="M-15 -13 A20 20 0 0 1 3 -19.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.28" />
      {turned ? null : <ellipse cx={look * 5} cy="5" rx="16.6" ry="13.4" transform={`rotate(${look * -16} ${look * 5} 5)`} fill="#fbfcff" stroke={t.line} strokeWidth="1" strokeOpacity="0.45" />}
    </g>
  );
}

/** Somebody, standing on (x, y): 75 high. `hands`: where the two are, from the middle of the body. */
export function Person({ x = 0, y = 0, k = 1, as = 'doctor', look = 0, turned, hands = [[-21, -13], [21, -13]] }) {
  const t = TONES[as];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-10 -34 C-15 -28 -18 -14 -18 -5 Q-18 0 -12 0 H12 Q18 0 18 -5 C18 -14 15 -28 10 -34 Z" fill={t.body} stroke={t.line} strokeWidth="1.8" />
      <Head y={-51} as={as} look={look} turned={turned} />
      {hands.map(([a, b], n) => <circle key={n} cx={a} cy={b} r="5.6" fill="#fbfcff" stroke={t.line} strokeWidth="1.6" />)}
    </g>
  );
}
/** One small head as a picture in a line of them. */
export const Dot = ({ as, look, className, style }) => <svg viewBox="-25 -25 50 50" className={className} style={style} aria-hidden="true"><Head as={as} look={look} /></svg>;
