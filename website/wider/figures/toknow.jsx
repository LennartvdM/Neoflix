/**
 * toknow.jsx — what a family will want to know (Is the family all right with it?): two parents at their child's bed, and a nurse who came to tell them. They ask, and
 * what they ask about appears on the wall. They stay at that bed all the way; it is the nurse who has to know. The words are `tells` in wider/content/more.js.
 */
import React from 'react';
import { Head } from './people';
import Walk from './Walk';
import { Bed, FRONT, Folk, Recording, Room, Says, Screen, Set } from './props';

const TITLES = ['“What is it for?”', '“Who gets to see it?”', '“How long do you keep it?”', '“Can we see it?”', '“Who can we call?”'];
const PEOPLE = [{ as: 'parent', is: 'parents', x: 60, look: 330 }, { as: 'partner', is: 'parents', x: 126, look: 330 }, { as: 'nurse', is: 'you', x: 400, look: 100 }].map((p) => ({ ...p, y: FRONT }));
const THINGS = ['team', 'not', 'who', 'it', 'where', 'long', 'delete', 'see', 'with', 'card'];
const COLLEAGUES = [['nurse', 204], ['doctor', 242], ['doctor', 318], ['nurse', 356]];

function ToKnow({ at: n, lit }) {
  const gone = n === 2 && lit === 'delete';
  const is = (name) => ({ 'data-is': name, className: `nfg-has${lit === name ? ' lit' : ''}` });
  return (
    <Room title={TITLES[n]}>
      <Set on={n === 0 || n === 3}><Screen x={280} y={118} /></Set>
      {/* 1: what it is about, and what it isn't for */}
      <Set on={n === 0}><g {...is('not')} transform="translate(462 118)"><rect x="-34" y="-42" width="68" height="84" rx="6" className="paper" />{[-22, 0, 22].map((y, k) => <g key={y}><path d={`M-4 ${y} h26`} className="lines" /><circle cx="-18" cy={y} r="5" className="lens" opacity={0.35 + k * 0.1} /></g>)}<path d="M-44 50 L44 -50" className={`crossed${lit === 'not' ? ' on' : ''}`} /></g></Set>
      {/* 2: the people at a session, IT, and the place it is in */}
      <Set on={n === 1}>
        <g {...is('who')}>{COLLEAGUES.map(([as, x], k) => <g key={x} opacity={lit && lit !== 'who' ? 0.4 : 1}><Head x={x} y={k % 3 ? 98 : 112} k={0.8} as={as} look={x < 280 ? 0.6 : -0.6} /></g>)}</g>
        <g {...is('it')} transform="translate(446 112)" opacity={lit && lit !== 'it' ? 0.4 : 1}><Head y={-10} k={0.8} as="other" look={-0.6} /><rect x="-27" y="14" width="54" height="32" rx="4" className="screen" /><path d="M-36 49 h72" className="leg" /></g>
        <g {...is('where')} transform="translate(280 176)"><rect x="-22" y="-14" width="44" height="34" rx="6" className="locked" /><path d="M-12 -14 v-9 a12 12 0 0 1 24 0 v9" className="lock" /></g>
      </Set>
      {/* 3: a calendar, and the recording that is on it until a day */}
      <Set on={n === 2}><g {...is('long')} transform="translate(216 126)"><rect x="-66" y="-56" width="132" height="122" rx="9" className="paper" /><path d="M-66 -28 h132 M-34 -68 v22 M34 -68 v22" className="axis" />{Array.from({ length: 12 }, (_, d) => <rect key={d} x={-51 + (d % 4) * 28} y={-16 + Math.floor(d / 4) * 26} width="18" height="17" rx="4" className={`day${d === 11 ? ' it' : ''}`} />)}</g></Set>
      <Recording x={gone ? 452 : 380} y={gone ? 146 : 122} k={1.25} on={n === 2} gone={gone} />
      {/* 5: a card with a name and a number */}
      <Set on={n === 4} is="card" lit={lit}><rect x="196" y="74" width="168" height="98" rx="9" className="paper" /><Head x={232} y={112} k={0.7} as="guide" /><path d="M264 104 h78 M264 122 h52" className="lines" /><path d="M216 150 h126" className="lines number" /></Set>
      <Set on><Bed x={270} y={300} /></Set>
      {PEOPLE.map((p, k) => <Folk key={k} k={k} p={n === 3 && lit === 'with' ? { ...p, look: 300, x: k === 2 ? 196 : p.x, y: k === 2 ? FRONT + 6 : FRONT } : p} at={0} lit={lit} things={THINGS} />)}
      <Says x={n % 2 ? 126 : 60} y={FRONT} says={lit && lit !== 'see' ? null : 'ask'} />
      <Says x={400} y={FRONT} says={lit && lit !== 'with' && lit !== 'see' ? 'told' : null} />
    </Room>
  );
}
export const WantsToKnow = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={ToKnow} />;
