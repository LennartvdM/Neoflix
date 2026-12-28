/**
 * family.jsx — is the family all right with it? Two parents who stay where they are, and a recording that goes further and further from them: into the child's record, to
 * the ward's own session, and out of the hospital. The further it goes, the more often somebody comes back to them with a question.
 */
import React from 'react';
import { Head } from './people';
import Walk from './Walk';
import { FRONT, Folk, Recording, Room, Says, Screen, Set, Sheet } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
const parents = (look) => [at('parent', 'parents', 74, FRONT, { look }), at('partner', 'parents', 140, FRONT, { look })];
const STOPS = [
  { title: 'Leiden, hands only', record: true, people: parents(380) },
  { title: 'Leiden, for improving care', screen: true, people: [...parents(380), at('nurse', 'asker', 264, FRONT, { look: 100 })] },
  { title: 'When there’s no time to ask', papers: true, people: parents(380) },
  { title: 'When it goes further', far: true, people: [...parents(380), at('nurse', 'asker', 232, FRONT, { look: 100 })] },
  { title: 'Your ward', sheet: true, people: [...parents(260), at('nurse', 'tell', 262, FRONT, { look: 100 }), at('parent', 'officer', 476, FRONT, { look: 300 })] },
];
const THINGS = ['record', 'seen', 'admission', 'form', 'waiver', 'longer', 'stage', 'ethics', 'words'];
/** Where it goes when it goes further: what stands there, and what the text calls it. */
const FAR = [['longer', 300, 'kept longer'], ['stage', 396, 'a conference'], ['ethics', 494, 'research']];

function Family({ at: n, lit }) {
  const now = STOPS[n];
  const goes = n === 3 ? FAR.find(([is]) => is === lit) : null;
  const asked = (n === 1 && lit === 'seen') || (n === 3 && ['longer', 'stage'].includes(lit));
  const people = now.people.map((p) => (p.is === 'asker' && !(asked || (n === 1 && lit === 'asker')) ? { ...p, o: 0 } : p)); // (whoever comes to ask is there when there is something to ask)
  return (
    <Room title={now.title}>
      <Set on={now.record} is="record" lit={lit}><path d="M330 84 h56 l14 16 h92 q10 0 10 10 v112 q0 10 -10 10 h-162 q-10 0 -10 -10 v-128 q0 -10 10 -10 z" className="box" /><rect x="336" y="118" width="150" height="100" rx="6" className="paper" /></Set>
      <Set on={now.screen}><Screen x={410} y={128} />{/* Somebody of the family, at the edge of the picture. */}<g className={`edge${lit === 'seen' ? ' on' : ''}`}><Head x={352} y={112} k={0.5} as="parent" look={0.6} /></g></Set>
      <Set on={now.papers}>
        {[['admission', 266, 'Philadelphia'], ['form', 382, 'Vienna'], ['waiver', 494, 'Melbourne']].map(([is, x, name]) => (
          <g key={is} data-is={is} className={`nfg-has far-off${lit === is ? ' lit' : ''}`}>
            <text x={x} y="226" textAnchor="middle" className="many">{name}</text>
            {is === 'admission' ? <g transform={`translate(${x} 150)`}><path d="M-30 50 V-46 H30 V50" className="paper" /><rect x="-20" y="-36" width="40" height="86" rx="2" className="box" /><circle cx="12" cy="10" r="3" className="lens" /></g>
              : is === 'form' ? <g transform={`translate(${x} 150)`}><rect x="-34" y="-46" width="68" height="92" rx="6" className="paper" />{[-26, -2, 22].map((y) => <g key={y}><rect x="-24" y={y - 7} width="13" height="13" rx="3" className="tick" /><path d={`M-3 ${y} h26`} className="lines" /></g>)}</g>
                : <Sheet x={x} y={150} />}
          </g>
        ))}
      </Set>
      <Set on={now.far}>
        <path d="M196 268 H536" className="road" />
        {FAR.map(([is, x, name]) => (
          <g key={is} data-is={is} className={`nfg-has far-off${lit === is ? ' lit' : ''}`} transform={`translate(${x} 0)`}>
            <text y="222" textAnchor="middle" className="many small">{name}</text>
            {is === 'longer' ? <g transform="translate(0 150)"><rect x="-32" y="-34" width="64" height="66" rx="7" className="paper" /><path d="M-32 -14 h64 M-16 -42 v14 M16 -42 v14" className="axis" />{[0, 1, 2, 3, 4, 5].map((d) => <rect key={d} x={-24 + (d % 3) * 18} y={-6 + Math.floor(d / 3) * 17} width="11" height="10" rx="2.5" className={`day${d === 5 ? ' it' : ''}`} />)}</g>
              : is === 'stage' ? <g transform="translate(0 150)"><rect x="-36" y="-42" width="72" height="46" rx="6" className="screen" /><path d="M-24 40 l5 -26 h38 l5 26 z" className="box" /></g>
                : <g transform="translate(0 158)">{[-27, 27, 0].map((x_, k) => <Head key={x_} x={x_} y={k === 2 ? 8 : -12} k={0.72} as={k === 1 ? 'partner' : 'parent'} look={x_ ? -x_ / 40 : 0} />)}</g>}
          </g>
        ))}
      </Set>
      <Set on={now.sheet} is="words" lit={lit}><Sheet x={382} y={142} /></Set>
      <Recording x={goes ? goes[1] : n === 3 ? 196 : n === 0 ? 411 : 410} y={n === 3 ? 268 : 168} k={n === 0 ? 1.25 : 0.62} on={n === 0 || n === 3} />
      {[0, 1, 2, 3].map((k) => <Folk key={k} k={k} p={people[k]} at={n} lit={asked ? null : lit} things={THINGS} />)}
      <Says x={people[2]?.x ?? 0} y={FRONT} says={asked ? 'ask' : n === 4 && lit === 'tell' ? 'told' : null} />
      <Says x={74} y={FRONT} says={n === 2 && (lit === 'form' || lit === 'admission') ? 'no' : null} />
    </Room>
  );
}
export const Asked = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Family} />;
