/**
 * family.jsx — is the family all right with it? How far a recording gets from the bed it was made at: rings round the bedside, for the ward, the hospital and outside. The
 * parents stay in the middle all the way. The recording goes out, and the further it goes, the more often somebody comes back to them with a question.
 */
import React from 'react';
import { Head, Person } from './people';
import Soft from './Soft';
import Walk from './Walk';
import { Folk, Recording, Room, Says, Screen, Set } from './props';

const FEET = 322;
const [CX, CY] = [104, 296];
/** The rings: how far each reaches, what it is called, and where that is written. */
const RINGS = [[340, 'the hospital', 370], [214, 'the ward', 224], [100, 'the bedside', 80]];
const at = (as, is, x, y, look, o) => ({ as, is, x, y, look, o });
const parents = [at('parent', 'parents', 58, FEET, 380), at('partner', 'parents', 124, FEET, 380)];
const STOPS = [
  { title: 'Leiden, hands only', people: parents },
  { title: 'Leiden, for improving care', people: [...parents, at('nurse', 'asker', 200, FEET, 60), at('doctor', 'team', 250, 268, 240), at('nurse', 'team', 306, 288, 240)] },
  { title: 'When there’s no time to ask', people: parents },
  { title: 'When it goes further', people: [...parents, at('nurse', 'asker', 200, FEET, 60)] },
  { title: 'Your ward', people: [...parents, at('nurse', 'tell', 200, FEET, 60), null, null, at('parent', 'officer', 384, FEET, 200)] },
];
const THINGS = ['record', 'seen', 'admission', 'form', 'waiver', 'longer', 'stage', 'ethics'];
/** Where it goes when it goes further, and what stands there. */
const FAR = { longer: [312, 140], stage: [478, 140], ethics: [384, 278] };
const NAMES = { longer: 'kept longer', stage: 'a conference', ethics: 'research' };
/** The words that stand over the rings, and at which stop: behind them the lines go out of focus (Soft.jsx). */
const WORDS = [
  ...RINGS.map(([, name, x]) => [name, x, 388]), ['outside', 494, 388],
  ['Philadelphia', 196, 198, 2], ['Vienna', 306, 256, 2], ['Melbourne', 410, 188, 2],
  ...Object.entries(FAR).map(([is, [x, y]]) => [NAMES[is], x, y + 54, 3]),
];

function Family({ at: n, lit }) {
  const now = STOPS[n];
  const goes = n === 3 ? FAR[lit] : null;
  const asked = (n === 1 && lit === 'seen') || (n === 3 && ['longer', 'stage'].includes(lit));
  const back = n === 0 && lit === 'parents'; // (they can see it)
  const people = now.people.map((p) => (p?.is === 'asker' && !asked ? null : p)); // (whoever comes to ask is there when there is something to ask)
  const [rx, ry] = goes ? [goes[0], goes[1] - 62] : n === 0 && !back ? [372, 196] : [190, 246];
  const is = (name) => ({ 'data-is': name, className: `nfg-has far-off${lit === name ? ' lit' : ''}` });
  return (
    <Room>
      <g className="nfg-rings">
        <Soft words={[{ text: now.title, x: 20, y: 34, size: 23, start: true, title: true }, ...WORDS.map(([text, x, y, stop]) => ({ text, x, y, on: stop == null || stop === n }))]}>
          {RINGS.map(([r, name]) => <circle key={name} cx={CX} cy={CY} r={r} />)}
        </Soft>
        {[...RINGS, [0, 'outside', 494]].map(([, name, x]) => <text key={name} x={x} y="388" textAnchor="middle">{name}</text>)}
      </g>
      <text x="20" y="34" className="title said">{now.title}</text>
      <Set on={n === 0} is="record" lit={lit}><g transform="translate(372 190) scale(0.68) translate(-411 -153)"><path d="M330 84 h56 l14 16 h92 q10 0 10 10 v112 q0 10 -10 10 h-162 q-10 0 -10 -10 v-128 q0 -10 10 -10 z" className="box" /><rect x="336" y="118" width="150" height="100" rx="6" className="paper" /></g></Set>
      <Set on={n === 1}><g transform="translate(228 146) scale(0.86)"><Screen x={0} y={0} />{/* Somebody of the family, at the edge of the picture. */}<g className="edge on"><Head x={-56} y={-16} k={0.5} as="parent" look={0.6} /></g></g></Set>
      {/* What was arranged before it came to that, on the way in. */}
      <Set on={n === 2}>
        <g {...is('admission')} transform="translate(196 134)"><path d="M-25 42 V-38 H25 V42" className="paper" /><rect x="-17" y="-30" width="34" height="72" rx="2" className="box" /><circle cx="10" cy="8" r="2.6" className="lens" /><text y="64" textAnchor="middle" className="many small">Philadelphia</text></g>
        <g {...is('form')} transform="translate(306 196)"><rect x="-29" y="-39" width="58" height="78" rx="6" className="paper" />{[-22, -1, 20].map((y) => <g key={y}><rect x="-21" y={y - 6} width="12" height="12" rx="3" className="tick" /><path d={`M-3 ${y} h20`} className="lines" /></g>)}<text y="60" textAnchor="middle" className="many small">Vienna</text></g>
        <g {...is('waiver')}><g transform="translate(410 128)">{/* (Nobody signs this one: it says that they needn't be asked.) */}<rect x="-29" y="-39" width="58" height="78" rx="6" className="paper" /><path d="M-18 -23 H18 M-18 -8 H18" className="lines" /><circle cx="8" cy="18" r="12" className="tick" /><path d="M2 18 l4 5 l8 -10" className="ink" /><text y="60" textAnchor="middle" className="many small">Melbourne</text></g></g>
      </Set>
      <Set on={n === 3}>
        {Object.entries(FAR).map(([name, [x, y]]) => (
          <g key={name} {...is(name)} transform={`translate(${x} ${y})`}>
            <text y="54" textAnchor="middle" className="many small">{NAMES[name]}</text>
            {name === 'longer' ? <g><rect x="-32" y="-34" width="64" height="66" rx="7" className="paper" /><path d="M-32 -14 h64 M-16 -42 v14 M16 -42 v14" className="axis" />{[0, 1, 2, 3, 4, 5].map((d) => <rect key={d} x={-24 + (d % 3) * 18} y={-6 + Math.floor(d / 3) * 17} width="11" height="10" rx="2.5" className={`day${d === 5 ? ' it' : ''}`} />)}</g>
              : name === 'stage' ? <g><rect x="-36" y="-38" width="72" height="44" rx="6" className="screen" /><path d="M-22 36 l4 -22 h36 l4 22 z" className="box" /></g>
                : <g>{[-27, 27, 0].map((dx, k) => <Person key={dx} x={dx} y={k === 2 ? 36 : 28} k={0.62} as={['guide', 'partner', 'other'][k]} look={dx ? -dx / 40 : 0} />)}</g>}
          </g>
        ))}
      </Set>
      <Set on={n === 4} is="words" lit={lit === 'tell' ? 'words' : null}><g transform="translate(232 196)"><path d="M-34 -30 H34 Q44 -30 44 -20 V10 Q44 20 34 20 H-10 L-24 36 V20 H-34 Q-44 20 -44 10 V-20 Q-44 -30 -34 -30 Z" className="paper" /><path d="M-27 -15 H27 M-27 -3 H27 M-27 9 H6" className="lines" /></g></Set>
      <Recording x={rx} y={ry} k={n === 0 && !back ? 1 : 0.66} on={n === 0 || n === 3} />
      {[3, 4, 0, 1, 2, 5].map((k) => <Folk key={k} k={k} p={people[k]} at={n} lit={asked || back ? null : lit} things={THINGS} />)}
      <Says x={200} y={FEET} says={asked ? 'ask' : n === 4 && lit === 'tell' ? 'told' : null} />
      <Says x={58} y={FEET} says={n === 2 && (lit === 'form' || lit === 'admission') ? 'no' : null} />
      <Says x={384} y={FEET} says={n === 4 && lit === 'officer' ? 'told' : null} />
    </Room>
  );
}
export const Asked = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Family} />;
