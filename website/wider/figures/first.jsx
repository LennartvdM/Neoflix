/**
 * first.jsx — the first look (Who sees it first?): the chair and the two who are in the recording, who stay where they are from the first stop to the last. Only what
 * is round them changes: the others behind the wall, what the screen shows, and what of the recording is left at the foot of the picture.
 */
import React from 'react';
import Walk from './Walk';
import { BACK, FRONT, Folk, Room, Says, Screen, Set } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
const WALL = 398;
const three = (more = {}) => [at('chair', 'chair', 112, FRONT, { look: 240 }), at('doctor', 'them', 212, FRONT, { look: 150 }), at('nurse', 'them', 286, FRONT, { look: 150 })].map((p) => ({ ...p, ...more }));
const outside = (is) => [at('nurse', is, 446, FRONT, { look: 500 }), at('doctor', is, 512, FRONT, { look: 440 }), at('nurse', is, 478, BACK, { look: 500 })];
const STOPS = [
  { title: 'Before anybody else', wall: true, screen: 'off', people: [...three(), ...outside('others')] },
  { title: 'Before you press play', wall: true, screen: 'off', people: three() },
  { title: 'What isn’t in the picture', wall: true, screen: 'on', people: three() },
  { title: 'For the session', wall: true, screen: 'on', tape: true, people: three() },
  { title: 'Before you get up', wall: true, screen: 'on', tape: true, people: three() },
  { title: 'Your ward', screen: 'on', people: [three()[0], three()[1]] },
];
const THINGS = ['play', 'around', 'cut', 'fifteen', 'time'];

function First({ at: n, lit }) {
  const now = STOPS[n];
  // What the camera didn't get: it is there as long as the text is at it.
  const people = n === 2 && lit === 'around' ? [...now.people, ...outside('around')] : now.people;
  const says = (k) => {
    if (n === 1) return k === 0 ? 'ask' : lit === 'them' ? 'told' : null;
    if (n === 4) return k === 0 ? 'ask' : lit === 'them' ? (k === 1 ? 'yes' : 'no') : null;
    return n === 5 && k === 0 && lit === 'ask' ? 'ask' : null;
  };
  const kept = (is) => `piece${lit === is ? ' lit' : ''}`;
  return (
    <Room title={now.title}>
      <Set on={now.wall}><rect x={WALL} y="52" width="5" height="288" rx="2.5" className="wall" /></Set>
      <Set on={now.screen === 'on'}><Screen x={200} y={112} /></Set>
      <Set on={now.screen === 'off'} is="play" lit={lit}><Screen x={200} y={112} off><path d="M-11 -16 L17 0 L-11 16 Z" className="press" /></Screen></Set>
      <Set on={n === 2 && lit === 'around'}><g transform="translate(480 104)"><circle r="28" className="screen" /><path d="M0 0 V-18 M0 0 L12 8" className="hands-of" /></g></Set>
      {[0, 1, 2, 3, 4, 5].map((k) => <Folk key={k} k={k} p={people[k]} at={n} lit={lit} things={THINGS} />)}
      {[0, 1, 2].map((k) => <Says key={k} x={people[k]?.x ?? 0} y={people[k]?.y ?? FRONT} says={says(k)} />)}
      <Set on={now.tape}>
        <text x="20" y="376" className="many">What you show</text>
        <g transform="translate(152 362)">
          <rect width="388" height="16" rx="8" className="tape" />
          {/* (Which parts, and how long the whole was, is only a picture: the text says about fifteen minutes.) */}
          {[[0, 70], [312, 76]].map(([x, wide]) => <rect key={x} data-is="cut" x={x} width={wide} height="16" rx="8" className={`ends${lit === 'cut' ? ' lit' : ''}`} />)}
          {[[82, 62], [164, 48], [236, 64]].map(([x, wide]) => <rect key={x} data-is="fifteen" x={x} width={wide} height="16" rx="4" className={kept('fifteen')} />)}
        </g>
      </Set>
      <Set on={n === 5} is="time" lit={lit}><g transform="translate(420 118)"><circle r="40" className="paper" /><path d="M0 0 V-27 M0 0 L20 12" className="ink" /></g></Set>
    </Room>
  );
}
export const FirstLook = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={First} />;
