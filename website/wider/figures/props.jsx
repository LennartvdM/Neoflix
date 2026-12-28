/**
 * props.jsx — what the pictures of a Walk share (Walk.jsx): the room of comes.jsx, 560 by 400, with people who stay the same people from stop to stop and
 * walk in from the side of the text, and the few things they have. Looks: figures.css, `.nfg-room`, `.nfg-who`, `.nfg-has`.
 */
import React from 'react';
import { CAP, Head, TONES, capTurn } from './people';

export const W = 560;
export const BACK = 232; // where feet stand, in the row behind and in the one before it
export const FRONT = 322;
const near = (x) => Math.max(-1, Math.min(1, x));

/**
 * Somebody: `p` { as, is, x, y, o?, look? } at this stop, or nothing: then they aren't there. `things`: names that aren't people, for which nobody steps back.
 * `with_`: names that go together with others ({ team: ['asks', 'no'] }: pointing at the team is pointing at each of them).
 */
export function Folk({ p, k, at, lit, things = [], groups = {} }) {
  const here = !!p?.as;
  const x = here ? p.x : -52;
  const me = here && lit && (lit === p.is || groups[lit]?.includes(p.is));
  const dim = here && lit && !me && !things.includes(lit);
  const looks = here && p.look != null ? near((p.look - x) / 160) : near((W / 2 - x) / 260);
  return (
    <g className={`nfg-who ${here ? p.as : 'gone'}${dim ? ' dim' : ''}${me ? ' lit' : ''}`} data-is={p?.is} style={{ transform: `translate(${x}px, ${p?.y ?? FRONT}px)`, '--k': k, '--from': k % 6 }}>
      <g style={{ opacity: p?.o ?? 1 }}><g className={`nfg-who__walks ${at % 2 ? 'a' : 'b'}`}><g className="nfg-who__hops">
        <path d="M-10 -34 C-15 -28 -18 -14 -18 -5 Q-18 0 -12 0 H12 Q18 0 18 -5 C18 -14 15 -28 10 -34 Z" className="body" />
        {/* (Who doesn't work on the ward has hair and no cap: people.jsx.) */}
        {TONES[p?.as]?.hair ? <Head y={-51} as={p.as} look={looks} /> : (
          <><circle cy="-51" r="23" className="face" /><g transform="translate(0 -51)"><path d={CAP} className="cap" style={{ transform: `rotate(${capTurn(looks)}deg)` }} /></g><path d="M-15 -64 A20 20 0 0 1 3 -70.5" className="shine" /></>
        )}
        <circle cx="-21" cy="-13" r="5.6" className="hand" /><circle cx="21" cy="-13" r="5.6" className="hand right" />
      </g></g></g>
    </g>
  );
}
/** Something that is there at some stops, or not. */
export const Set = ({ on, is, lit, children }) => <g data-is={is} className={`nfg-room__set nfg-has${on ? ' on' : ''}${is && lit === is ? ' lit' : ''}`}>{children}</g>;
const SAYS = {
  ask: <><path d="M-6 -5 q1 -7 7 -7 q7 0 7 6 q0 4 -7 7" /><circle cx="1" cy="8" r="1.7" className="dot" /></>,
  yes: <path d="M-8 -1 l6 6 l11 -12" className="yes" />,
  no: <path d="M-7 -8 l14 14 M7 -8 l-14 14" />,
  told: <path d="M-12 -6 h24 M-12 4 h15" />,
};
/** What somebody at (x, y) says: a question, a yes or a no. */
export const Says = ({ x, y, says, on = true }) => (
  <g className={`nfg-says-it${says && on ? ' on' : ''}`} transform={`translate(${x} ${y - 100})`}><path d="M-16 -18 h32 q8 0 8 8 v16 q0 8 -8 8 h-11 l-7 8 v-8 h-14 q-8 0 -8 -8 v-16 q0 -8 8 -8 z" className="paper" /><g className="ink">{SAYS[says]}</g></g>
);
/** The screen they look at; `off`: there is nothing on it. */
export const Screen = ({ x = 280, y = 96, off, children }) => (
  <g transform={`translate(${x} ${y})`}><rect x="-76" y="-44" width="152" height="88" rx="10" className="screen" />{off ? children : <><path d="M-60 26 C-46 4 -30 2 -16 8 M60 26 C46 4 30 2 16 8" className="arms" /><circle cx="-16" cy="7" r="6" className="hands" /><circle cx="16" cy="7" r="6" className="hands" /><rect x="-20" y="12" width="40" height="15" rx="7.5" className="baby" /></>}</g>
);
/** The camera on its stand, its foot at (x, y). `capped`: it has its cap on; `runs`: a small light. */
export const Camera = ({ x, y, capped, runs }) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 -84 L-20 0 M0 -84 L20 0 M0 -84 V-10" className="leg" /><rect x="-26" y="-120" width="52" height="36" rx="8" className="box" /><circle cx="-10" cy="-102" r="11" className="lens" /><g className={`cap-on${capped ? ' on' : ''}`}><rect x="-27" y="-116" width="28" height="28" rx="7" /></g>{runs ? <circle cx="17" cy="-111" r="3.4" className="light" /> : null}</g>
);
export const Bed = ({ x = 280, y = 300 }) => <g transform={`translate(${x} ${y})`}><path d="M-58 8 V40 M58 8 V40" className="leg" /><rect x="-76" y="-4" width="152" height="13" rx="6.5" className="box" /><ellipse cx="10" cy="-15" rx="34" ry="14" className="baby" /><circle cx="-32" cy="-16" r="13" className="baby" /></g>;
/** A recording. It goes where `x`, `y` are; `gone`: it isn't one any more. */
export const Recording = ({ x, y, k = 1, on, gone }) => <g className={`nfg-rec${on ? ' on' : ''}${gone ? ' gone' : ''}`} style={{ transform: `translate(${x}px, ${y}px) scale(${k}) rotate(${gone ? -14 : 0}deg)` }}><rect x="-30" y="-21" width="60" height="42" rx="8" /><path d="M-8 -11 L12 0 L-8 11 Z" /></g>;
export const Sheet = ({ x, y }) => <g transform={`translate(${x} ${y})`}><rect x="-34" y="-46" width="68" height="92" rx="6" className="paper" /><path d="M-22 -28 h44 M-22 -14 h44 M-22 0 h30" className="lines" /><path d="M-20 28 q8 -16 12 -2 q4 9 10 -3 q4 -7 12 2" className="ink" /></g>;
export const Room = ({ title, children }) => <svg viewBox={`0 0 ${W} 400`} className="nfg-room" aria-hidden="true"><rect width={W} height="400" rx="16" className="card" /><rect y="244" width={W} height="96" className="floor" /><text x="20" y="34" className="title">{title}</text>{children}</svg>;
