/**
 * worries.jsx — what people were hesitant about (Is your team all right with it?): four pairs, what it was and what became of it, each with its own sentence under it.
 * The one who hides from the camera stands behind it, the only place it can't see, nearly out of the picture; who has never been to a session is still half outside it; and the consultant stands in front of the trainee. The words are `tells` in
 * wider/content/more.js: `text` is the worry, `then` what became of it, and the last is about the reader's own colleagues.
 */
import React from 'react';
import { paragraphs } from '../content/places.js';
import { BACK, Bed, Camera, FRONT, Folk, Says, Screen, Set } from './props';

const at = (as, is, x, y, look) => ({ as, is, x, y, look });
/** Per worry: who stands where at first, and where later: [a nurse, a consultant, a trainee, another nurse, the chair, whoever else comes]. */
const others = (is, y = BACK) => [['doctor', 214], ['other', 284], ['doctor', 354]].map(([as, x]) => at(as, is, x, y, 280));
const line = [70, 150, 230, 310, 390];
const STOPS = [
  {
    bed: true, camera: true,
    first: [at('nurse', 'nervous', 96, FRONT, 474), at('doctor', 'team', 200, BACK, 474), null, at('nurse', 'nervous', 528, BACK + 32, 380)],
    later: [at('nurse', 'forgot', 96, FRONT, 280), at('doctor', 'forgot', 180, BACK, 280), null, at('nurse', 'forgot', 330, BACK, 240)],
  },
  {
    screen: true,
    first: [at('nurse', 'nurses', -14, BACK + 8, 280), at('doctor', 'team', 330, FRONT, 280), null, at('nurse', 'nurses', 26, BACK + 52, 280), at('chair', 'chair', 480, FRONT, 300), ...others('team')],
    later: [at('nurse', 'sat', 170, FRONT, 280), at('doctor', 'team', 330, FRONT, 280), null, at('nurse', 'sat', 248, FRONT, 280), at('chair', 'chair', 480, FRONT, 300), ...others('team')],
  },
  {
    bed: true, camera: true,
    first: [at('nurse', 'team', 110, BACK, 280), at('doctor', 'consultant', 392, FRONT, 474), at('doctor', 'behind', 366, BACK + 40, 280)],
    later: [at('nurse', 'team', 110, BACK, 280), at('doctor', 'consultant', 150, FRONT + 10, 330), at('doctor', 'trainee', 340, BACK, 474)],
  },
  {
    screen: true,
    first: line.map((x, k) => at(['nurse', 'doctor', 'doctor', 'nurse', 'chair'][k], k === 4 ? 'chair' : 'perfect', k === 4 ? 490 : x + 20, FRONT, k === 4 ? 300 : x + 20)),
    later: [at('nurse', 'team', 78, FRONT, 280), at('doctor', 'team', 160, BACK, 490), at('doctor', 'team', 236, FRONT, 80), at('nurse', 'team', 350, BACK, 490), at('chair', 'chair', 490, FRONT, 300)],
  },
];

/** Everybody a little closer to the middle than they were set down, so that they can be larger (the owner: no small figures in an empty panel). */
const close = (x) => 280 + (x - 280) * 0.74;
function Scene({ of: n, later }) {
  const now = STOPS[n];
  const who = (later ? now.later : now.first).map((p) => p && { ...p, x: close(p.x), look: close(p.look) });
  const forgotten = n === 0 && later;
  return (
    <svg viewBox={now.screen ? '72 46 416 296' : '72 142 416 206'} className="nfg-room" aria-hidden="true">
      <rect x="72" y="244" width="416" height="104" className="floor" />
      <Set on={now.bed}><Bed x={262} y={300} /></Set>
      <Set on={now.screen}><Screen /></Set>
      {who.map((p, k) => ({ p, k })).filter(({ p }) => p).sort((a, b) => a.p.y - b.p.y).map(({ p, k }) => <Folk key={k} k={k} p={{ ...p, is: undefined }} at={0} />)}
      <Set on={now.camera}><g opacity={forgotten ? 0.35 : 1}><Camera x={close(n === 0 ? 496 : 474)} y={334} runs={!forgotten} /></g></Set>
      {n === 3 && later ? <Says x={who[4].x} y={who[4].y} says="told" /> : null}
    </svg>
  );
}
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
