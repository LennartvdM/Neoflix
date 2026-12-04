import React from 'react';
import { STORY } from './places.js';
import { cellOf } from './world.js';

/**
 * The story before the questions: why anyone would want this at all.
 *
 * It is said to the one who is good at the work, and it has one object:
 * a dark card, the same dark object the map uses for "where you are".
 * Here it is their own practice, shut: a black box.
 *
 *   1  The box alone. What you do well, you do without thinking.
 *   2  Those beside you come up round it. Each looks at it along a
 *      track that stops at its wall, in a dot: the map's sign for
 *      "nobody has said". They see that it goes well. Not how.
 *   3  The box comes apart along its seams (inside = what it is made
 *      of), a film moment slides out from under it (under = what it
 *      rests on), and the tracks turn the blue of a way that was
 *      walked. On film, they see how. So do you.
 *
 * So the story is also where the map's language is learned: dark is
 * where you are, staying opens it, under it is the evidence. The fourth
 * sentence is the call itself (Console in Travelling.jsx).
 *
 * Everything here is placed in stage coordinates (1440×900). The words
 * are STORY in places.js.
 */
const BOX = { x: 710, y: 250, w: 540, h: 320 };
const BESIDE = { w: 206, h: 92, at: [{ x: 600, y: 96 }, { x: 1196, y: 112 }, { x: 624, y: 664 }] };
// The film moment, tucked under the box's lower right corner, low
// enough that its own words clear the box.
const FILM = { x: BOX.x + BOX.w - 120, y: BOX.y + BOX.h - 64, w: 270, h: 236 };

// One line of sight: from someone beside you to the wall of the box,
// bowed a little like every track on the map.
function sight(from, k) {
  const a = { x: from.x + BESIDE.w / 2, y: from.y + BESIDE.h / 2 };
  const c = { x: BOX.x + BOX.w / 2, y: BOX.y + BOX.h / 2 };
  const dx = c.x - a.x;
  const dy = c.y - a.y;
  const len = Math.hypot(dx, dy);
  // How far along the line the wall is, less a little so the dot sits just off it.
  const wall = 1 - Math.min(BOX.w / 2 / Math.abs(dx || 1), BOX.h / 2 / Math.abs(dy || 1)) - 16 / len;
  const end = { x: a.x + dx * wall, y: a.y + dy * wall };
  const bow = (k % 2 ? -1 : 1) * 0.14;
  const mid = { x: (a.x + end.x) / 2 - (end.y - a.y) * bow, y: (a.y + end.y) / 2 + (end.x - a.x) * bow };
  // The last stretch, through the wall: drawn only once the box is open.
  const in_ = { x: end.x + (dx / len) * 60, y: end.y + (dy / len) * 60 };
  return { d: `M${a.x} ${a.y} Q${mid.x} ${mid.y} ${end.x} ${end.y}`, through: `M${end.x} ${end.y} L${in_.x} ${in_.y}`, end };
}
const SIGHTS = BESIDE.at.map(sight);

export default function Story({ beat, shown, onBeat, onDone }) {
  const { beats, box, beside, proof } = STORY;
  const open = beat >= 2;
  const cell = cellOf(proof.q, proof.u);
  const last = beat === beats.length - 1;
  return (
    <section
      className={`trv-story${shown ? '' : ' is-over'}`}
      data-beat={beat}
      aria-label="Why record care at all"
      inert={shown ? undefined : ''}
    >
      <p className="trv-story__brand">
        <svg viewBox="0 0 44 8" aria-hidden="true">
          {[4, 16, 28, 40].map((cx, i) => (
            <circle key={cx} cx={cx} cy="4" r="3.4" opacity={1 - i * 0.18} />
          ))}
        </svg>
        Neoflix
      </p>
      <button type="button" className="trv-story__skip" onClick={onDone}>
        Skip to the questions
      </button>

      <div className="trv-story__lines">
        {beats.map((b, i) => (
          <p
            key={b.id}
            className={`trv-story__line${i === beat ? ' on' : i < beat ? ' was' : ''}`}
            aria-hidden={i === beat ? undefined : 'true'}
          >
            <span className="trv-story__tag">{b.tag}</span>
            {b.line}
            {b.turn ? <em>{b.turn}</em> : null}
          </p>
        ))}
      </div>

      <svg className="trv-story__sights" width="1440" height="900" aria-hidden="true">
        {SIGHTS.map((s, i) => (
          <g key={s.d} style={{ '--d': `${0.25 + i * 0.14}s` }}>
            <path d={s.d} />
            <path className="through" d={s.through} />
            <circle cx={s.end.x} cy={s.end.y} r="9" />
          </g>
        ))}
      </svg>
      {beside.map(({ who, tie }, i) => (
        <div
          key={who}
          className="trv-story__beside"
          style={{ left: BESIDE.at[i].x, top: BESIDE.at[i].y, width: BESIDE.w, height: BESIDE.h, '--d': `${0.1 + i * 0.14}s` }}
        >
          <span className="trv-story__tag">{tie}</span>
          <b>{who}</b>
        </div>
      ))}

      {open && cell?.film ? (
        <div
          className="trv-sat film trv-story__film"
          style={{
            left: FILM.x,
            top: FILM.y,
            width: FILM.w,
            height: FILM.h,
            backgroundImage: `url(${import.meta.env.BASE_URL}videos/session/${cell.film.frame}.webp)`,
          }}
        >
          <span className="trv-st__tag">On film · {cell.film.at}</span>
          <span className="trv-sat__who">{cell.film.who}</span>
          <span className="trv-sat__line">{cell.film.line}</span>
        </div>
      ) : null}

      <div className="trv-story__box" style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }}>
        <span className="trv-story__who" aria-hidden="true">
          {box.who}
        </span>
        <span className="trv-story__tag">{box.tag}</span>
        <span className="trv-story__hd" key={open ? 'open' : 'shut'}>
          {open ? box.open : box.shut}
        </span>
        <span className="trv-story__inside">
          <span className="trv-story__parts">
            {box.inside.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </span>
        </span>
      </div>

      <div className="trv-story__on">
        <span className="trv-story__dots" role="group" aria-label="The story, in three">
          {beats.map((b, i) => (
            <button
              key={b.id}
              type="button"
              className={i === beat ? 'on' : undefined}
              aria-label={b.tag}
              aria-current={i === beat ? 'step' : undefined}
              onClick={() => onBeat(i)}
            />
          ))}
        </span>
        <button type="button" className="trv-story__next" onClick={() => (last ? onDone() : onBeat(beat + 1))}>
          {last ? 'Ask the units how' : 'Go on'}
          <i aria-hidden="true">↓</i>
        </button>
        <span className="trv-story__hint">or scroll down</span>
      </div>
    </section>
  );
}
