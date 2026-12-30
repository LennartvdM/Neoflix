/**
 * helps.jsx — what helps, according to Leiden (How do you keep it going?): under each of its four lines what it comes to. The lines are the part's own; laid out as the camera settings are (`.nfg-set-so`).
 */
import React from 'react';
import { Child } from './child';
import { Head } from './people';
import { Hand, LINE, Stroke } from './ranin';

const [BLUE, TEAL, PALE] = ['var(--c-doctor)', 'var(--c-nurse)', 'var(--c-pen-soft)'];
const Shot = ({ x, y }) => <g transform={`translate(${x} ${y})`}><rect x="-27" y="-18" width="54" height="36" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Child x={1} y={3} k={0.56} /></g>;
const SHOWS = [
  // the chair goes from one to the other
  <><Head x={34} y={38} k={0.86} as="doctor" look={0.8} /><Head x={140} y={38} k={0.86} as="nurse" look={-0.8} /><Stroke d="M76 84 V62 H98 V84 M76 62 V38" w={4.6} /><rect x="72" y="58" width="30" height="7" rx="3.5" fill={PALE} stroke={LINE} strokeWidth="1.4" /><Stroke d="M68 20 q19 -14 38 0 M99 19.4 l7.4 1 l0.6 -7.4" w={2.8} c={BLUE} /></>,
  // one switch
  <><Stroke d="M88 62 L74 88 M88 62 L102 88" w={4} /><rect x="54" y="18" width="68" height="46" rx="9" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.9" /><circle cx="74" cy="41" r="13" fill="var(--c-pen-dark)" /><rect x="93" y="34" width="22" height="13" rx="6.5" fill="var(--c-nurse-pale)" stroke={TEAL} strokeWidth="1.8" /><circle cx="108.5" cy="40.5" r="4.6" fill={TEAL} /><Hand x={122} y={49} as="nurse" r={7} /></>,
  // what came out, and that it worked
  <><g transform="translate(62 46) rotate(-4)"><rect x="-32" y="-36" width="64" height="72" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.9" /><rect x="-25" y="-29" width="50" height="11" rx="2.5" fill="var(--c-doctor-light)" /><Stroke d="M-25 -8 h50 M-25 2 h50 M-25 12 h32" w={2.8} c={PALE} /></g><g transform="translate(92 70)"><circle r="12" fill={TEAL} /><Stroke d="M-5.4 0.4 l3.8 3.8 l7.4 -8.4" w={3} c="#fff" /></g><Head x={134} y={44} k={0.86} as="other" look={-0.8} /></>,
  // the same again, some months on
  <><Shot x={38} y={46} /><Shot x={136} y={46} /><g transform="translate(87 44)"><rect x="-13" y="-12" width="26" height="25" rx="4" fill="#fff" stroke={BLUE} strokeWidth="1.7" /><path d="M-13 -4 h26" stroke={BLUE} strokeWidth="1.7" /><Stroke d="M-6 -15 v5 M6 -15 v5" w={2.2} c={BLUE} /><Stroke d="M-6 5 h11 m-4 -4 l4 4 l-4 4" w={2.2} c={BLUE} /></g></>,
];
export const Helps = ({ part, line }) => (
  <ul className="nfg-set-so">{part.lines.map((text, n) => <li key={text}><svg viewBox="7 0 160 94" aria-hidden="true">{SHOWS[n]}</svg><p>{line(text)}</p></li>)}</ul>
);
