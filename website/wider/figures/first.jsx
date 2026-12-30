/**
 * first.jsx — the first look (Who sees it first?): the recording itself, large, and three with their backs to us who watch it. It is the same recording all the way: it is
 * off as long as one tells what one remembers, it gets small when the text is about the room round it, and it falls apart into pieces, of which the first and the last go.
 * Which pieces, and how many, is only a picture: the text says about fifteen minutes.
 */
import React from 'react';
import { Child, Recorded } from './child';
import { Head, Person } from './people';
import Walk from './Walk';
import { Close, Over, Room, Set } from './props';

const TITLES = ['Before anybody else', 'Before you press play', 'What isn’t in the picture', 'For the session', 'Before you get up', 'Your ward'];
const WATCH = [['guide', 'chair', 134], ['doctor', 'them', 262], ['nurse', 'them', 390]];
const [FLOOR, LARGE] = [402, 1.6];
/** Where each of the five pieces is at each stop: x, y and how large. As long as they are one, they lie on top of each other. */
const one = (x, y, k) => Array.from({ length: 5 }, () => [x, y, k]);
const PLACES = [one(262, 160, 2.3), one(262, 160, 2.3), one(280, 158, 1.15), [66, 173, 280, 387, 494].map((x) => [x, 140, 0.66]), [122, 122, 280, 438, 438].map((x) => [x, 146, 0.98]), one(204, 158, 1.95)];

function Piece({ k, at: n, lit, off, no }) {
  const [x, y, size] = PLACES[n][k];
  const middle = k === 2;
  const end = k === 0 || k === 4;
  const cut = n === 3 && end && lit === 'cut';
  const loose = n === 3 && end && !cut; // (they can go, and one sees that before anybody points at it)
  const shown = middle || (n === 3) || (n === 4 && !end);
  return (
    <g data-is={n === 3 ? (end ? 'cut' : 'fifteen') : undefined} className={`nfg-piece${n === 3 && lit === 'fifteen' && !end ? ' lit' : ''}${n === 0 ? ' watched' : ''}`} style={{ transform: `translate(${x}px, ${y + (cut ? 74 : loose ? 16 : 0)}px) rotate(${cut ? (k ? 16 : -16) : loose ? (k ? 6 : -6) : 0}deg) scale(${size})`, opacity: shown ? (cut ? 0.25 : loose ? 0.5 : 1) : 0 }}>
      <rect x="-76" y="-44" width="152" height="88" rx="8" className={`frame${no ? ' no' : ''}`} />
      <g className={`on-it${off || no ? ' off' : ''}`}><Recorded /></g>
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
        <g transform="translate(96 100)"><circle r="31" className="paper" /><path d="M0 0 V-20 M0 0 L13 9" className="ink" /></g>
        <Person x={62} y={248} k={0.95} as="nurse" look={0.7} /><Person x={166} y={248} k={0.95} as="doctor" look={-0.7} />
        <g transform="translate(116 224)"><rect x="-52" y="-4" width="104" height="10" rx="5" className="box" /><path d="M-40 8 V34 M40 8 V34" className="leg" /><Child y={-15} /></g>
        <path d="M452 254 V84 h78 V254" className="axis door" /><Person x={508} y={254} as="other" look={0.9} />
      </Set>
      {[0, 4, 1, 3, 2].map((k) => <Piece key={k} k={k} at={n} lit={lit} off={n === 1} no={no} />)}
      <Set on={n === 1 && !recall} is="play" lit={lit}><path d="M244 130 L286 160 L244 190 Z" className="press" /></Set>
      {/* Each remembers it in their own way. */}
      <Set on={recall}>{[{ left: true, right: false }, { left: true, right: true, turn: -12 }, { left: false, right: true, turn: 8 }].map(({ turn = 0, ...mine }, k) => <g key={k} transform={`translate(${134 + k * 128} ${140 + (k % 2) * 14}) scale(1.08)`}><clipPath id={`nfg-first-cloud${k}`}><ellipse rx="56" ry="44" /></clipPath><ellipse rx="57" ry="45" className="paper" /><g clipPath={`url(#nfg-first-cloud${k})`}><g transform={`translate(0 2) rotate(${turn}) scale(0.95)`}><Recorded bare {...mine} /></g></g><circle cy="59" r="6" className="paper" /><circle cy="73" r="3.6" className="paper" /></g>)}</Set>
      {/* The others don't see it yet: the door is closed, and they are there when the text is pointed at. (They looked round a corner at first, and that was peeping.) */}
      <Set on={n === 0}><g className="nfg-has"><path d="M466 256 V82 H542 V256" className="axis door" /><rect x="472" y="88" width="64" height="168" rx="2" className="box" /><circle cx="482" cy="176" r="3.4" className="lens" /></g></Set>
      <clipPath id="nfg-first-corner"><rect width="548" height="400" /></clipPath>
      <g clipPath="url(#nfg-first-corner)">
        <g data-is="others" className={`nfg-peek${n === 0 && lit === 'others' ? ' on lit' : ''}`}><Head x={474} y={150} as="nurse" look={-0.4} /><Head x={508} y={184} as="doctor" look={-0.4} /><Head x={474} y={218} as="nurse" look={-0.4} /></g>
      </g>
      <Set on={n === 5} is="time" lit={lit}>{/* Two hours, and perhaps a third. */}{[0, 1, 2].map((k) => <g key={k} transform={`translate(${396 + k * 58} 152)`}><circle r="25" className="paper" strokeDasharray={k === 2 ? '5 5' : undefined} /><circle r="19" fill="var(--c-doctor-light)" opacity={k === 2 ? 0.35 : 1} /><path d="M0 0 V-13" className="ink" /></g>)}</Set>
      {watch.map(([as, is, x]) => <Close key={x} is={is} lit={lit} them={[[as, x]]} y={FLOOR} k={LARGE} turned />)}
      {watch.map(([, , x], k) => <Over key={x} x={x} y={FLOOR} k={LARGE} says={says(k)} />)}
    </Room>
  );
}
export const FirstLook = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={First} />;
