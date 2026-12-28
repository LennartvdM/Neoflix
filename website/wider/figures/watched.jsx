/**
 * watched.jsx — how it was for parents in Leiden to watch the recording of their child's birth. Quiet on purpose: two parents and somebody of the team, who stay where they are
 * from the first stop to the last, a screen, and a still they can take with them. Four of the children had died; at that stop nothing is pointed at and nothing changes,
 * and nowhere on this walk does anybody walk, hop or wave (figures.css).
 */
import React from 'react';
import { real } from '../../travelling/film/palette.js';
import { Child } from './child';
import Walk from './Walk';
import { FRONT, Folk, Room, Screen, Set } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
const them = (is = 'them') => [at('parent', is, 226, FRONT, { look: 280 }), at('partner', is, 292, FRONT, { look: 260 })];
const STOPS = [
  { title: 'Watching together', screen: true, people: [...them(), at('nurse', 'team', 388, FRONT, { look: 280 })] },
  { title: 'Watching together', screen: true, people: [...them(), at('nurse', 'team', 388, FRONT, { look: 280 })] },
  { title: 'What parents said', screen: true, people: [...them(), at('nurse', 'team', 388, FRONT, { look: 280 })] },
  { title: 'Something to keep', screen: true, still: true, people: [...them(), at('nurse', 'team', 388, FRONT, { look: 280 })] },
  { title: 'Before you offer it', people: [...them(), at('nurse', 'contact', 388, FRONT, { look: 260 })], still: true },
];
const THINGS = ['still', 'beginning', 'copy'];
const Still = ({ lit }) => <g data-is="still" className={`nfg-has${lit ? ' lit' : ''}`} transform="translate(259 214) rotate(-4)"><rect x="-32" y="-25" width="64" height="50" rx="4" className="paper" /><rect x="-26" y="-19" width="52" height="32" rx="2" className="box" style={{ fill: real('air') }} /><Child y={-3} k={0.6} film /></g>;

function Watched({ at: n, lit }) {
  const now = STOPS[n];
  return (
    <Room title={now.title}>
      <Set on={now.screen}><Screen y={104} hands near /></Set>
      {[0, 1, 2].map((k) => <Folk key={k} k={k} p={now.people[k]} at={0} lit={lit} things={THINGS} />)}
      <Set on={now.still}><Still lit={lit === 'still' || lit === 'copy'} /></Set>
    </Room>
  );
}
export const WatchedTogether = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Watched} />;
