/**
 * along.jsx — half an hour, from beginning to end (What does a session look like?): one long picture. It goes by while one scrolls down, from the door on the left to the
 * door on the right, with the half hour under it, and the words stand in it. What was really said in the film stands where it could come in such a half hour; the film is
 * edited, so where exactly is ours. The words are `tells` in wider/content/more.js, and `said` there is word for word from the subtitles (scripts/wider-more.mjs).
 *
 * On paper, on a phone, and for whoever wants less motion, it is cut into its pieces, one under the other.
 */
import React, { useEffect, useRef, useState } from 'react';
import { paragraphs } from '../content/places.js';
import { FilmAt, Said, endOf } from '../../travelling/reel/Reel.jsx';
import { clock } from '../../travelling/reel/moments.js';
import { Person } from './people';
import { Folk, Says, Screen } from './props';
import { edge, real } from './filmed.js';

const [H, FRONT, BACK] = [206, 194, 142];
/** Everybody is set down over the whole width and drawn closer to the middle, so that they can be larger: no small people low in a lot of white (the owner, 2026-12-28). */
const close = (x) => 310 + (x - 310) * 0.76;
const p = (as, x, y, look, is) => ({ as, x, y, look, is });
/** Who sits there when somebody talks: they look at whoever it is about. */
const behind = (look) => [p('nurse', 236, BACK, look), p('doctor', 300, BACK, look), p('other', 364, BACK, look), p('nurse', 428, BACK, look)];
const SCENES = [
  { people: [p('nurse', 272, FRONT, 60), p('doctor', 344, FRONT, 60), p('chair', 424, FRONT, 60)], back: <g transform="translate(162 100)"><Screen x={0} y={0} /></g> },
  { people: [p('chair', 84, FRONT, 300, 'says'), ...[250, 322, 394, 466, 538].map((x, k) => p(['doctor', 'nurse', 'nurse', 'doctor', 'nurse'][k], x, k % 2 ? BACK + 8 : FRONT, 84))] },
  { back: <g className="watched" transform="translate(310 52) scale(2)"><Screen x={0} y={0} /></g>, turned: ['chair', 'doctor', 'nurse', 'nurse', 'doctor', 'nurse', 'other'] },
  { people: [...behind(560), p('other', 96, FRONT, 520, 'says'), p('doctor', 524, FRONT, 96, 'says')] },
  // One thing large: the bend in the catheter they are talking about.
  { back: <g className="watched" transform="translate(310 150) scale(0.84) translate(-310 -148)"><rect x="196" y="6" width="228" height="142" rx="12" fill="var(--c-wash-light)" /><g className="nfg-film"><rect x="196" y="6" width="228" height="142" rx="12" className="screen" style={{ fill: real('wall') }} /><path d="M196 40 C262 40 268 44 300 62 C330 79 322 108 352 118" className="tube" style={{ stroke: edge('nurse', 0.8) }} /><path d="M352 118 C372 124 396 122 424 122" className="tube thin" style={{ stroke: edge('nurse', 0.8) }} /></g><circle cx="318" cy="84" r="30" className="ring" /></g>, people: [p('chair', 60, FRONT, 300, 'says'), p('other', 146, FRONT, 520, 'says'), p('doctor', 540, FRONT, 146, 'says')] },
  { people: [...behind(96), p('nurse', 96, FRONT, 520, 'says'), p('doctor', 524, FRONT, 96, 'says')] },
  { people: [p('nurse', 136, FRONT, 480, 'one'), p('chair', 292, FRONT, 136, 'says'), p('doctor', 470, FRONT, 292), p('nurse', 400, BACK, 136), p('other', 548, BACK, 136)], says: [[136, 'told'], [292, 'ask']] },
  { back: <g transform="translate(232 88)"><rect x="-42" y="-54" width="84" height="108" rx="8" fill="#fff" stroke="var(--c-pen)" strokeWidth="1.8" />{[[-28, 'var(--c-nurse)'], [0, 'var(--c-doctor)'], [28, 'var(--c-nurse)']].map(([y, c]) => <g key={y}><circle cx="-24" cy={y} r="7" fill={c} /><path d={`M-8 ${y} H26`} stroke="var(--c-pen-soft)" strokeWidth="5" strokeLinecap="round" /></g>)}</g>, people: [p('chair', 104, FRONT, 330, 'says'), p('nurse', 330, FRONT, 104, 'takes'), p('doctor', 404, FRONT, 104), p('nurse', 478, BACK + 20, 620), p('doctor', 552, FRONT, 700)], says: [[330, 'yes']] },
  { back: <g transform="translate(372 96)"><Screen x={0} y={0} /></g>, people: [p('nurse', 232, FRONT, 390, 'says')] },
];
const SIDE = { Ruben: 'right' };

export function Along({ part, line }) {
  const { tells } = part;
  const ref = useRef(null);
  const strip = useRef(null);
  const [at, setAt] = useState(0);
  const [high, setHigh] = useState(null);
  useEffect(() => {
    const all = ref.current; const track = strip.current; const frame = track.parentNode;
    const scroll = all.closest('.pk-mini') ? null : all.closest('.trv-pg__scroll'); // (in a peek it stands still: Walk.jsx, `pageOf`)
    if (!scroll || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let far = 0; let due = 0;
    const go = () => {
      due = 0;
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      const gone = Math.max(0, Math.min(far, scroll.getBoundingClientRect().top + top - all.getBoundingClientRect().top));
      track.style.transform = `translate3d(${-gone}px, 0, 0)`;
      const piece = track.scrollWidth / tells.length;
      const middle = gone + frame.clientWidth * (far ? 0.3 + 0.4 * (gone / far) : 0.5); // (what one reads goes from left to right in the window as one goes along)
      track.style.setProperty('--gone', Math.max(0, Math.min(1, (middle / piece - 1) / (tells.length - 2))));
      setAt(Math.min(tells.length - 1, Math.floor(middle / piece)));
    };
    const soon = () => { due ||= requestAnimationFrame(go); };
    const size = () => { far = Math.max(0, track.scrollWidth - frame.clientWidth); setHigh(frame.offsetHeight + far); soon(); };
    const sizes = new ResizeObserver(size);
    sizes.observe(frame); sizes.observe(track);
    scroll.addEventListener('scroll', soon, { passive: true });
    return () => { sizes.disconnect(); scroll.removeEventListener('scroll', soon); cancelAnimationFrame(due); };
  }, [tells]);
  // A link in a piece that isn't in sight, reached with the keyboard: go there.
  const into = (event) => {
    const piece = event.target.closest('.nfg-along__piece'); const frame = strip.current.parentNode;
    const box = piece.getBoundingClientRect(); const seen = frame.getBoundingClientRect();
    if (event.target.matches(':focus-visible') && (box.left < seen.left - 20 || box.right > seen.right + 20)) ref.current.closest('.trv-pg__scroll')?.scrollBy({ top: box.left - seen.left - 20 });
  };
  return (
    <div ref={ref} className="nfg-along" style={high ? { height: high } : undefined}>
      <div className="nfg-along__frame">
        <div ref={strip} className="nfg-along__strip" onFocus={into}>
          {tells.map((stop, n) => {
            const { people = [], back, turned, says = [] } = SCENES[n] || {};
            const out = n === 0 || n === tells.length - 1;
            return (
              <div key={stop.at} className={`nfg-along__piece${out ? ' out' : ''}${n === at ? ' on' : ''}`}>
                <h3>{stop.at}{stop.from != null ? <FilmAt at={stop.from}>in the film, from {clock(stop.from)}</FilmAt> : null}</h3>
                {paragraphs(stop.text).map((text) => <p key={text}>{line(text)}</p>)}
                {stop.said ? (
                  <dl>
                    {stop.said.map(({ who, text }, k) => <div key={text} className={`${SIDE[who] || 'left'}${stop.said[k - 1]?.who === who ? ' again' : ''}`}><dt>{who}</dt><dd><Said text={text} to={endOf(stop.said)} /></dd></div>)}
                  </dl>
                ) : null}
                <svg viewBox={`74 42 472 ${H - 42}`} className={`nfg-room nfg-has${turned ? ' tall' : ''}`} aria-hidden="true">
                  {back}
                  {turned?.map((as, k) => <Person key={k} x={close(100 + k * 70)} y={FRONT} as={as === 'chair' ? 'guide' : as} turned />)}
                  {[...people].map((who, k) => ({ who, k })).sort((a, b) => a.who.y - b.who.y).map(({ who, k }) => <Folk key={k} k={k} p={{ ...who, x: close(who.x), look: close(who.look) }} at={0} lit={n === at && who.is ? who.is : null} />)}
                  {says.map(([x, what]) => <Says key={x} x={close(x)} y={FRONT} says={what} />)}
                </svg>
              </div>
            );
          })}
          <div className="nfg-along__time" style={{ '--of': tells.length }} aria-hidden="true"><i />{[0, 5, 10, 15, 20, 25, 30].map((m) => <span key={m} style={{ left: `${(m / 30) * 100}%` }}>{m === 30 ? '30 min' : m}</span>)}</div>
        </div>
      </div>
    </div>
  );
}
