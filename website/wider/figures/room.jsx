/** room.jsx — the figures of “Who is in the room?”: heads for people on average, squares for sessions, so that the one isn't taken for the other. */
import React from 'react';
import { bare } from '../content/places.js';
import { Dot } from './people';

const row = (part, name) => part.rows.find(([first]) => first === name) || [];
const Heads = ({ groups }) => {
  let n = 0;
  return (
    <span className="nfg-heads">
      {groups.map(([as, many, what]) => (
        <span key={what} className="nfg-heads__of">
          <span className="nfg-heads__row" aria-hidden="true">{Array.from({ length: many }, (_, k) => { n += 1; return <Dot key={k} as={as} look={((k * 7) % 5) / 3 - 0.7} style={{ '--n': n }} />; })}</span>
          <small><b>{many}</b> {what}</small>
        </span>
      ))}
    </span>
  );
};
const Squares = ({ groups }) => (
  <span className="nfg-heads">
    {groups.map(([as, many, what]) => (
      <span key={what} className="nfg-heads__of">
        <span className="nfg-squares" aria-hidden="true">{Array.from({ length: many }, (_, k) => <i key={k} className={as} style={{ '--n': k }} />)}</span>
        <small><b>{many}</b> {what}</small>
      </span>
    ))}
  </span>
);

/** Who comes: one row each. Leiden's two moments first and right under each other: that is what there is to see. */
export function WhoComes({ part }) {
  const often = (name) => bare(row(part, name)[2] || '');
  const rows = [
    ['Leiden, in 2018', <Heads groups={[['doctor', 14, 'medical staff'], ['nurse', 1, 'nurse']]} />],
    ['Leiden, in 2022', <Heads groups={[['doctor', 7, 'medical staff'], ['nurse', 8, 'nurses'], ['other', 1, 'student or researcher']]} />],
    ['Leiden and Vienna together', <Heads groups={[['other', 11, 'from Leiden'], ['guide', 5, 'from Vienna']]} />],
    ['Melbourne', <Squares groups={[['doctor', 37, 'for junior doctors'], ['nurse', 9, 'for nurses'], ['mixed', 8, 'mixed'], ['one', 10, 'one to one']]} />],
  ];
  const others = [['Philadelphia, University hospital', 'The whole unit, led by the fellows'], ['Vienna', 'Staff from more than one discipline']];
  return (
    <div className="nfg-card">
      <p className="nfg-key"><span><Dot as="nobody" /> somebody who was there, on average</span><span><i className="nfg-square" /> a session</span></p>
      <dl className="nfg-rows">
        {rows.map(([name, picture]) => <div key={name}><dt>{name}<small>{often(name)}</small></dt><dd>{picture}</dd></div>)}
      </dl>
      <dl className="nfg-others">{others.map(([name, who]) => <div key={name}><dt>{name}</dt><dd>{who}. {often(name)}.</dd></div>)}</dl>
    </div>
  );
}

const of = (cell) => cell.match(/(\d+) of (\d+)/).slice(1).map(Number);

/** What people said: each bar is everybody who came, so that the forms nobody filled in are there too. */
export function Afterwards({ part }) {
  const came = +part.note.match(/(\d+) attendances/)[1];
  const forms = of(part.rows[0][1])[1];
  return (
    <div className="nfg-card nfg-bars">
      <p className="nfg-key"><span><i className="agreed" /> agreed, or agreed strongly</span><span><i className="not" /> the other forms</span><span><i className="none" /> no form filled in</span></p>
      <dl>
        {part.rows.map(([what, cell]) => {
          const [yes] = of(cell);
          return (
            <div key={what}>
              <dt>{what}</dt>
              <dd><span className="nfg-bar" aria-hidden="true"><i className="agreed" style={{ '--w': yes / came }} /><i className="not" style={{ '--w': (forms - yes) / came }} /><i className="none" style={{ '--w': (came - forms) / came }} /></span><b>{cell}</b></dd>
            </div>
          );
        })}
      </dl>
      <p className="nfg-ends"><span style={{ right: `${(1 - forms / came) * 100}%`, left: "auto" }}>{forms} forms</span><span>{came} attendances in all</span></p>
    </div>
  );
}

/** So many of so many: a head each. In a colour of its own: blue would say that they are all medical staff, and that isn't known. */
export function OfThem({ part }) {
  const [some, all] = of(part.figure);
  return (
    <div className="nfg-card nfg-of">
      <p><b>{part.figure}</b> {bare(part.what)}</p>
      <div aria-hidden="true">{Array.from({ length: all }, (_, n) => <Dot key={n} as={n < some ? 'guide' : 'nobody'} look={((n * 7) % 5) / 3 - 0.7} style={{ '--n': n }} />)}</div>
    </div>
  );
}
