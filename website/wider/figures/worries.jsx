/**
 * worries.jsx — what people were hesitant about (Is your team all right with it?): four pairs, what it was and what became of it, each with its own sentence under it. From close by, one thing to a picture:
 * who hides from the camera stands behind it, the only place it can't see; who has never been to a session is in front of a closed door; the consultant stands between the camera and the trainee; and who
 * thinks it has to be perfect lays everything out with a ruler. The words are `tells` in wider/content/more.js: `text` is the worry, `then` what became of it, and the last is about the reader's own colleagues.
 */
import React from 'react';
import { paragraphs } from '../content/places.js';
import { Person } from './people';
import { Bed, Camera, Over } from './props';
import { Back, Hand, LINE, Screen, Stroke } from './ranin';

const Cam = ({ x, y = 208, k = 1.35, runs, ...more }) => <g transform={`translate(${x} ${y}) scale(${k})`} {...more}><Camera x={0} y={0} runs={runs} /></g>;
const Bedside = ({ x, y = 152, k = 1.15 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><Bed x={0} y={0} /></g>;
const SCENES = [
  [
    <><Person x={74} y={156} k={1.45} as="doctor" look={0.8} /><Bedside x={86} /><Person x={246} y={196} k={1.6} as="nurse" look={-0.75} hands={[[-22, -30], [24, -22]]} /><Cam x={214} runs /></>,
    <><Person x={82} y={156} k={1.5} as="doctor" look={0.2} /><Person x={176} y={156} k={1.5} as="nurse" look={-0.2} /><Bedside x={130} k={1.25} /><Cam x={262} opacity="0.3" /></>,
  ],
  [
    <><rect x="92" y="12" width="116" height="160" rx="6" fill="var(--c-none)" stroke={LINE} strokeWidth="2" /><rect x="116" y="32" width="68" height="40" rx="5" fill="var(--c-colleague-skin)" stroke={LINE} strokeWidth="1.6" /><circle cx="196" cy="104" r="4.5" fill={LINE} /><Person x={56} y={206} k={1.55} as="nurse" turned /><Person x={244} y={206} k={1.55} as="nurse" turned /><Over x={56} y={206} k={1.55} says="ask" /><Over x={244} y={206} k={1.55} says="ask" /></>,
    <><Screen x={150} y={57} k={1.15} /><Back x={48} y={150} k={1.3} as="doctor" /><Back x={116} y={150} k={1.3} as="nurse" /><Back x={184} y={150} k={1.3} as="nurse" /><Back x={252} y={150} k={1.3} as="doctor" /></>,
  ],
  [
    <><Person x={82} y={192} k={1.35} as="doctor" look={0.7} /><Person x={156} y={204} k={1.95} as="doctor" look={0.8} hands={[[-29, -34], [29, -34]]} /><Cam x={258} runs /></>,
    <><Person x={42} y={196} k={1.6} as="doctor" look={0.8} /><Person x={150} y={152} k={1.35} as="doctor" look={0.7} hands={[[-17, -20], [27, -46]]} /><Bedside x={150} y={156} k={1.1} /><Cam x={262} runs /></>,
  ],
  [
    <><Person x={62} y={164} k={1.75} as="nurse" look={0.8} hands={[]} /><rect x="20" y="140" width="260" height="14" rx="7" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" /><Stroke d="M40 156 V196 M260 156 V196" w={5} />
      {[128, 158, 188, 218, 248].map((x) => <g key={x}><rect x={x - 5} y="92" width="10" height="47" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.7" /><circle cx={x} cy="102" r="2.2" fill="var(--c-doctor-cap)" /></g>)}
      <rect x="100" y="72" width="166" height="13" rx="2" fill="var(--c-nurse-wash)" stroke="var(--c-nurse)" strokeWidth="1.5" /><path d={Array.from({ length: 15 }, (_, k) => `M${110 + k * 10.5} 85 v${k % 5 ? -4 : -7}`).join(' ')} stroke="var(--c-nurse)" strokeWidth="1.3" /><Hand x={104} y={79} as="nurse" r={9} /></>,
    <><Screen x={198} y={55} k={1.05} /><Person x={56} y={202} k={1.7} as="guide" look={0.7} /><Over x={56} y={202} k={1.7} says="told" /><Back x={160} y={150} k={1.3} as="nurse" /><Back x={236} y={150} k={1.3} as="doctor" /></>,
  ],
];
const Scene = ({ of: n, later }) => <svg viewBox="0 0 300 200" className="nfg-room" style={{ overflow: 'hidden' }} aria-hidden="true"><rect y="132" width="300" height="68" className="floor" /><g className="nfg-has">{SCENES[n][later ? 1 : 0]}</g></svg>;

export function Worries({ part, line }) {
  const pairs = part.tells.filter((it) => it.then);
  return (
    <div className="nfg-pairs">
      {pairs.map((it, n) => (
        <section key={it.at}>
          <h3>{it.at}</h3>
          <div><Scene of={n} /><p>{line(it.text)}</p></div>
          <svg viewBox="0 0 26 20" className="to" aria-hidden="true"><path d="M3 10 H21 M14 3 L22 10 L14 17" /></svg>
          <div><Scene of={n} later /><p>{line(it.then)}</p></div>
        </section>
      ))}
      {part.tells.filter((it) => !it.then).map((it) => <section key={it.at} className="own"><h3>{it.at}</h3>{paragraphs(it.text).map((text) => <p key={text}>{line(text)}</p>)}</section>)}
    </div>
  );
}
