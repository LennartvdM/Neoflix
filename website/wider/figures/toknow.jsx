/**
 * toknow.jsx — what a family will want to know (Is the family all right with it?): what they ask, in their own bubble, and next to it what it is good to have ready. The two
 * parents take turns. No more than that: one looks it up before one goes to the bedside. The words are `tells` in wider/content/more.js.
 */
import React from 'react';
import { paragraphs } from '../content/places.js';
import { Dot } from './people';

export const ToKnow = ({ part, line }) => (
  <dl className="nfg-card nfg-questions">
    {part.tells.map((it, n) => (
      <div key={it.at}>
        <dt><Dot as={n % 2 ? 'partner' : 'parent'} look={0.7} /><span>{it.at}</span></dt>
        <dd>{paragraphs(it.text).map((text) => <p key={text}>{line(text)}</p>)}</dd>
      </div>
    ))}
  </dl>
);
