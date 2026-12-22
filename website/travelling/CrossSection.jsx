import React, { useRef } from 'react';
import { QUESTIONS, UNITS } from './places.js';
import { cellOf, STAGE } from './world.js';

/**
 * The building in cross-section: what you see when you step back from the
 * film (film/building.js). The questions side by side along the corridor,
 * the units on top of each other, the first on the ground floor. What took
 * a long walk turns out to be next door.
 *
 * The question you are at stands open, its four answers large enough to
 * compare; the other rooms say theirs small. Every room is a way there; your
 * own takes you back in. It comes out of the room you are in and goes back
 * into it (a scale round that room).
 */
const headlineOf = (q, u) => cellOf(q, u)?.h || 'Not said.';
const BOX = { x: 40, y: 100, foot: 116, name: 104, roof: 46, open: 330 };

export default function CrossSection({ shown, q: nowQ, u: nowU, seen, whole, onGo, onIn }) {
  // Going somewhere else, it closes on the room you were in, as it stood.
  const stood = useRef([nowQ, nowU]);
  if (shown) stood.current = [nowQ, nowU];
  const [q, u] = stood.current;
  const w = STAGE.w - 2 * BOX.x;
  const h = STAGE.h - BOX.y - BOX.foot;
  const small = (w - BOX.name - BOX.open) / (QUESTIONS.length - 1);
  const floor = (h - BOX.roof) / UNITS.length;
  const middle = { x: BOX.name + q * small + BOX.open / 2, y: BOX.roof + (UNITS.length - 1 - u + 0.5) * floor };
  const columns = QUESTIONS.map((_, i) => `${i === q ? BOX.open : small}px`).join(' ');
  return (
    <section
      className={`trv-section${shown ? ' shown' : ''}`}
      aria-label="All eight questions in all four units"
      inert={shown ? undefined : ''}
      style={{ left: BOX.x, top: BOX.y, width: w, height: h, transformOrigin: `${middle.x}px ${middle.y}px`, gridTemplateColumns: `${BOX.name}px ${columns}`, gridTemplateRows: `${BOX.roof}px repeat(${UNITS.length}, ${floor}px)` }}
    >
      <i />
      {QUESTIONS.map((question, i) => (
        <b key={question.id} className={`trv-section__nr${i === q ? ' on' : ''}`} aria-hidden="true">
          {String(i + 1).padStart(2, '0')}
        </b>
      ))}
      {[...UNITS.keys()].reverse().map((j) => (
        <React.Fragment key={UNITS[j].id}>
          <span className={`trv-section__unit floor-${j}`}>{UNITS[j].name}</span>
          {QUESTIONS.map((question, i) => {
            const here = i === q && j === u;
            const cell = cellOf(i, j);
            return (
              <button
                key={question.id}
                type="button"
                className={`trv-section__room floor-${j}${i === q ? ' open' : ''}${here ? ' here' : ''}${cell ? '' : ' none'}${seen[`${i}:${j}`] ? ' been' : ''}`}
                aria-label={`${question.short}, ${UNITS[j].name}: ${headlineOf(i, j)}${here ? ' (you are here: go back in)' : ''}`}
                onClick={() => (here ? onIn() : onGo(i, j))}
              >
                <span>{whole(headlineOf(i, j))}</span>
              </button>
            );
          })}
        </React.Fragment>
      ))}
    </section>
  );
}
