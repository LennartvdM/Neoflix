/**
 * Thread.jsx — sideways, along what runs through the pages (threads.js, THREADS.md).
 *
 * Down is the question one is reading about; sideways is a hospital, or a subject, on all the other pages it is on. Under a section that lies on a thread: its name, with what comes before and after it
 * (`Crosses`). Followed, the thread lies over the section, from one edge of the page to the other and further, with every place it comes (`Strand`): one sees where one is, and that there is more.
 */
import React, { useLayoutEffect, useRef } from 'react';
import { PLACES } from '../wider/content/places.js';
import { pageAddress } from './site.js';

/** A way to a stop: an ordinary address too, for a new tab. */
export function Stop({ stop, onGo, children, ...rest }) {
  const onClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onGo();
  };
  return <a href={pageAddress(stop.page)} onClick={onClick} {...rest}>{children}</a>;
}

/** Under a section: the threads that cross here. */
export function Crosses({ all, onGo }) {
  return (
    <nav className="trv-pg__crosses" aria-label="Also about this, on other pages">
      {all.map(({ thread, n }) => {
        const [was, next] = [thread.stops[n - 1], thread.stops[n + 1]];
        return (
          <div key={thread.id}>
            {was ? <Stop stop={was} onGo={() => onGo(thread, n - 1, -1)} className="was"><span>{PLACES[was.page].title}</span>{was.says}</Stop> : <span />}
            <i className={was ? undefined : 'ends'} />
            <button type="button" onClick={() => onGo(thread, n, 0)} title={`Everything about this: ${thread.stops.length} places`}>{thread.name}</button>
            <i className={next ? undefined : 'ends'} />
            {next ? <Stop stop={next} onGo={() => onGo(thread, n + 1, 1)} className="next"><span>{PLACES[next.page].title}</span>{next.says}</Stop> : <span />}
          </div>
        );
      })}
    </nav>
  );
}

/** Over a section: the whole thread, with this place in the middle of it. `came`: from which side one comes along it. */
export function Strand({ thread, n, came, pictureOf, onGo, onLeave }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const row = ref.current;
    const middle = (k) => { const el = row.children[k]; return el ? el.offsetLeft + el.offsetWidth / 2 - row.clientWidth / 2 : 0; };
    // It lay in the middle of the stop one comes from, and goes on to this one: the page changes, the thread goes through.
    row.scrollLeft = middle(n - came);
    if (!came) return undefined;
    const id = requestAnimationFrame(() => row.scrollTo({ left: middle(n), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    return () => cancelAnimationFrame(id);
  }, [thread.id, n]);
  return (
    <nav className="trv-pg__strand" id="thread" aria-label={`${thread.name}, on ${new Set(thread.stops.map((stop) => stop.page)).size} pages`}>
      <p><b>{thread.name}</b><span>{n + 1} of {thread.stops.length}</span><button type="button" onClick={onLeave}>Close</button></p>
      <ol ref={ref}>
        {thread.stops.map((stop, k) => (
          <li key={stop.page + stop.part} className={k === n ? 'is' : undefined}>
            <Stop stop={stop} onGo={() => onGo(thread, k, Math.sign(k - n))} aria-current={k === n ? 'location' : undefined}>
              <img src={pictureOf(stop.page)} alt="" loading="lazy" width="640" height="412" />
              <span>{PLACES[stop.page].title}</span>
              <b>{stop.says}</b>
            </Stop>
          </li>
        ))}
      </ol>
    </nav>
  );
}
