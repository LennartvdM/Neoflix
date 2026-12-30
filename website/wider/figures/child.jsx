/**
 * child.jsx — what the film is about, flat: the child in its cloth with its little hat (`infant` in travelling/film/kit.js, the same measurements), and the picture everybody knows from the film's screens:
 * two gloved hands that come in from the corners, the colleague across, and the line of the monitor under it.
 */
import React, { useId } from 'react';
import { edge, real } from './filmed.js';
import { Head } from './people';

const LINE = 'var(--c-nurse)';
/** What is on a screen has its real colours, as in the film (travelling/film/FOOTAGE.md); a child in a room, and what somebody only thinks of, is as pale as all the rest. */
const PALE = { cloth: 'var(--c-senior-skin)', skin: 'var(--c-wash-white)', hat: 'var(--c-nurse-light)', line: LINE, sleeve: 'var(--c-doctor-body)', cuff: 'var(--c-nurse-glove)', glove: 'var(--c-nurse-light)', sleeves: 'var(--c-doctor)', gloves: LINE };
const FILM = { cloth: real('towel'), skin: real('baby'), hat: real('hat'), line: edge('hat', 0.6), sleeve: real('doctor'), cuff: edge('gloves', 0.86), glove: real('gloves'), sleeves: edge('doctor'), gloves: edge('gloves') };
/**
 * On its back, its head to the left, its middle at (x, y) and lying on y + 11.2: 68 long beside somebody of 75. As in the film since 2026-12-28 (the owner: "I like the swaddled one"): a head as large
 * for its body as everybody's, a little hat with a turned-up edge and one round knot, the face free and empty, and a cloth that tapers to the feet, with one seam across from the shoulder.
 */
const CLOTH = 'M-10 -8.6 C-2 -13.4 12 -11.4 24 -5.4 C30.4 -2.2 33.4 1.4 33 5.4 C32.6 9.2 29.6 11.2 25.6 11.2 H-6 C-14 11.2 -16 -5 -10 -8.6 Z';
const EDGE = 'M-25 -15.6 C-28.4 -5.6 -24.6 6 -15.4 9.8'; // of the hat: turned up, so it is a band
export const Child = ({ x = 0, y = 0, k = 1, film, c = film ? FILM : PALE }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={c.line} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
    <path d={CLOTH} fill={c.cloth} />
    <path d="M33 5.4 C32.6 9.2 29.6 11.2 25.6 11.2 H-6 C10 11 24 9.6 33 5.4 Z" fill={c.line} opacity="0.2" stroke="none" />
    <path d="M1 -11 C3 -2 13 4.6 31.6 5" fill="none" opacity="0.7" />
    <circle cx="-35.2" cy="-1.4" r="3.6" fill={c.hat} />
    <circle cx="-19.4" cy="-3.2" r="14.4" fill={c.skin} />
    <path d="M-25.4 -16.3 A14.4 14.4 0 0 0 -14.6 10.4 C-24.6 6 -28.4 -5.6 -25.4 -16.3 Z" fill={c.hat} />
    <path d={EDGE} fill="none" strokeWidth="6.4" /><path d={EDGE} fill="none" stroke={c.hat} strokeWidth="3.8" /><path d={EDGE} fill="none" stroke="#fff" strokeWidth="3.8" opacity="0.42" />
    <ellipse cx="12" cy="-6.4" rx="7.6" ry="1.5" transform="rotate(18 12 -6.4)" fill="#fff" opacity="0.5" stroke="none" />
  </g>
);

const Thick = ({ d, wide, fill, line }) => <><path d={d} stroke={line} strokeWidth={wide + 2.2} /><path d={d} stroke={fill} strokeWidth={wide} /></>;
/** One hand and its sleeve, from the corner on the left below. */
const Glove = ({ c }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <Thick d="M-82 54 L-54 25" wide={16} fill={c.sleeve} line={c.sleeves} />
    <Thick d="M-51 22 L-47 18" wide={13} fill={c.cuff} line={c.gloves} />
    <path d="M-45 16 L-35 8 M-36 5 L-29 -3 M-33 6 L-23.5 1 M-33 9 L-22 6.5" stroke={c.gloves} strokeWidth="7" /><path d="M-43 14.5 L-36 9" stroke={c.gloves} strokeWidth="13.4" />
    <path d="M-43 14.5 L-36 9" stroke={c.glove} strokeWidth="11.2" /><path d="M-36 5 L-29 -3 M-33 6 L-23.5 1 M-33 9 L-22 6.5" stroke={c.glove} strokeWidth="4.8" />
  </g>
);
/**
 * On a screen of 152 by 88 round (0, 0), without the screen. `left`, `right`: whose hands are there; `who`: also the colleague across (without: only the child and the hands, as Leiden records them);
 * `line`: the monitor's; `bare`: only the child and the hands, to think of.
 */
export function Recorded({ left = true, right = true, who = true, line = true, bare }) {
  const id = useId().replace(/:/g, '');
  const c = bare ? PALE : FILM;
  return (
    <g clipPath={bare ? undefined : `url(#${id})`}>
      {bare ? null : <rect x="-75" y="-43" width="150" height="86" fill="var(--c-wash-light)" />}
      <g className={bare ? undefined : 'nfg-film'}>
      {bare ? null : (
        <>
          <clipPath id={id}><rect x="-75" y="-43" width="150" height="86" rx="9" /></clipPath>
          <rect x="-75" y="-43" width="150" height="86" fill={real('wall')} /><rect x="-75" y="-19" width="150" height="62" fill={real('air')} /><rect x="-75" y="-20" width="150" height="5" fill={real('low')} opacity="0.55" />
          {who ? <><circle cx="-44" cy="-25" r="15" fill={real('steel')} opacity="0.75" /><circle cx="58" cy="-24" r="13" fill={real('learner')} opacity="0.6" /><Head x={12} y={-23} k={0.86} as="nurse" look={-0.45} film /></> : null}
          <path d="M-33 -2 Q-29 -8 -21 -8 H21 Q29 -8 33 -2 L49 26 Q51 34 42 34 H-42 Q-51 34 -49 26 Z" fill={real('wood')} stroke={edge('wood', 0.78)} strokeWidth="1.4" />
        </>
      )}
      {bare ? null : <rect x="-22" y="7" width="44" height="12" rx="6" fill={real('sheet')} />}
      <Child x={-1} y={9} k={0.58} c={c} />
      {left ? <Glove c={c} /> : null}
      {right ? <g transform="scale(-1 1)"><Glove c={c} /></g> : null}
      {bare || !line ? null : <><path d="M-76 27 H76 V44 H-76 Z" fill="var(--c-wash-white)" stroke="var(--c-ground-edge)" strokeWidth="1" /><path d="M-68 36 q6.5 -9 13 0 t13 0 t13 0 t13 0 t13 0 t13 0 t13 0 t13 0" fill="none" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" /></>}
      </g>
    </g>
  );
}
