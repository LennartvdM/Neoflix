/**
 * toknow.jsx — what a family will want to know (Is the family all right with it?): what they ask, in their own bubble, and next to it what it is good to have ready. The two
 * parents take turns. No more than that: one looks it up before one goes to the bedside. The words are `tells` in wider/content/more.js.
 */
import React from 'react';
import { paragraphs } from '../content/places.js';
import { Dot, Person, TONES } from './people';

/** The two of them, over the edge of the card. */
const Look = () => (
  <svg viewBox="0 0 132 52" className="look" aria-hidden="true">
    <clipPath id="nfg-over"><rect x="-10" y="-20" width="152" height="70" /></clipPath>
    <g clipPath="url(#nfg-over)"><Person x={38} y={82} as="parent" look={-0.75} hands={[]} /><Person x={94} y={84} as="partner" look={-0.6} hands={[]} /></g>
    {[[12, 'parent'], [64, 'parent'], [70, 'partner'], [120, 'partner']].filter((_, k) => k !== 1).map(([x, as]) => <circle key={x} cx={x} cy="49.5" r="5" fill={TONES[as].skin} stroke={TONES[as].line} strokeWidth="1.3" />)}
  </svg>
);
export const ToKnow = ({ part, line }) => (
  <dl className="nfg-card nfg-questions">
    <Look />
    {part.tells.map((it, n) => (
      <div key={it.at}>
        <dt><Dot as={n % 2 ? 'partner' : 'parent'} look={0.7} /><span>{it.at}</span></dt>
        <dd>{paragraphs(it.text).map((text) => <p key={text}>{line(text)}</p>)}</dd>
      </div>
    ))}
  </dl>
);
