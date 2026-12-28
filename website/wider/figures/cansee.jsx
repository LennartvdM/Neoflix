/**
 * cansee.jsx — what parents can see in Leiden (Can the family see it too?): two kinds of recording, and the difference between them is what is on it. So each is drawn as it is, with the part's own two
 * questions and answers under it.
 */
import React from 'react';
import { Recorded } from './child';

export const CanSee = ({ part, line }) => (
  <div className="nfg-both">
    {part.rows.map(([name, ...answers], n) => (
      <section key={name}>
        <svg viewBox="-77 -45 154 90" aria-hidden="true"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><Recorded who={n > 0} /></svg>
        <h3>{name}</h3>
        <dl>{answers.map((text, k) => <div key={part.heads[k + 1]}><dt>{part.heads[k + 1]}</dt><dd>{line(text)}</dd></div>)}</dl>
      </section>
    ))}
  </div>
);
