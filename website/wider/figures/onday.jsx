/**
 * onday.jsx — on the day (What do you record?): one procedure, from putting the camera in place to the recording on the server. The same three at the same
 * bed; the camera is what the text is about. One of them stands right in front of it, until the text says so. At the foot the recording itself, as long as it is by then.
 */
import React from 'react';
import Walk from './Walk';
import { BACK, Bed, Camera, FRONT, Folk, Recording, Room, Says, Set } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
const CAM = [452, 330];
/** Per stop: who is where, and how much there is of the recording (`tape`: from, to, of the whole line). */
const STOPS = [
  { title: 'Beforehand', bed: true, people: [at('nurse', 'sets', 514, FRONT, { look: 452 }), at('doctor', 'front', 398, 296, { look: 200 }), at('nurse', 'other', 150, BACK, { look: 280 })] },
  { title: 'Just before you begin', bed: true, runs: true, people: [at('nurse', 'says', 104, FRONT, { look: 300 }), at('doctor', 'team', 222, BACK, { look: 100 }), at('nurse', 'team', 338, BACK, { look: 100 })], tape: [0, 0.06] },
  { title: 'The preparation', bed: true, runs: true, people: [at('nurse', 'all', 176, BACK, { look: 280 }), at('doctor', 'all', 280, BACK, { look: 280 }), at('nurse', 'all', 384, BACK, { look: 280 })], tape: [0, 0.5] },
  { title: 'And when it goes differently', bed: true, runs: true, people: [at('nurse', 'comes', 236, BACK, { look: 280 }), at('doctor', 'comes', 300, BACK, { look: 270 }), at('nurse', 'comes', 118, FRONT, { look: 280 })], tape: [0, 1] },
  { title: 'Afterwards', server: true, people: [at('nurse', 'takes', 330, FRONT, { look: 200 })], tape: [0, 1] },
  { title: 'Your ward', phone: true, people: [at('nurse', 'who', 200, FRONT, { look: 330 }), at('parent', 'it', 420, FRONT, { look: 330 })] },
];
const THINGS = ['camera', 'sound', 'start', 'timeout', 'on', 'server', 'phone', 'button'];
const Server = () => <g transform="translate(128 214)"><rect x="-56" y="-108" width="112" height="196" rx="12" className="box" />{[-84, -52, -20].map((y) => <g key={y}><rect x="-42" y={y} width="84" height="22" rx="5" className="paper" /><circle cx="28" cy={y + 11} r="3.4" className="light" /></g>)}<path d="M-11 44 v-10 a11 11 0 0 1 22 0 v10" className="lock" /><rect x="-17" y="42" width="34" height="27" rx="5" className="locked" /></g>;
const Phone = () => <g transform="translate(312 330)"><path d="M0 -112 L-20 0 M0 -112 L20 0 M0 -112 V-10" className="leg" /><rect x="-21" y="-190" width="42" height="78" rx="8" className="box" /><rect x="-16" y="-183" width="32" height="62" rx="3" className="paper" /><path d="M-6 -152 v-5 a6 6 0 0 1 12 0 v5" className="lock" /><rect x="-9" y="-153" width="18" height="15" rx="3" className="locked" /></g>;

function Day({ at: n, lit }) {
  const now = STOPS[n];
  const people = now.people.map((p) => (p.is === 'front' && lit === 'front' ? { ...p, x: 268, y: BACK } : p)); // (and out of the picture's way)
  const moved = n === 4 && (lit === 'server' || lit === 'takes' || lit == null);
  const says = (k) => (n === 1 ? (k === 0 ? 'told' : lit === 'team' ? 'yes' : null) : n === 5 && k === 1 && lit === 'it' ? 'yes' : null);
  const [from, to] = n === 2 && lit === 'button' ? [0.45, 0.5] : now.tape || [0, 0]; // (nobody pressed the button in time)
  return (
    <Room title={now.title}>
      <Set on={now.bed}><Bed x={246} y={300} /></Set>
      <Set on={now.server} is="server" lit={lit}><Server /></Set>
      <Set on={now.phone} is="phone" lit={lit}><Phone /></Set>
      {[0, 1, 2].map((k) => <Folk key={k} k={k} p={people[k]} at={n} lit={lit} things={THINGS} />)}
      <Set on={!now.phone} is="camera" lit={lit === 'on' ? 'camera' : lit}>
        <Camera x={CAM[0]} y={CAM[1]} runs={now.runs} />
        {/* What it sees. */}
        <path d="M430 228 L150 130 L150 326 Z" className={`sees${lit === 'front' || lit === 'camera' ? ' on' : ''}`} />
        <g className={`sound${lit === 'sound' ? ' on' : ''}`}><path d="M486 216 q12 12 0 24 M496 208 q20 20 0 40 M506 200 q28 28 0 56" /></g>
      </Set>
      <Recording x={moved ? 128 : 442} y={moved ? 176 : 228} k={moved ? 0.8 : 0.7} on={n === 4} />
      {[0, 1, 2].map((k) => <Says key={k} x={people[k]?.x ?? 0} y={people[k]?.y ?? FRONT} says={says(k)} />)}
      <Set on={!!now.tape}>
        <text x="20" y="376" className="many">The recording</text>
        <rect x="140" y="364" width="400" height="13" rx="6.5" className="tape" />
        <g className="taped" style={{ transform: `translate(${140 + from * 400}px, 364px) scaleX(${to - from})` }}><rect width="400" height="13" rx="6.5" /></g>
        {[['start', 0.06, 'preparation'], ['timeout', 0.4, 'time-out']].map(([is, x, name]) => <g key={is} data-is={is} className={`mark${n === 2 ? ' on' : ''}${lit === is ? ' lit' : ''}`}><circle cx={140 + x * 400} cy="370.5" r="7" /><text x={140 + x * 400} y="354" textAnchor={is === 'start' ? 'start' : 'middle'} dx={is === 'start' ? -8 : 0}>{name}</text></g>)}
      </Set>
    </Room>
  );
}
export const OnTheDay = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Day} />;
