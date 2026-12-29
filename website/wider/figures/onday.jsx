/**
 * onday.jsx — on the day (What do you record?): what the camera sees. One looks through it all the way, from putting it in place (somebody's head is right in front) to
 * the time-out and whoever comes running when it goes differently; then it gives what it has to the server, and at the end it is a phone on a stand. Under it the
 * recording itself, as long as it is by then.
 */
import React, { useId } from 'react';
import { Person, filmed } from './people';
import Walk from './Walk';
import { Bed, Close, Folk, Over, Rack, Recording, Room, Says, Set } from './props';

const [FRONT, BACK] = [314, 262];
const at = (as, is, x, y, look) => ({ as, is, x, y, look });
/** Per stop: who is in the picture, and how much there is of the recording (`tape`: from, to, of the whole line). `frame`: the camera itself, x, y, wide, high. */
const WHOLE = [28, 50, 504, 288];
const STOPS = [
  { title: 'Beforehand', frame: WHOLE, view: true, people: [at('nurse', 'other', 132, BACK, 280)] },
  { title: 'Just before you begin', frame: WHOLE, view: true, runs: true, people: [at('nurse', 'says', 126, FRONT, 126), at('doctor', 'team', 236, BACK, 130), at('nurse', 'team', 340, BACK, 130)], tape: [0, 0.06] },
  { title: 'The preparation', frame: WHOLE, view: true, runs: true, people: [at('nurse', 'all', 186, BACK, 280), at('doctor', 'all', 284, BACK, 240), at('nurse', 'all', 382, BACK, 280)], tape: [0, 0.5] },
  { title: 'And when it goes differently', frame: WHOLE, view: true, runs: true, people: [at('nurse', 'comes', 216, BACK, 280), at('doctor', 'comes', 292, BACK, 250), at('nurse', 'comes', 126, FRONT, 280), at('doctor', 'comes', 428, FRONT, 280)], tape: [0, 1] },
  { title: 'Afterwards', frame: [30, 96, 196, 128], server: true, people: [] },
  { title: 'Your ward', frame: [220, 40, 120, 214], phone: true, people: [] },
];
const THINGS = ['camera', 'front', 'sound', 'start', 'timeout', 'server', 'phone', 'button'];

function Day({ at: n, lit }) {
  const clip = useId();
  const now = STOPS[n];
  const late = n === 2 && lit === 'button'; // (nobody pressed the button in time)
  const pause = n === 2 && lit === 'timeout';
  const people = now.people.map((p) => (pause ? { ...p, look: p.x } : p));
  const [x, y, wide, high] = now.frame;
  const says = (k) => (n === 1 ? (k === 0 ? 'told' : lit === 'team' ? 'yes' : null) : null);
  const taken = n === 4 && lit !== 'takes';
  const [from, to] = late ? [0.45, 0.5] : now.tape || [0, 0];
  const folk = [0, 1, 2, 3].map((k) => <Folk key={k} k={k} p={people[k]} at={n} lit={lit} things={THINGS} />);
  return (
    <Room title={now.title}>
      <clipPath id={clip}><rect x="40" y="62" width="480" height="264" rx="12" /></clipPath>
      <Set on={now.phone}><path d="M280 250 L240 394 M280 250 L320 394 M280 250 V380" className="leg" /></Set>
      <g data-is={now.phone ? 'phone' : 'camera'} className={`nfg-has nfg-sees${lit === 'camera' || lit === 'phone' ? ' lit' : ''}`}>
        <rect className="box" style={{ x, y, width: wide, height: high, rx: 18 }} />
        <rect className="glass" style={{ x: x + 12, y: y + 12, width: wide - 24, height: high - 24, rx: 10 }} />
      </g>
      {/* What it sees. */}
      <g clipPath={`url(#${clip})`} style={filmed} className={`nfg-view nfg-filmed${now.view ? ' on' : ''}${late ? ' late' : ''}`}>
        <rect x="40" y="62" width="480" height="264" className="wall" /><rect x="40" y="264" width="480" height="62" className="ground" />
        <Set on><Bed x={284} y={290} film /></Set>
        {now.view ? folk : null}
        <g data-is="front" className={`nfg-front${n === 0 ? ' on' : ''}${lit === 'front' || lit === 'sound' ? ' aside' : ''}`}><Person x={330} y={436} k={4.5} as="doctor" turned film /></g>
      </g>
      {now.view ? null : folk}
      <Set on={now.view}>
        <g className={`nfg-runs${now.runs && !late ? ' on' : ''}`}><circle cx="62" cy="84" r="7" style={{ fill: filmed['--rec'] }} /><path d="M78 84 h34" /></g>
        <g data-is="sound" className={`nfg-level${lit === 'sound' ? ' lit' : ''}`}>{[9, 16, 24, 14, 20].map((h, k) => <rect key={k} x={458 + k * 10} y={96 - h} width="6" height={h} rx="3" style={{ '--n': k }} />)}</g>
      </Set>
      <Set on={now.server}><g data-is="server" className={`nfg-has${lit === 'server' ? ' lit' : ''}`}><Rack x={464} y={220} k={1.35} locked /></g><Close is="takes" lit={lit} them={[['nurse', 298, 0.6]]} k={1.9} y={402} /></Set>
      <Set on={now.phone}><g data-is="phone" className={`nfg-has${lit === 'phone' ? ' lit' : ''}`} transform="translate(-140 -72) scale(1.5)"><path d="M272 138 v-8 a8 8 0 0 1 16 0 v8" className="lock" /><rect x="267" y="137" width="26" height="21" rx="4" className="locked" /></g><Close is="who" names={['it']} lit={lit} them={[['nurse', 116, 0.6]]} k={1.8} y={400} /><Close is="it" names={['who']} lit={lit} them={[['parent', 446, -0.6]]} k={1.8} y={400} /><Over x={446} y={400} k={1.8} says={lit === 'it' ? 'yes' : null} /></Set>
      <Recording x={taken ? 464 : 128} y={taken ? 158 : 160} k={1.2} on={n === 4} />
      {[0, 1, 2].map((k) => <Says key={k} x={people[k]?.x ?? 0} y={people[k]?.y ?? FRONT} says={says(k)} />)}
      <Set on={!!now.tape}>
        <text x="20" y="384" className="many">The recording</text>
        <rect x="140" y="372" width="392" height="13" rx="6.5" className="tape" />
        <g className="taped" style={{ transform: `translate(${140 + from * 392}px, 372px) scaleX(${to - from})` }}><rect width="392" height="13" rx="6.5" /></g>
        {[['start', 0.06, 'preparation'], ['timeout', 0.4, 'time-out']].map(([is, m, name]) => <g key={is} data-is={is} className={`mark${n === 2 ? ' on' : ''}${lit === is ? ' lit' : ''}`}><circle cx={140 + m * 392} cy="378.5" r="7" /><text x={140 + m * 392} y="362" textAnchor={is === 'start' ? 'start' : 'middle'} dx={is === 'start' ? -8 : 0}>{name}</text></g>)}
      </Set>
    </Room>
  );
}
export const OnTheDay = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Day} />;
