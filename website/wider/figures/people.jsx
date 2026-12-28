/** people.jsx — the film's people, flat: a big round head with a cap, no face, a small body, loose round hands. Outlines in their own colour. */
import React from 'react';

export const TONES = {
  doctor: { cap: '#8fa1f4', body: '#8296f0', line: '#5f76e6' },
  nurse: { cap: '#86d3d9', body: '#74bcc6', line: '#1f9298' },
  other: { cap: '#c3cfe8', body: '#b9c8e4', line: '#8b9ac2' },
  guide: { cap: '#a9b5d8', body: '#93a0c8', line: '#6c7aa8' },
  // (no caps: who doesn't work on the ward has hair)
  parent: { cap: '#b4c2e2', body: '#c9d5ec', line: '#8292bd', hair: true },
  partner: { cap: '#94a4d2', body: '#b3c0e0', line: '#6c7aa8', hair: true, bun: true },
  nobody: { cap: '#e9eef8', body: '#e9eef8', line: '#b9c5de' },
};

/**
 * Their cap, on a head of 23 round the origin. It ends above where the eyes would be, and the cheeks and the chin are free: with colour all the way round the face
 * it is a headscarf (the owner, 2026-12-28: "starting to look like they're wearing hijabs or niqabs rather than medical caps"). Whoever looks aside has it lower
 * at the back, where it is tied, as in the film.
 */
export const CAP = 'M-23.7 -1.5 A23.7 23.7 0 0 1 23.7 -1.5 Q0 3 -23.7 -1.5 Z';
export const capTurn = (look) => look * -27;
const BACK = 'M-16.5 17 A23.7 23.7 0 1 1 16.5 17 Q0 23 -16.5 17 Z';
export const HAIR = 'M-23.7 3 A23.7 23.7 0 1 1 23.7 3 Q19.5 -1 17.5 -8 Q7 -5 -4 -12.5 Q-9 -3.5 -17.5 -4 Q-20 1 -23.7 3 Z'; // (with a parting)
const KNOT = 'M0 0 L-6.5 7.5 M0 0 L-1.5 9.5';

/** A head, 48 across round (x, y). `look`: -1 to the left, 1 to the right; `turned`: with its back to us. */
export function Head({ x = 0, y = 0, k = 1, as = 'doctor', look = 0, turned }) {
  const t = TONES[as];
  const tied = !t.hair && !turned && Math.abs(look) > 0.45;
  const sheet = { fill: t.cap, stroke: t.line, strokeWidth: 1.8, strokeLinejoin: 'round' };
  const tie = { fill: 'none', stroke: t.line, strokeWidth: 3.4, strokeLinecap: 'round' };
  const side = look > 0 ? -1 : 1; // (the back of the head)
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {t.bun ? <circle cx={turned ? 0 : side * 11} cy="-24" r="8" {...sheet} /> : null}
      <circle r="23" fill="#fbfcff" stroke={t.line} strokeWidth="1.8" />
      {turned ? (
        <>
          <path d={BACK} {...sheet} />
          {t.hair ? null : <path d="M0 18.5 L-5.5 27 M0 18.5 L5.5 27" {...tie} />}
        </>
      ) : (
        <g transform={`rotate(${capTurn(look) * (t.hair ? 0.6 : 1)})`}>
          {tied ? <g transform={`translate(${side * 23} -2) rotate(${look * 27}) scale(${-side} 1)`}><path d={KNOT} {...tie} /></g> : null}
          <path d={t.hair ? HAIR : CAP} transform={t.hair ? `scale(${-side} 1)` : undefined} {...sheet} />
        </g>
      )}
      <path d="M-15 -13 A20 20 0 0 1 3 -19.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.28" />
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

/** Somebody in the room of a walk (comes.jsx, stage.jsx, props.jsx): coloured by `.nfg-who`, so that they can change while they stand there. `look`: as for a head; `hair`: who doesn't work on the ward. */
export const Body = ({ look = 0, hair, bun }) => (
  <>
    {bun ? <circle cx={look > 0 ? -11 : 11} cy="-75" r="8" className="cap" /> : null}
    <path d="M-10 -34 C-15 -28 -18 -14 -18 -5 Q-18 0 -12 0 H12 Q18 0 18 -5 C18 -14 15 -28 10 -34 Z" className="body" />
    <circle cy="-51" r="23" className="face" />
    <g transform="translate(0 -51)">{hair ? <path d={HAIR} transform={`scale(${look > 0 ? 1 : -1} 1)`} className="cap" /> : <path d={CAP} className="cap" style={{ transform: `rotate(${capTurn(look)}deg)` }} />}</g>
    <path d="M-15 -64 A20 20 0 0 1 3 -70.5" className="shine" />
    <circle cx="-21" cy="-13" r="5.6" className="hand" /><circle cx="21" cy="-13" r="5.6" className="hand right" />
  </>
);
