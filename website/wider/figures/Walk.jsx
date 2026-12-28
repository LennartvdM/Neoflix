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
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { paragraphs } from '../content/places.js';
import { beats } from './beats.js';

const bits = (text) => text.split(/(\{[\w-]+: [^}]+\})/).filter(Boolean).map((bit) => { const m = bit.match(/^\{([\w-]+): ([^}]+)\}$/); return m ? { is: m[1], words: m[2] } : bit; });
const named = (text) => bits(text).filter((b) => b.is).map((b) => b.is);
const [HANGS, WAIT] = [46, 0.62]; // px: how far under the top of the text the picture stays (figures.css); and from where on in it, of its height, somebody waits behind the text
const [ARRIVE, EACH] = [2100, 1900]; // ms: until those in the picture stand where they go, and how long each is pointed at

/**
 * The highlighter: soft patches that lie behind the text (the owner, 2026-12-28: "more subtle … sit behind the text … a bit more transparency and also its own subtle blur … fit more
 * comfortably with slight horizontal padding"). They are laid where the words are, one to a line, so the words themselves don't move for it.
 */
function Marker({ names, lit }) {
  const ref = useRef(null);
  const [places, setPlaces] = useState({});
  useLayoutEffect(() => {
    if (!lit || !names.includes(lit)) return;
    const stop = ref.current.parentNode; const from = stop.getBoundingClientRect();
    // (A word that comes twice in one stop is lit twice.)
    const boxes = [...stop.querySelectorAll('.nfg-says')].filter((el) => el.dataset.is === lit).flatMap((el) => [...el.getClientRects()]).filter((b) => b.width > 1);
    setPlaces((all) => ({ ...all, [lit]: boxes.map((b) => ({ left: b.left - from.left, top: b.top - from.top, width: b.width, height: b.height })) }));
  }, [lit, names]);
  return <span ref={ref} className="nfg-marker" aria-hidden="true">{names.map((name) => places[name]?.map((box, k) => <i key={`${name}${k}`} data-tone={name} className={lit === name ? 'on' : ''} style={box} />))}</span>;
}

/**
 * The room goes on under the text (the owner, 2026-12-28: "the background blur overlap doesn't work yet because the text and image are still separate and cleanly divided"). So the
 * picture is as wide as the page, the words stand in it, and there it is out of focus. This is what stands there; and whoever isn't needed yet waits there, near by and so
 * large and vague, and walks into focus when it's their turn (figures.css, `.gone` in a walk). Left of 0 in the pictures' own measure: nothing that one has to see is there.
 */
const Beyond = () => (
  <svg viewBox="0 0 560 400" className="nfg-walk__beyond" aria-hidden="true">
    <g className="window"><rect x="-318" y="26" width="168" height="150" rx="10" /><path d="M-234 26 V176 M-318 100 H-150" /></g>
  </svg>
);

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
  // From stop to stop (beats.js). Each comes to rest with its heading a little under the top of the picture, on a phone right under the picture; the first with the name of the part above it.
  useEffect(() => {
    const el = ref.current;
    const root = el.closest('.trv-pg__scroll');
    if (!root) return undefined;
    return beats(root, {
      rests: () => {
        const top = root.getBoundingClientRect().top - root.scrollTop;
        const picture = el.querySelector('.nfg-walk__picture');
        const low = el.getBoundingClientRect().width <= 640;
        const [above, high] = [low ? picture.offsetHeight + 6 : HANGS + 20, root.clientHeight];
        const name = el.closest('.nfg-part')?.querySelector('h2');
        return [...el.querySelectorAll('.nfg-walk__stop')].map((stop, n) => {
          const box = stop.getBoundingClientRect();
          const text = stop.lastElementChild.getBoundingClientRect().bottom - box.top;
          const y = n || !name ? box.top - top - above : Math.min(box.top - top - above, name.getBoundingClientRect().top - top - 34);
          return { y, long: Math.max(0, box.top - top + text + 26 - high - y) };
        });
      },
    });
  }, []);
  // Where the text runs on over who waits behind it, they are further out of focus (figures.css, `.over`).
  useLayoutEffect(() => {
    const el = ref.current;
    const looks = () => {
      const picture = el.querySelector('.nfg-walk__picture > div').offsetHeight;
      el.querySelectorAll('.nfg-walk__stop').forEach((stop, n) => { if (n === at) el.classList.toggle('over', stop.lastElementChild.offsetTop + stop.lastElementChild.offsetHeight + 20 > picture * WAIT); });
    };
    looks();
    const sizes = new ResizeObserver(looks);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [at]);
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
            <Marker names={named(stop.text)} lit={n === at ? lit : null} />
            <h3>{stop.at}</h3>
            {paragraphs(stop.text).map((p) => (
              <p key={p}>{bits(p).map((b, k) => (b.is
                ? <span key={k} role="button" tabIndex={0} className={`nfg-says${n === at && lit === b.is ? ' lit' : ''}`} data-is={b.is} onPointerEnter={() => n === at && setOwn(b.is)} onPointerLeave={() => setOwn(null)} onFocus={() => n === at && setOwn(b.is)} onBlur={() => setOwn(null)} onClick={() => { setAt(n); setOwn(b.is); }}>{b.words}</span>
                : <React.Fragment key={k}>{line(b)}</React.Fragment>))}</p>
            ))}
          </div>
        ))}
      </div>
      <div className="nfg-walk__picture"><div onPointerOver={over} onPointerLeave={() => setOwn(null)}><Beyond /><Picture at={at} lit={lit} /><i className="nfg-walk__soft" /></div></div>
    </div>
  );
}
