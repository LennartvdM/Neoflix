/**
 * asked.jsx — asked three times (Is your team all right with it?): three colleagues at a procedure, and after it at the recording, and before a session. The
 * same three all along: one asks, and one of them can say no. The words are `tells` in wider/content/more.js. When they come to “can still say no” the
 * recording leaves over the edge of the card, to the side of the text, and it is back when one reads on.
 */
import React from 'react';
import Walk from './Walk';
import { BACK, Bed, Camera, FRONT, Folk, Near, Others, Recording, Room, Says, Screen, Set, Sheet } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
/** Per stop who is where: [the nurse who asks, a doctor, a nurse, the chair, and whoever comes to a session]. */
const STOPS = [
  { title: 'Before you record', bed: true, camera: 'ready', people: [at('nurse', 'asks', 92, FRONT, { look: 300 }), at('doctor', 'team', 220, BACK, { look: 90 }), at('nurse', 'team', 340, BACK, { look: 90 })] },
  { title: 'Somebody would rather not', bed: true, camera: 'capped', people: [at('nurse', 'asks', 92, FRONT, { look: 340 }), at('doctor', 'team', 220, BACK, { look: 340 }), at('nurse', 'one', 340, BACK, { look: 90 })] },
  { title: 'Afterwards', screen: true, people: [at('nurse', 'them', 190, FRONT, { look: 280 }), at('doctor', 'them', 262, FRONT, { look: 280 }), at('nurse', 'them', 334, FRONT, { look: 280 }), at('chair', 'chair', 436, FRONT, { look: 260 })] },
  { title: 'Before a session', screen: true, people: [at('nurse', 'them', 120, FRONT, { look: 400 }), at('doctor', 'them', 192, FRONT, { look: 400 }), at('nurse', 'late', 264, FRONT, { look: 400 }), at('chair', 'chair', 386, FRONT, { look: 260 })] },
  {
    title: 'The session', screen: true,
    people: [at('nurse', 'them', 88, FRONT), at('doctor', 'them', 160, FRONT), at('nurse', 'them', 232, FRONT), at('chair', 'chair', 480, FRONT), ...[['doctor', 110], ['nurse', 180], ['nurse', 250], ['doctor', 320], ['nurse', 390], ['other', 460]].map(([as, x]) => at(as, 'others', x, BACK))],
  },
  { title: 'Your ward', sheet: true, people: [at('nurse', 'you', 170, FRONT, { look: 330 }), at('doctor', 'first', 250, FRONT, { look: 330 })] },
];
/** How often they have been asked by then, and what they said: at the foot of the picture. The one being asked now is a question. */
const COUNT = [['ask'], ['no'], ['yes', 'ask'], ['yes', 'yes', 'ask'], ['yes', 'yes', 'yes'], null];
const MARK = { ask: <path d="M-4 -3 q1 -5 5 -5 q5 0 5 4 q0 3 -5 5 M1 7 v0.2" />, yes: <path d="M-6 0 l4 4 l8 -9" />, no: <path d="M-5 -5 l10 10 M5 -5 l-10 10" /> };
const THINGS = ['camera', 'paper'];
const GROUPS = { team: ['team', 'one'], them: ['them', 'late'] };

function Asked({ at: n, lit }) {
  const now = STOPS[n];
  const who = now.people;
  const out = n === 3 && lit === 'late';
  /** What is said over whose head: one asks, and whoever is meant answers when the text comes to them. */
  const says = (k) => {
    const p = who[k];
    if (!p) return null;
    if (n === 0) return k === 0 ? 'ask' : lit === 'team' ? 'yes' : null;
    if (n === 1) return k === 2 ? 'no' : null;
    if (n === 2) return k === 3 ? 'ask' : lit === 'them' ? 'yes' : null;
    if (n === 3) return k === 3 ? 'ask' : k === 2 && out ? 'no' : null;
    return n === 5 && k === 1 && lit === 'first' ? 'yes' : null;
  };
  return (
    <Room title={now.title}>
      {/* The others who come to the session: from here on they see it as well. */}
      <Near on={n === 4}><Others them={[['doctor', -250, 478, 2.4], ['nurse', -112, 492, 2.7]]} /></Near>
      <Set on={now.bed} ><Bed x={280} y={300} /></Set>
      <Set on={!!now.camera} is="camera" lit={lit}><Camera x={474} y={330} capped={now.camera === 'capped'} runs={now.camera === 'ready' && lit === 'team'} /></Set>
      <Set on={now.screen && !out}><Screen near={n !== 4} /></Set>
      <Set on={out}><Screen off near /></Set>
      <Set on={now.sheet} is="paper" lit={lit}><Sheet x={400} y={150} /></Set>
      <Recording x={out ? -14 : 280} y={out ? 150 : 96} on={out} gone={out} />
      {Array.from({ length: 10 }, (_, k) => (k < 4 ? 9 - k : k - 4)).reverse().map((k) => <Folk key={k} k={k} p={who[k]} at={n} lit={lit} things={THINGS} groups={GROUPS} />)}
      <Set on={!!COUNT[n]}>
        <text x="20" y="376" className="many">Asked</text>
        {[0, 1, 2].map((k) => { const says = k === 2 && out ? 'no' : COUNT[n]?.[k]; return <g key={k} className={`nfg-asked-mark ${says || ''}`} transform={`translate(${92 + k * 34} 371)`}><circle r="12.5" />{MARK[says]}</g>; })}
      </Set>
      {[0, 1, 2, 3].map((k) => <Says key={k} x={who[k]?.x ?? 0} y={who[k]?.y ?? FRONT} says={says(k)} />)}
    </Room>
  );
}
export const AskedThrice = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Asked} />;
