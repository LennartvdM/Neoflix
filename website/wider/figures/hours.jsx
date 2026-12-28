/** hours.jsx — what one session takes, half an hour a square. */
import React from 'react';
import { bare } from '../content/places.js';

export function Hours({ part }) {
  return (
    <div className="nfg-card nfg-of nfg-eleven">
      <p><b>{part.figure}</b> {bare(part.what)}</p>
      <div>
        <span><span aria-hidden="true">{Array.from({ length: 17 }, (_, n) => <i key={n} className="doctor" style={{ '--n': n }} />)}</span><small>17 people, half an hour each</small></span>
        <span><span aria-hidden="true">{Array.from({ length: 6 }, (_, n) => <i key={n} className={n < 4 ? 'nurse' : 'maybe'} style={{ '--n': 17 + n }} />)}</span><small>the chair, two to three hours</small></span>
        <p className="nfg-key"><span><i /> half an hour of somebody’s time</span></p>
      </div>
    </div>
  );
}
