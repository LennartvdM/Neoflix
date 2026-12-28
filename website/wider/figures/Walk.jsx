/**
 * Walk.jsx — reading along with a picture. The text goes by; the picture beside it stays, and does what the text is at. Neither can do without the other:
 * the text says everything there is to say, and the picture shows it while one reads.
 *
 * The words are the part's own, in wider/content/more.js: `tells: [{ at, text }]`, one paragraph (or a few) per stop. In them
 *   {nurse: one nurse}   points: these words light up what is called `nurse` in the picture, and the other way round.
 * One thing at a time, and slowly (the owner, 2026-12-28: “Medical professionals are overwhelmed as it is … Slow and steady”): a stop says one thing, the next one isn't in
 * sight yet, and the last is about the reader's own ward.
 *
 * The picture is a component that gets { at: which stop, lit: what is pointed at, point(name) }; everything in it that can be pointed at has data-is="name".
 * On arriving at a stop its words are gone through once, one after the other, so that one sees what belongs to what.
 */
import React, { useEffect, useRef, useState } from 'react';
import { paragraphs } from '../content/places.js';

const bits = (text) => text.split(/(\{[\w-]+: [^}]+\})/).filter(Boolean).map((bit) => { const m = bit.match(/^\{([\w-]+): ([^}]+)\}$/); return m ? { is: m[1], words: m[2] } : bit; });
const named = (text) => bits(text).filter((b) => b.is).map((b) => b.is);
const [ARRIVE, EACH] = [2100, 1900]; // ms: until those in the picture stand where they go, and how long each is pointed at

export default function Walk({ stops, line, Picture }) {
  const ref = useRef(null);
  const [at, setAt] = useState(0);
  const [led, setLed] = useState(null); // what the text is pointing at of its own accord
  const [own, setOwn] = useState(null); // what the reader points at
  const [seen, setSeen] = useState(false);
  const lit = own || led;
  // Which stop one is at: the one a little below the middle of what shows of the text.
  useEffect(() => {
    const all = [...ref.current.querySelectorAll('.nfg-walk__stop')];
    const root = ref.current.closest('.trv-pg__scroll');
    // (On a phone the picture is above the text and covers the upper part of it: there one reads lower down.)
    const low = ref.current.getBoundingClientRect().width <= 640;
    const looks = new IntersectionObserver((them) => them.forEach((it) => { if (it.isIntersecting) { setAt(all.indexOf(it.target)); setSeen(true); } }), { root, rootMargin: low ? '-78% 0px -21% 0px' : '-58% 0px -41% 0px' });
    all.forEach((el) => looks.observe(el));
    return () => looks.disconnect();
  }, []);
  useEffect(() => {
    setOwn(null);
    if (!seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const names = named(stops[at].text);
    const timers = names.map((name, n) => setTimeout(() => setLed(name), ARRIVE + n * EACH));
    timers.push(setTimeout(() => setLed(null), ARRIVE + names.length * EACH));
    return () => { timers.forEach(clearTimeout); setLed(null); };
  }, [at, seen, stops]);
  const over = (event) => setOwn(event.target.closest?.('[data-is]')?.dataset.is || null);
  return (
    <div ref={ref} className="nfg-walk">
      <div className="nfg-walk__text">
        {stops.map((stop, n) => (
          <div key={stop.at} className={`nfg-walk__stop${n === at ? ' on' : ''}`}>
            <h3>{stop.at}</h3>
            {paragraphs(stop.text).map((p) => (
              <p key={p}>{bits(p).map((b, k) => (b.is
                ? <span key={k} role="button" tabIndex={0} className={`nfg-says${n === at && lit === b.is ? ' lit' : ''}`} data-is={b.is} onPointerEnter={() => n === at && setOwn(b.is)} onPointerLeave={() => setOwn(null)} onFocus={() => n === at && setOwn(b.is)} onBlur={() => setOwn(null)} onClick={() => { setAt(n); setOwn(b.is); }}>{b.words}</span>
                : <React.Fragment key={k}>{line(b)}</React.Fragment>))}</p>
            ))}
          </div>
        ))}
      </div>
      <div className="nfg-walk__picture"><div onPointerOver={over} onPointerLeave={() => setOwn(null)}><Picture at={at} lit={lit} /></div></div>
    </div>
  );
}
