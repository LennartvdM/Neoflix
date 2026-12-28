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
const at = (m) => `${(m / 30) * 100}%`;
export function HalfHour({ line }) {
  return (
    <div className="nfg-card">
      <h2>Half an hour</h2>
      <div role="img" aria-label="Half an hour, for instance: about fifteen minutes of recording in three fragments, with talk in between, and the last five minutes to sum up.">
        <p className="over"><span>about 15 minutes of recording, in fragments</span><span>summing up</span></p>
        <div className="bar">
          {FILM.map(([m, long], n) => <i key={m} className="film" style={{ '--n': n, left: at(m), width: at(long) }}><svg viewBox="0 0 14 18"><path d="M1 1 L13 9 L1 17 Z" fill="#fff" /></svg></i>)}
          <i className="sum" style={{ left: at(25), width: at(5) }} />
        </div>
        <p className="under">{[0, 5, 10, 15, 20, 25, 30].map((m) => <span key={m} style={{ left: at(m) }}>{m === 30 ? '30 min' : m}</span>)}</p>
      </div>
      <p className="trv-pg__small">{line('The rest is for talking. After [the list for the chair](/sheets/chair); where the fragments fall is only an example.')}</p>
    </div>
  );
}

/** 58 sessions and 113 recordings: a square each, and a small screen each. */
export function Sessions({ part }) {
  const sessions = +part.figure.match(/\d+/)[0];
  const recordings = +part.what.match(/(\d+) recordings/)[1];
  return (
    <div className="nfg-card nfg-of nfg-eleven">
      <p><b>{part.figure}</b> {bare(part.what)}</p>
      <div>
        <span><span aria-hidden="true">{Array.from({ length: sessions }, (_, n) => <i key={n} className="doctor" style={{ '--n': n }} />)}</span><small>sessions</small></span>
        <span><span aria-hidden="true">{Array.from({ length: recordings }, (_, n) => <i key={n} className="recording" style={{ '--n': n }} />)}</span><small>recordings</small></span>
      </div>
    </div>
  );
}
