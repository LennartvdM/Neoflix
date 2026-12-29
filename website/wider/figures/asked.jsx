/**
 * asked.jsx — asked three times (Is your team all right with it?): three colleagues at a procedure, and after it at the recording, and before a session. The
 * same three all along: one asks, and one of them can say no. The words are `tells` in wider/content/more.js. When they come to “can still say no” the
 * recording leaves over the edge of the card, and it is back when one reads on. How often they have been asked by then stands at the top right.
 */
import React from 'react';
import Walk from './Walk';
import { Recorded } from './child';
import { Bed, Camera, Close, Recording, Room, Says, Set, Sheet } from './props';

const TITLES = ['Before you record', 'Somebody would rather not', 'Afterwards', 'Before a session', 'The session', 'Your ward'];
/** What they said by then. The one being asked now is a question. */
const COUNT = [['ask'], ['no'], ['yes', 'ask'], ['yes', 'yes', 'ask'], ['yes', 'yes', 'yes'], null];
const MARK = { ask: <path d="M-4 -3 q1 -5 5 -5 q5 0 5 4 q0 3 -5 5 M1 7 v0.2" />, yes: <path d="M-6 0 l4 4 l8 -9" />, no: <path d="M-5 -5 l10 10 M5 -5 l-10 10" /> };
/** Over the head of somebody `k` times as large with their feet at `y`. */
const Over = ({ x, y, k, says }) => <Says x={x} y={y - 75 * k + 72} says={says} />;

function Asked({ at: n, lit }) {
  const out = n === 3 && lit === 'late';
  const before = n < 2;
  const all = lit === 'them';
  return (
    <Room title={TITLES[n]}>
      {/* At the bed: two behind it, the one who asks in front, and the camera. */}
      <Set on={before}>
        <Close is="team" names={['asks', ...(n ? ['one'] : [])]} lit={lit} them={[['doctor', 236, n ? 0.6 : -0.6]]} y={332} k={1.65} />
        <Close is={n ? 'one' : 'team'} names={['asks']} lit={lit} them={[['nurse', 350, -0.6]]} y={332} k={1.65} />
        <g transform="translate(292 334) scale(1.4)"><Bed x={0} y={0} /></g>
        <Close is="asks" names={['team', 'one']} lit={lit} them={[['nurse', 86, 0.6]]} y={398} k={1.75} />
        <g data-is="camera" className={`nfg-has${lit === 'camera' ? ' lit' : ''}`} transform="translate(492 392) scale(1.45)"><Camera x={0} y={0} capped={n === 1} runs={n === 0 && lit === 'team'} /></g>
        <Over x={86} y={398} k={1.75} says={n ? null : 'ask'} />
        <Over x={236} y={332} k={1.65} says={n === 0 && lit === 'team' ? 'yes' : null} />
        <Over x={350} y={332} k={1.65} says={n ? 'no' : lit === 'team' ? 'yes' : null} />
      </Set>
      {/* From behind the three, with the chair beside the recording. */}
      <Set on={n === 2 || n === 3}>
        <g transform="translate(212 138) scale(1.7)"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><g className="there" opacity={out ? 0 : 1}><Recorded /></g></g>
        <Close is="chair" names={['them', 'late']} lit={lit} them={[['guide', 462, -0.6]]} y={336} k={1.7} />
        <Close is="them" names={['chair', 'late']} lit={lit} them={[['nurse', 92], ['doctor', 208]]} y={402} k={1.55} turned />
        <Close is={n === 3 ? 'late' : 'them'} names={['chair']} lit={lit} them={[['nurse', 324]]} y={402} k={1.55} turned />
        <Over x={462} y={336} k={1.7} says="ask" />
        {[92, 208, 324].map((x, k) => <Over key={x} x={x} y={402} k={1.55} says={n === 2 && all ? 'yes' : k === 2 && out ? 'no' : null} />)}
      </Set>
      <Recording x={out ? -14 : 212} y={out ? 168 : 138} k={1.4} on={out} gone={out} />
      {/* In the session they stand beside it, for the others who see it now. */}
      <Set on={n === 4}>
        <g transform="translate(150 134) scale(1.55)"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><Recorded /></g>
        <Close is="them" names={['others']} lit={lit} them={[['nurse', 324, -0.4], ['doctor', 410, -0.2], ['nurse', 496, -0.5]]} y={318} k={1.55} />
        <clipPath id="nfg-asked-card"><rect width="560" height="400" rx="16" /></clipPath>
        <g clipPath="url(#nfg-asked-card)"><Close is="others" names={['them']} lit={lit} them={[['doctor', 48], ['nurse', 164], ['nurse', 280], ['doctor', 396], ['other', 512]]} y={468} k={1.9} turned /></g>
      </Set>
      <Set on={n === 5}>
        <g data-is="paper" className={`nfg-has${lit === 'paper' ? ' lit' : ''}`} transform="translate(428 166) scale(2.1)"><Sheet x={0} y={0} /></g>
        <Close is="you" names={['first']} lit={lit} them={[['nurse', 118, 0.6]]} y={402} k={1.95} />
        <Close is="first" lit={lit} them={[['doctor', 236, 0.6]]} y={402} k={1.95} />
        <Over x={236} y={402} k={1.95} says={lit === 'first' ? 'yes' : null} />
      </Set>
      <Set on={!!COUNT[n]}>
        <text x="452" y="34" textAnchor="end" className="many">Asked</text>
        {[0, 1, 2].map((k) => { const says = k === 2 && out ? 'no' : COUNT[n]?.[k]; return <g key={k} className={`nfg-asked-mark ${says || ''}`} transform={`translate(${472 + k * 33} 28)`}><circle r="12.5" />{MARK[says]}</g>; })}
      </Set>
    </Room>
  );
}
export const AskedThrice = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Asked} />;
