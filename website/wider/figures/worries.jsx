/**
 * worries.jsx — what people were hesitant about (Is your team all right with it?): four worries, and what became of each. At every stop the worry is there first,
 * and it changes when the text comes to the words that say how it went (`then`). The words are `tells` in wider/content/more.js. The one who hides from the
 * camera stands behind it, the only place it can't see, and the consultant stands in front of the trainee.
 */
import React, { useEffect, useState } from 'react';
import Walk from './Walk';
import { BACK, Bed, Camera, FRONT, Folk, Room, Says, Screen, Set } from './props';

const at = (as, is, x, y, look) => ({ as, is, x, y, look });
/** Per stop: who stands where at first, and where once `then` has been said: [a nurse, a consultant, a trainee, another nurse, the chair, whoever else comes]. */
const others = (is, y = BACK) => [['doctor', 214], ['other', 284], ['doctor', 354]].map(([as, x]) => at(as, is, x, y, 280));
const line = [70, 150, 230, 310, 390];
const STOPS = [
  {
    title: 'Having a camera on you', bed: true, camera: true, then: 'forgot',
    first: [at('nurse', 'nervous', 96, FRONT, 474), at('doctor', 'team', 200, BACK, 474), null, at('nurse', 'nervous', 502, BACK + 26, 380)],
    later: [at('nurse', 'forgot', 96, FRONT, 280), at('doctor', 'forgot', 180, BACK, 280), null, at('nurse', 'forgot', 330, BACK, 240)],
  },
  {
    title: 'Never having seen a session', screen: true, then: 'sat',
    first: [at('nurse', 'nurses', 34, BACK, 280), at('doctor', 'team', 330, FRONT, 280), null, at('nurse', 'nurses', 84, BACK + 34, 280), at('chair', 'chair', 480, FRONT, 300), ...others('team')],
    later: [at('nurse', 'sat', 170, FRONT, 280), at('doctor', 'team', 330, FRONT, 280), null, at('nurse', 'sat', 248, FRONT, 280), at('chair', 'chair', 480, FRONT, 300), ...others('team')],
  },
  {
    title: 'Recording a trainee', bed: true, camera: true, then: 'trainee',
    first: [at('nurse', 'team', 110, BACK, 280), at('doctor', 'consultant', 392, FRONT, 474), at('doctor', 'behind', 366, BACK + 40, 280)],
    later: [at('nurse', 'team', 110, BACK, 280), at('doctor', 'consultant', 150, FRONT + 10, 330), at('doctor', 'trainee', 340, BACK, 474)],
  },
  {
    title: 'Everything has to be perfect', screen: true, then: 'chair',
    first: line.map((x, k) => at(['nurse', 'doctor', 'doctor', 'nurse', 'chair'][k], k === 4 ? 'chair' : 'perfect', k === 4 ? 490 : x + 20, FRONT, k === 4 ? 300 : x + 20)),
    later: [at('nurse', 'team', 78, FRONT, 280), at('doctor', 'team', 160, BACK, 490), at('doctor', 'team', 236, FRONT, 80), at('nurse', 'team', 350, BACK, 490), at('chair', 'chair', 490, FRONT, 300)],
  },
  {
    title: 'Your ward', then: 'see',
    first: [at('nurse', 'you', 120, FRONT, 330), at('doctor', 'team', 300, FRONT, 120), null, at('nurse', 'team', 376, BACK, 120), null, at('other', 'team', 446, FRONT, 120)],
    later: [at('nurse', 'you', 120, FRONT, 280), at('doctor', 'team', 300, FRONT, 280), null, at('nurse', 'team', 376, BACK, 280), null, at('other', 'team', 446, FRONT, 280)],
  },
];
const THINGS = ['see'];
const GROUPS = { nervous: ['nervous'], ask: ['you'] };

function Worries({ at: n, lit }) {
  // It stays as the text last left it: a worry that is over doesn't come back by itself.
  const [last, setLast] = useState(null);
  useEffect(() => { if (lit) setLast(lit); }, [lit]);
  const now = STOPS[n];
  const later = last === now.then;
  const who = later ? now.later : now.first;
  const says = (k) => {
    if (n === 3) return k === 4 && later ? 'told' : null;
    if (n === 4 && !later) return k === 0 ? 'ask' : lit === 'ask' && who[k] ? 'told' : null;
    return null;
  };
  return (
    <Room title={now.title}>
      <Set on={now.bed}><Bed x={256} y={300} /></Set>
      <Set on={now.screen || (n === 4 && later)} is="see" lit={lit}><Screen /></Set>
      {[1, 0, 2, 3, 4, 5, 6, 7].sort((a, b) => (who[a]?.y ?? 0) - (who[b]?.y ?? 0)).map((k) => <Folk key={k} k={k} p={who[k]} at={n} lit={lit} things={THINGS} groups={GROUPS} />)}
      <Set on={now.camera}><g opacity={n === 0 && later ? 0.4 : 1}><Camera x={474} y={334} runs={!(n === 0 && later)} /></g></Set>
      {[0, 1, 2, 3, 4, 5].map((k) => <Says key={k} x={who[k]?.x ?? 0} y={who[k]?.y ?? FRONT} says={says(k)} />)}
    </Room>
  );
}
export const WhatWorried = ({ part, line: read }) => <Walk stops={part.tells} line={read} Picture={Worries} />;
