/**
 * rounds.jsx — how a point is followed up (What changed because of it?): nine months in Leiden as three rounds of three, one kind of procedure a month, so that what one looks at again stands right under
 * what one saw. The gloves by the sink go down the last column, as the example; in which months they were seen the paper doesn't say, and that stands under it.
 */
import React, { useId } from 'react';
import { edge, real } from '../../travelling/film/palette.js';
import { Child, Recorded } from './child';

const At = ({ children }) => <g className="nfg-film"><rect x="-75" y="-43" width="150" height="86" fill={real('wall')} /><rect x="-75" y="-19" width="150" height="62" fill={real('air')} />{children}</g>;
const Hand = ({ x, y, r = 0, d }) => <g transform={`translate(${x} ${y}) rotate(${r})`} fill="none" strokeLinecap="round"><path d={d} stroke={edge('doctor')} strokeWidth="23" /><path d={d} stroke={real('doctor')} strokeWidth="20.6" /><ellipse rx="13" ry="10.6" fill={real('gloves')} stroke={edge('gloves')} strokeWidth="1.4" /></g>;
/** From close by, whoever does it at the head end. */
const Tube = () => (
  <At>
    <rect x="-75" y="20" width="150" height="24" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="1.2" />
    <Child x={16} y={5} k={1.36} film />
    <path d="M-6 -5 C-8 -20 -18 -29 -34 -32" fill="none" stroke={edge('gloves')} strokeWidth="3.8" strokeLinecap="round" /><path d="M-6 -5 C-8 -20 -18 -29 -34 -32" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    <Hand x={-38} y={-31} r={20} d="M-12 0 L-52 6" />
  </At>
);
/** A pair of gloves on their paper. */
const Gloves = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-19 7 L-14 -7 H16 L21 7 Z" fill="#fff" stroke="#8b9ac2" strokeWidth="1.2" strokeLinejoin="round" />
    {[-6, 8].map((at) => <path key={at} d={`M${at - 4} 4 V-2 M${at} 4 V-4 M${at + 3.4} 4 V-2`} stroke={edge('gloves')} strokeWidth="5" strokeLinecap="round" />)}
    {[-6, 8].map((at) => <path key={at} d={`M${at - 4} 4 V-2 M${at} 4 V-4 M${at + 3.4} 4 V-2`} stroke={real('gloves')} strokeWidth="3.2" strokeLinecap="round" />)}
  </g>
);
/** The sink on the left, the table with its sterile sheet on the right. */
const Line = ({ sink }) => (
  <At>
    <path d="M-75 8 H-4 V44 H-75 Z" fill={real('steel')} stroke={edge('steel')} strokeWidth="1.2" /><path d="M-66 8 H-34 Q-36 20 -50 20 Q-64 20 -66 8 Z" fill="#fff" stroke={edge('steel')} strokeWidth="1.2" />
    <path d="M-60 8 V-12 Q-60 -19 -53 -19 Q-47 -19 -47 -11" fill="none" stroke={edge('steel')} strokeWidth="4.6" strokeLinecap="round" />
    <path d="M12 14 H69 L73 44 H8 Z" fill={real('gloves')} opacity="0.55" /><path d="M12 14 H69 L73 44 H8 Z" fill="none" stroke={edge('gloves')} strokeWidth="1.2" />
    <path d="M20 12 q8 -9 15 -1 t13 -2" fill="none" stroke={edge('gloves')} strokeWidth="1.8" strokeLinecap="round" transform={sink ? 'translate(6 0)' : 'translate(-6 0)'} />
    {sink ? <Gloves x={-18} y={2} /> : <Gloves x={50} y={8} />}
  </At>
);
const KINDS = ['Stabilisation at birth', 'Intubation or MIST', 'Line insertion'];
const ROUNDS = [
  { name: 'The first three months', sink: true, says: 'The gloves lie by the sink' },
  { name: 'The three after that', sink: true, says: 'They still do', since: 'It’s in the protocol now' },
  { name: 'The last three', sink: false, says: 'They don’t any more', since: 'Said again, in the newsletter' },
];
export const Rounds = () => {
  const id = useId().replace(/:/g, '');
  return (
  <figure className="nfg-rounds-of">
    <svg width="0" height="0" className="nfg-rounds-of__clip" aria-hidden="true"><clipPath id={id}><rect x="-75" y="-43" width="150" height="86" rx="7" /></clipPath></svg>
    <ol>
      {ROUNDS.map(({ name, sink, says, since }, n) => (
        <li key={name}>
          <b>{name}</b>{since ? <em>{since}</em> : null}
          {KINDS.map((kind, k) => (
            <div key={kind} style={{ '--n': n * 3 + k }}>
              <svg viewBox="-76 -44 152 88" aria-hidden="true"><g clipPath={`url(#${id})`}>{[<Recorded key="a" />, <Tube key="b" />, <Line key="c" sink={sink} />][k]}</g><rect x="-75" y="-43" width="150" height="86" rx="7" className="frame" /></svg>
              <span>{kind}{k === 2 ? <strong>{says}</strong> : null}</span>
            </div>
          ))}
          {n === 0 ? <p className="kinds">Stabilisation at birth, intubation or MIST, line insertion</p> : null}<p className="says">{says}</p>
        </li>
      ))}
    </ol>
    <figcaption className="nfg-key">Leiden, nine months: a kind of procedure a month, and each came round after three. The gloves stand for one point. In which months they were seen, the paper doesn’t say.</figcaption>
  </figure>
  );
};
