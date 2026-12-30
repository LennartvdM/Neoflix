/**
 * watched.jsx — how it was for parents in Leiden to watch the recording of their child's birth. Quiet on purpose, and close by: two shots, as in a film. First from behind them: the
 * two next to each other in front of the recording, and somebody of the team beside them. Then from where the screen is: the two with a still in their hands.
 * Four of the children had died; at that stop nothing is pointed at and nothing changes, and nowhere on this walk does anybody walk, hop or wave (figures.css).
 */
import React from 'react';
import { real } from './filmed.js';
import { Child, Recorded } from './child';
import Walk from './Walk';
import { Close, Room, Says, Set } from './props';

const TITLES = ['Watching together', 'Watching together', 'What parents said', 'Something to keep', 'Before you offer it'];
/** Who stands where, and how large: with their backs to us, and seen from the front (left and right have changed places then). */
const BACK = { k: 1.75, y: 397, them: [['parent', 176, 0.1], ['partner', 266, -0.1]], team: 412 };
const FRONT = { k: 2.2, y: 402, them: [['partner', 262, 0.2, [[-27, -22], [21, -30]]], ['parent', 400, -0.2, [[-21, -30], [27, -22]]]], team: 104 };

const Three = ({ shot, team, lit, turned }) => (
  <>
    <Close is={team} names={['them']} lit={lit} them={[['nurse', shot.team, turned ? -0.5 : 0.7]]} y={shot.y} k={shot.k} turned={turned} />
    <Close is="them" names={[team]} lit={lit} them={shot.them} y={shot.y} k={shot.k} turned={turned} />
  </>
);
const Still = ({ lit }) => <g data-is="still" className={`nfg-has${lit ? ' lit' : ''}`} transform="translate(331 334) rotate(-3) scale(1.5)"><rect x="-32" y="-25" width="64" height="50" rx="4" className="paper" /><rect x="-26" y="-19" width="52" height="32" rx="2" className="box" style={{ fill: real('air') }} /><Child y={-3} k={0.6} film /></g>;

function Watched({ at: n, lit }) {
  const front = n > 2;
  return (
    <Room title={TITLES[n]}>
      <Set on={!front}>
        {/* (It keeps its colours as long as they watch. For a while they went when the text came to the parents: right after four of the children had died, the child in the picture turned white.) */}
        <g transform="translate(280 152) scale(2.2)" className="watched"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><Recorded who={false} /></g>
        <Three shot={BACK} team="team" lit={lit} turned />
      </Set>
      <Set on={front}>
        <g className="window"><rect x="262" y="58" width="138" height="118" rx="8" /><path d="M331 58 V176" /></g>
        <Three shot={FRONT} team="contact" lit={lit} />
        <Still lit={lit === 'still' || lit === 'copy'} />
        <Says x={150} y={326} says={n === 4 && lit === 'contact' ? 'told' : null} />
      </Set>
    </Room>
  );
}
export const WatchedTogether = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Watched} />;
