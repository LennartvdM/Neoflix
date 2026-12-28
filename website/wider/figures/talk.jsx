/** talk.jsx — what was said in the session film, word for word, by the people who say it. Who speaks stands on their own side. */
import React from 'react';
import { LINKS } from '../content/places.js';
import { Person } from './people';

const WHO = { Chair: 'guide', Ruben: 'doctor', 'Senior nurse': 'nurse', Colleague: 'other' };
/** Hands that go with it: open for a question, up for whoever steps in, else at rest. Only that; nobody acts. */
const handsOf = (who, text) => (who === 'Chair' ? [[-22.4, -18.7], [25, -32]] : /\?/.test(text) ? [[-22.4, -18.7], [26, -21]] : [[-22.4, -18.7], [22.4, -18.7]]);
const clock = (at) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}`;

export function Talk({ part, line }) {
  const { lines, at, note } = part;
  // Whoever is spoken to or about (Ruben, the one of the recording) sits on the right; the others on the left; without him the first is left.
  const right = lines.some((l) => l.who === 'Ruben') ? 'Ruben' : lines[1]?.who;
  return (
    <>
      <dl>
        {lines.map(({ who, text }, n) => {
          const side = who === right ? 'right' : who === 'Chair' ? 'left chair' : 'left';
          const again = lines[n - 1]?.who === who;
          return (
            <div key={n} className={`${side}${again ? ' again' : ''}`} style={{ '--n': n }}>
              <dt>{again ? null : <svg viewBox="-34 -77 68 81" aria-hidden="true"><Person as={WHO[who] || 'other'} look={side === 'right' ? -0.8 : 0.8} hands={(side === 'right' ? handsOf(who, text).map(([a, b]) => [-a, b]) : handsOf(who, text))} /></svg>}<span>{who}</span></dt>
              <dd>{text}</dd>
            </div>
          );
        })}
      </dl>
      <p className="trv-pg__small">Word for word, from the film’s subtitles{at != null ? <>, <a href={`${LINKS.film}#t=${at}s`} target="_blank" rel="noopener">from {clock(at)}</a></> : null}. {note ? line(note) : null}</p>
    </>
  );
}
