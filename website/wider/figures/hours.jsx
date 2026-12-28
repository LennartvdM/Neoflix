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

/**
 * Half an hour, to scale. Two things are fixed: about fifteen minutes of recording, and the last five for the chair. Where the rest falls is an example,
 * and it says so.
 */
const FILM = [[3, 5], [11, 5], [19, 5]];
export function HalfHour({ line }) {
  const at = (m) => 20 + m * 30;
  return (
    <div className="nfg-card">
      <h2>Half an hour</h2>
      <svg viewBox="0 0 940 112" role="img" aria-label="Half an hour, for instance: about fifteen minutes of recording in three fragments, with talk in between, and the last five minutes to sum up.">
        <rect x={at(0)} y="34" width="900" height="40" rx="10" fill="#e4eafd" />
        {FILM.map(([m, long], n) => <g key={m} className="film" style={{ '--n': n }}><rect x={at(m) + 1} y="34" width={long * 30 - 2} height="40" rx="6" fill="#5f76e6" /><path d={`M${at(m) + long * 15 - 6} 45 l14 9 l-14 9 z`} fill="#fff" /></g>)}
        <path d={`M${at(25) + 1} 34 H${at(30) - 10} q10 0 10 10 v20 q0 10 -10 10 H${at(25) + 1} Z`} fill="#8fd3d8" />
        {[0, 5, 10, 15, 20, 25, 30].map((m) => <text key={m} x={at(m)} y="98" textAnchor={m === 0 ? 'start' : m === 30 ? 'end' : 'middle'} className="s">{m === 30 ? '30 minutes' : m}</text>)}
        <text x={at(3) + 2} y="22">about 15 minutes of recording, in fragments</text><text x={at(30)} y="22" textAnchor="end">summing up</text>
      </svg>
      <p className="trv-pg__small">{line('The rest is for talking. After [the list for the chair](/sheets/chair); where the fragments fall is only an example.')}</p>
    </div>
  );
}
