/**
 * Thread.jsx — sideways, along what runs through the pages (threads.js, THREADS.md).
 *
 * Down is the question one is reading about; sideways is a hospital, or a subject, on all the other pages it is on. Under a section: where else it is about this
 * (`Crosses`). Followed, the thread lies over the section, from one edge of the page to the other and further, with every place it comes (`Strand`): one sees where one is, and that there is more.
 */
import React, { useLayoutEffect, useRef } from 'react';
import { PLACES } from '../wider/content/places.js';
import { ORDER, partAddress } from './site.js';
import { elsewhere } from './near.js';
import { THREADS } from './threads.js';
import Picture from './Picture.jsx';

/** A way to a stop: an ordinary address too, for a new tab. */
export function Stop({ stop, onGo, children, ...rest }) {
  const onClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onGo();
  };
  return <a href={partAddress(stop.page, stop.part)} data-peek={`/questions/${stop.page}#${stop.part}`} onClick={onClick} {...rest}>{children}</a>;
}

/** Under a section: where else it is about this, chosen as in the column (`elsewhere`), fewer of them. `but`: the thread that lies over it already. */
export function Crosses({ slug, part, but, onGo }) {
  const { rows, hospitals } = elsewhere(slug, part, 2, 1);
  const [some, names] = [rows.filter(({ thread }) => thread !== but), hospitals.filter((thread) => thread !== but)];
  const at = (thread) => thread.stops.findIndex((stop) => stop.page === slug && stop.part === part);
  if (!some.length && !names.length) return null;
  return (
    <nav className="trv-pg__crosses" aria-label="More about this, on other pages">
      {some.map(({ thread, stops }) => (
        <section key={thread.id}>
          <button type="button" onClick={() => onGo(thread, at(thread), 0)} title="Everything about this">{thread.name}</button>
          {stops.map((stop) => <Stop key={stop.page + stop.part} stop={stop} onGo={() => onGo(thread, stop.n, ORDER.indexOf(stop.page) > ORDER.indexOf(slug) ? 1 : -1)}><b>{stop.says}</b><span>{PLACES[stop.page].title}</span></Stop>)}
        </section>
      ))}
      {names.length ? <p>By hospital: {names.map((thread) => <button key={thread.id} type="button" onClick={() => onGo(thread, at(thread), 0)}>{thread.name}</button>)}</p> : null}
    </nav>
  );
}

/** In the contents: all of them, to choose one, that then lies under it (`Strand`). `onFollow(thread or null)`. */
export function Threads({ along, pictureOf, onFollow, onGo }) {
  return (
    <section className="trv-pg__threads" aria-label="By hospital, or by subject">
      {[['By hospital', true], ['By subject', false]].map(([name, units]) => (
        <React.Fragment key={name}>
          <h2>{name}</h2>
          <p>{THREADS.filter((thread) => (thread.unit != null) === units).map((thread) => <button key={thread.id} type="button" aria-pressed={thread === along} onClick={() => onFollow(thread === along ? null : thread)}>{thread.name}</button>)}</p>
          {along && (along.unit != null) === units ? <Strand thread={along} n={null} came={0} pictureOf={pictureOf} onGo={onGo} onLeave={() => onFollow(null)} /> : null}
        </React.Fragment>
      ))}
    </section>
  );
}

/** Over a section: the whole thread, with this place in the middle of it (`n` null: in the contents, where one is on none of them). `came`: from which side one comes along it. */
export function Strand({ thread, n, came, pictureOf, onGo, onLeave }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const row = ref.current;
    const middle = (k) => { const el = row.children[k]; return el ? el.offsetLeft + el.offsetWidth / 2 - row.clientWidth / 2 : 0; };
    if (n == null) { row.scrollLeft = 0; return undefined; }
    // It lay in the middle of the stop one comes from, and goes on to this one: the page changes, the thread goes through.
    row.scrollLeft = middle(n - came);
    if (!came) return undefined;
    const id = requestAnimationFrame(() => row.scrollTo({ left: middle(n), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    return () => cancelAnimationFrame(id);
  }, [thread.id, n]);
  return (
    <nav className="trv-pg__strand" id="thread" aria-label={`${thread.name}, on ${new Set(thread.stops.map((stop) => stop.page)).size} pages`}>
      <p><b>{thread.name}</b><span>{n == null ? `${thread.stops.length} places` : `${n + 1} of ${thread.stops.length}`}</span><button type="button" onClick={onLeave}>Close</button></p>
      <ol ref={ref}>
        {thread.stops.map((stop, k) => (
          <li key={stop.page + stop.part} className={k === n ? 'is' : undefined}>
            <Stop stop={stop} onGo={() => onGo(thread, k, n == null ? 1 : Math.sign(k - n))} aria-current={k === n ? 'location' : undefined}>
              <Picture {...pictureOf(stop.page)} />
              <span>{PLACES[stop.page].title}</span>
              <b>{stop.says}</b>
            </Stop>
          </li>
        ))}
      </ol>
    </nav>
  );
}
