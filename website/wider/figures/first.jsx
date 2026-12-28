/**
 * first.jsx — the first look (Who sees it first?): the recording itself, large, and three with their backs to us who watch it. It is the same recording all the way: it is
 * off as long as one tells what one remembers, it gets small when the text is about the room round it, and it falls apart into pieces, of which the first and the last go.
 * Which pieces, and how many, is only a picture: the text says about fifteen minutes.
 */
import React from 'react';
import { Head, Person } from './people';
import Walk from './Walk';
import { Room, Says, Set } from './props';

const TITLES = ['Before anybody else', 'Before you press play', 'What isn’t in the picture', 'For the session', 'Before you get up', 'Your ward'];
const WATCH = [['guide', 'chair', 184], ['doctor', 'them', 280], ['nurse', 'them', 376]];
const FLOOR = 394;
/** Where each of the five pieces is at each stop: x, y and how large. As long as they are one, they lie on top of each other. */
const one = (x, y, k) => Array.from({ length: 5 }, () => [x, y, k]);
const PLACES = [one(280, 168, 2.62), one(280, 168, 2.62), one(280, 172, 1.05), [72, 176, 280, 384, 488].map((x) => [x, 168, 0.62]), [140, 140, 280, 420, 420].map((x) => [x, 158, 0.84]), one(214, 162, 1.7)];

/** What is on it: a baby and two pairs of hands. `left`, `right`: whose hands one remembers. */
const Inside = ({ left = true, right = true, turn = 0 }) => (
  <g transform={`rotate(${turn})`}>
    {left ? <><path d="M-60 26 C-46 4 -30 2 -16 8" className="arms" /><circle cx="-16" cy="7" r="6" className="hands" /></> : null}
    {right ? <><path d="M60 26 C46 4 30 2 16 8" className="arms" /><circle cx="16" cy="7" r="6" className="hands" /></> : null}
    <rect x="-20" y="12" width="40" height="15" rx="7.5" className="baby" />
  </g>
);
function Piece({ k, at: n, lit, off, no }) {
  const [x, y, size] = PLACES[n][k];
  const middle = k === 2;
  const end = k === 0 || k === 4;
  const cut = n === 3 && end && lit === 'cut';
  const shown = middle || (n === 3) || (n === 4 && !end);
  return (
    <g data-is={n === 3 ? (end ? 'cut' : 'fifteen') : undefined} className={`nfg-piece${n === 3 && lit === 'fifteen' && !end ? ' lit' : ''}`} style={{ transform: `translate(${x}px, ${y + (cut ? 74 : 0)}px) rotate(${cut ? (k ? 16 : -16) : 0}deg) scale(${size})`, opacity: shown ? (cut ? 0.25 : 1) : 0 }}>
      <rect x="-76" y="-44" width="152" height="88" rx="8" className={`frame${no ? ' no' : ''}`} />
      <g className={`on-it${off || no ? ' off' : ''}`}><Inside /></g>
    </g>
  );
}

function First({ at: n, lit }) {
  const watch = n === 5 ? WATCH.slice(0, 2) : WATCH;
  const recall = n === 1 && lit === 'them';
  const no = n === 4 && lit === 'them';
  const says = (k) => {
    if (n === 1) return k === 0 && !recall ? 'ask' : null;
    if (n === 2) return k > 0 && lit === 'them' ? 'told' : null;
    if (n === 4) return no ? [null, 'yes', 'no'][k] : k === 0 ? 'ask' : null;
    return n === 5 && k === 0 && lit === 'ask' ? 'ask' : null;
  };
  return (
    <Room title={TITLES[n]}>
      {/* The room round it: how busy it was, what time, and who has just left. */}
      <Set on={n === 2} is="around" lit={lit}>
        <g transform="translate(96 112)"><circle r="31" className="paper" /><path d="M0 0 V-20 M0 0 L13 9" className="ink" /></g>
        <g transform="translate(116 236)"><rect x="-52" y="-4" width="104" height="10" rx="5" className="box" /><path d="M-40 8 V34 M40 8 V34" className="leg" /><ellipse cx="8" cy="-13" rx="25" ry="10" className="baby" /><circle cx="-23" cy="-14" r="10" className="baby" /></g>
        <Head x={64} y={196} k={0.72} as="nurse" look={0.7} /><Head x={172} y={196} k={0.72} as="doctor" look={-0.7} />
        <path d="M436 270 V92 h78 V270" className="axis door" /><Person x={494} y={270} as="other" look={0.9} />
      </Set>
      {[0, 4, 1, 3, 2].map((k) => <Piece key={k} k={k} at={n} lit={lit} off={n === 1} no={no} />)}
      <Set on={n === 1 && !recall} is="play" lit={lit}><path d="M262 138 L304 168 L262 198 Z" className="press" /></Set>
      {/* Each remembers it in their own way. */}
      <Set on={recall}>{[{ left: true, right: false }, { left: true, right: true, turn: -12 }, { left: false, right: true, turn: 8 }].map((mine, k) => <g key={k} transform={`translate(${158 + k * 122} ${158 + (k % 2) * 16})`}><ellipse rx="57" ry="45" className="paper" /><g transform="translate(0 -6) scale(0.68)"><Inside {...mine} /></g><circle cx={(1 - k) * 16} cy="58" r="6" className="paper" /></g>)}</Set>
      {/* Those who don't see it yet, round the corner. */}
      <g data-is="others" className={`nfg-peek${n === 0 ? ' on' : ''}${lit === 'others' ? ' lit' : ''}`}><Head x={528} y={112} as="nurse" look={-0.4} /><Head x={532} y={172} as="doctor" look={-0.4} /><Head x={526} y={232} as="nurse" look={-0.4} /></g>
      <Set on={n === 5} is="time" lit={lit}><g transform="translate(440 152)"><circle r="46" className="paper" /><path d="M0 0 V-31 M0 0 L23 14" className="ink" /></g></Set>
      {watch.map(([as, is, x], k) => <g key={x} data-is={is} className={`nfg-who${lit === is ? ' lit' : ''}`}><g className="nfg-who__hops"><Person x={x} y={FLOOR} as={as} turned /></g></g>)}
      {watch.map(([, , x], k) => <Says key={x} x={x} y={FLOOR + 2} says={says(k)} />)}
    </Room>
  );
}
export const FirstLook = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={First} />;
