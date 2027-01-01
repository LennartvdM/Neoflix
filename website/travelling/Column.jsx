/**
 * Column.jsx — beside the text, under the film: where else on this site it is about what one is reading now.
 *
 * The owner, 2026-12-28: "right now the side bar is an index of the page, but that valuable real estate can be used for more pressing matters", and "dynamic context sensitive interfaces". So what stands
 * here goes along with the text: at another section, other ways on (threads.js). A thread's name opens the whole of it, down the column, with the place where one is; in the contents all of them are
 * there, as another way in. What is on the page itself is one line in the bar (`Parts`).
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { PLACES } from '../wider/content/places.js';
import { elsewhere } from './near.js';
import { THREADS } from './threads.js';
import Picture from './Picture.jsx';
import { Stop } from './Thread.jsx';
import { FilmAt } from './reel/Reel.jsx';
import { STRETCHES, clock, seenIn } from './reel/moments.js';

/** One way on: what it says there, and on which page. `still`: with the picture of that place. */
function Way({ stop, still, is, onGo, pictureOf }) {
  return (
    <Stop stop={stop} onGo={onGo} className={is ? 'is' : undefined} aria-current={is ? 'location' : undefined}>
      {still ? <Picture {...pictureOf(stop.page)} lazy={false} /> : null}
      <b>{stop.says}</b>
      <span>{PLACES[stop.page].title}</span>
    </Stop>
  );
}

/** A thread from beginning to end. `n`: the stop where one is, or null. */
function Whole({ thread, n, onGo, onLeave, pictureOf }) {
  const ref = useRef(null);
  const was = useRef(null);
  useLayoutEffect(() => {
    const list = ref.current;
    const el = n == null ? null : list.children[Math.max(0, n - 1)]; // (what came before it whole, above it)
    if (el) list.scrollTo({ top: el.offsetTop - 14, behavior: was.current === thread.id && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
    was.current = thread.id;
  }, [thread.id, n]);
  return (
    <nav className="trv-col__whole" aria-label={`${thread.name}, all of it`}>
      <header><h2>{thread.name}</h2><button type="button" onClick={onLeave} aria-label={`Close ${thread.name}`}>Close</button></header>
      <ol ref={ref} tabIndex={-1}>
        {thread.stops.map((stop, k) => <li key={stop.page + stop.part}><Way stop={stop} is={k === n} still={k === n} onGo={() => onGo(thread, k)} pictureOf={pictureOf} /></li>)}
      </ol>
    </nav>
  );
}

/** `slug`, `part`: the page and the section one is reading; `along`: { id } of the thread one follows; `n`: its stop there; `room`: px there are; `film`: the stretch of the session film that is playing (reel/moments.js), or -1. `onFollow(thread)`, `onGo(thread, n)`, `onLeave()`. */
export default function Column({ slug, part, film = -1, along, n, room, contents, pictureOf, onFollow, onGo, onLeave, onRead }) {
  const most = Math.max(1, Math.min(4, Math.floor((room - 150) / 78)));
  const { rows, hospitals } = useMemo(() => (contents ? { rows: [], hospitals: [] } : elsewhere(slug, part, most, room > 480 ? 1 : 2)), [contents, slug, part, most, room]);
  const seen = contents ? null : seenIn(slug, part);
  // Whole or not at all: what doesn't fit goes, from the last one on; the first stays, without its picture if need be.
  const near = useRef(null);
  useLayoutEffect(() => {
    const el = near.current;
    if (!el) return;
    const [ways, all] = [[...el.querySelectorAll('a')], [...el.querySelectorAll('a, section, img')]];
    all.forEach((x) => { x.hidden = false; });
    const over = () => el.scrollHeight > el.clientHeight + 1;
    while (over() && ways.length > 1) {
      const last = ways.pop();
      last.hidden = true;
      if (!last.parentNode.querySelector('a:not([hidden])')) last.parentNode.hidden = true;
    }
    if (over()) el.querySelector('img')?.setAttribute('hidden', '');
  });
  // While the real film plays, whatever one is reading: what it is about there, on these pages.
  if (film >= 0) {
    const { says, about } = STRETCHES[film];
    return (
      <nav className="trv-col__near film" aria-label="What the film is about here">
        <h2 role="presentation">{says}</h2>
        <section>{about.map((stop, n) => <Way key={stop.page + stop.part} stop={stop} still={!n && room > 400} is={stop.page === slug && stop.part === part} onGo={() => onRead(stop)} pictureOf={pictureOf} />)}</section>
      </nav>
    );
  }
  if (along) return <Whole key={along.id} thread={along} n={n} onGo={onGo} onLeave={onLeave} pictureOf={pictureOf} />;
  if (contents) {
    return (
      <nav className="trv-col__all" aria-label="By hospital, or by subject">
        {[['By hospital', true], ['By subject', false]].map(([name, units]) => (
          <section key={name}>
            <h2>{name}</h2>
            {THREADS.filter((thread) => (thread.unit != null) === units).map((thread) => <button key={thread.id} type="button" data-peek={`/threads/${thread.id}`} onClick={() => onFollow(thread)}>{thread.name}<i>{thread.stops.length}</i></button>)}
          </section>
        ))}
      </nav>
    );
  }
  return (
    <nav className="trv-col__near" ref={near} aria-label="More about this, on other pages">
      <h2 role="presentation">More about this</h2>{/* (the column comes before the text: a heading here would stand above the page's own title) */}
      {seen ? <section key="film"><FilmAt at={seen.at} to={seen.to} className="trv-col__film"><b>{seen.says}</b><span>In the film of a session, {clock(seen.at)}</span></FilmAt></section> : null}
      {/* (The same way on stays where it is when the section changes; what is new comes in.) */}
      {rows.map(({ thread, stops }, k) => (
        <section key={thread.id}>
          <button type="button" data-peek={`/threads/${thread.id}`} onClick={() => onFollow(thread)}>{thread.name}</button>
          {stops.map((stop, i) => <Way key={stop.page + stop.part} stop={stop} still={!k && !i && room > 400} onGo={() => onGo(thread, stop.n)} pictureOf={pictureOf} />)}
        </section>
      ))}
      {hospitals.length ? <p>By hospital: {hospitals.map((thread) => <button key={thread.id} type="button" data-peek={`/threads/${thread.id}`} onClick={() => onFollow(thread)}>{thread.name}</button>)}</p> : null}
    </nav>
  );
}
