/**
 * Walk.jsx — the scrollytell: reading along with a picture. The text goes by; the picture beside it stays, and does what the text is at. Neither can do without the other:
 * the text says everything there is to say, and the picture shows it while one reads.
 *
 * The words are the part's own, in wider/content/more.js: `tells: [{ at, text }]`, one paragraph (or a few) per stop. In them
 *   {nurse: one nurse}   points: these words light up what is called `nurse` in the picture, and the other way round.
 * One thing at a time, and slowly (the owner, 2026-12-28: “Medical professionals are overwhelmed as it is … Slow and steady”): a stop says one thing, the next one isn't in
 * sight yet, and the last is about the reader's own ward.
 *
 * The picture is a component that gets { at: which stop, lit: what is pointed at, point(name) }; everything in it that can be pointed at has data-is="name".
 * At every stop the picture is on the other side (the owner, 2026-12-28: "this is where you can switch images as well, the image will have to travel horizontally for the next text to move into the new
 * position first"): it sets off at once, and the next words come up where it was. They stand halfway up the picture ("the text isn't vertically centered on the image").
 * On arriving at a stop its words are gone through once, one after the other, so that one sees what belongs to what.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { paragraphs } from '../content/places.js';
import { beats } from './beats.js';

const bits = (text) => text.split(/(\{[\w-]+: [^}]+\})/).filter(Boolean).map((bit) => { const m = bit.match(/^\{([\w-]+): ([^}]+)\}$/); return m ? { is: m[1], words: m[2] } : bit; });
const named = (text) => bits(text).filter((b) => b.is).map((b) => b.is);
const [HANGS, WAIT] = [46, 0.62]; // px: the picture stays at least so far under the top of the text; and from where on in it, of its height, somebody waits behind the text
const [LOWER, APART, HEAD] = [0.42, 0.82, 22]; // of the room there is above and under the picture, so much is above; from stop to stop, of the window; px over a text that is higher than the picture
const TURNS = 620; // ms: the picture to the other side (figures.css)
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
 * large and vague, and walks into focus when it's their turn (figures.css, `.gone` in a walk). Left of 0 and right of 560 in the pictures' own measure: nothing that one has to see is there.
 */
const Beyond = () => (
  <svg viewBox="0 0 560 400" className="nfg-walk__beyond" aria-hidden="true">
    {['', 'translate(560 0) scale(-1 1)'].map((side) => <g key={side} transform={side || undefined}><g className="window"><rect x="-318" y="26" width="168" height="150" rx="10" /><path d="M-234 26 V176 M-318 100 H-150" /></g></g>)}
  </svg>
);

/** Is it being printed? Then the page has to be whole at once: the browser takes it as it is when this event is over. */
function usePaper() {
  const [paper, setPaper] = useState(false);
  useEffect(() => {
    const [on, off] = [true, false].map((yes) => () => flushSync(() => setPaper(yes)));
    window.addEventListener('beforeprint', on);
    window.addEventListener('afterprint', off);
    return () => { window.removeEventListener('beforeprint', on); window.removeEventListener('afterprint', off); };
  }, []);
  return paper;
}

export default function Walk({ stops, line, Picture }) {
  const ref = useRef(null);
  const [at, setAt] = useState(0);
  const [led, setLed] = useState(null); // what the text is pointing at of its own accord
  const [own, setOwn] = useState(null); // what the reader points at
  const [seen, setSeen] = useState(false);
  const lit = own || led;
  const paper = usePaper(); // then every stop has the picture beside it, as it is there
  const [first, setFirst] = useState(false); // on which side the picture begins: left? (Page.jsx, `LEFT`)
  const [turns, setTurns] = useState(false); // it is on its way to the other
  const now = useRef(0);
  const arrives = (n) => {
    if (n === now.current) return;
    now.current = n;
    setAt(n);
    setTurns(true);
  };
  useEffect(() => { if (!turns) return undefined; const timer = setTimeout(() => setTurns(false), TURNS); return () => clearTimeout(timer); }, [at, turns]);
  useLayoutEffect(() => setFirst(!!ref.current.closest('.nfg-part.left')), []);
  const left = (n) => (n % 2 ? !first : first);
  // How high the picture is, where it stays, and how far the stops are apart: so that no two texts are in sight.
  useLayoutEffect(() => {
    const el = ref.current;
    const root = el.closest('.trv-pg__scroll');
    if (!root) return undefined;
    const measures = () => {
      const [high, h] = [root.clientHeight, el.querySelector('.nfg-walk__picture > div').offsetHeight];
      if (!high || !h) return;
      el.style.setProperty('--high', `${h}px`);
      el.style.setProperty('--hangs', `${Math.round(Math.max(HANGS, (high - h) * LOWER))}px`);
      el.style.setProperty('--apart', `${Math.round(Math.max(60, high * APART - h))}px`);
    };
    measures();
    const sizes = new ResizeObserver(measures);
    sizes.observe(root);
    sizes.observe(el.querySelector('.nfg-walk__picture > div'));
    return () => sizes.disconnect();
  }, []);
  // Which stop one is at, however one got there: the one a little below the middle of what shows of the text.
  useEffect(() => {
    const all = [...ref.current.querySelectorAll('.nfg-walk__stop')];
    const root = ref.current.closest('.trv-pg__scroll');
    // (On a phone the picture is above the text and covers the upper part of it: there one reads lower down.)
    const low = ref.current.getBoundingClientRect().width <= 640;
    const looks = new IntersectionObserver((them) => them.forEach((it) => { if (it.isIntersecting) { arrives(all.indexOf(it.target)); setSeen(true); } }), { root, rootMargin: low ? '-78% 0px -21% 0px' : '-58% 0px -41% 0px' });
    all.forEach((el) => looks.observe(el));
    return () => looks.disconnect();
  }, []);
  // From stop to stop (beats.js). Each comes to rest halfway up the picture, on a phone right under it; the first with the name of the part above it.
  useEffect(() => {
    const el = ref.current;
    const root = el.closest('.trv-pg__scroll');
    if (!root) return undefined;
    return beats(root, {
      goes: (n) => { arrives(n); setSeen(true); },
      rests: () => {
        const top = root.getBoundingClientRect().top - root.scrollTop;
        const picture = el.querySelector('.nfg-walk__picture');
        const low = el.getBoundingClientRect().width <= 640;
        const high = root.clientHeight;
        const middle = low ? 0 : parseFloat(getComputedStyle(picture.firstElementChild).top) + picture.firstElementChild.offsetHeight / 2;
        const name = el.closest('.nfg-part')?.querySelector('h2');
        return [...el.querySelectorAll('.nfg-walk__stop')].map((stop, n) => {
          const [from, to] = [stop.querySelector('h3').getBoundingClientRect().top - top, stop.lastElementChild.getBoundingClientRect().bottom - top];
          let y = low ? from - picture.offsetHeight - 6 : Math.min((from + to) / 2 - middle, from - HEAD);
          if (!n && name) y = Math.min(y, name.getBoundingClientRect().top - top - 34);
          y = Math.max(0, Math.min(y, root.scrollHeight - high));
          return { y, long: Math.max(0, to + 26 - high - y) };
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
    <div ref={ref} className={`nfg-walk${left(at) ? ' left' : ''}${turns ? ' turns' : ''}`}>
      <div className="nfg-walk__text">
        {stops.map((stop, n) => (
          <div key={stop.at} className={`nfg-walk__stop${left(n) ? ' left' : ''}${n === at ? ' on' : ''}`}>
            <Marker names={named(stop.text)} lit={n === at ? lit : null} />
            {paper ? <div className="nfg-walk__still"><Picture at={n} lit={null} /></div> : null}
            <h3>{stop.at}</h3>
            {paragraphs(stop.text).map((p) => (
              <p key={p}>{bits(p).map((b, k) => (b.is
                ? <span key={k} role="button" tabIndex={0} className={`nfg-says${n === at && lit === b.is ? ' lit' : ''}`} data-is={b.is} onPointerEnter={() => n === at && setOwn(b.is)} onPointerLeave={() => setOwn(null)} onFocus={() => n === at && setOwn(b.is)} onBlur={() => setOwn(null)} onClick={() => { arrives(n); setOwn(b.is); }}>{b.words}</span>
                : <React.Fragment key={k}>{line(b)}</React.Fragment>))}</p>
            ))}
          </div>
        ))}
      </div>
      <div className="nfg-walk__picture"><div onPointerOver={over} onPointerLeave={() => setOwn(null)}><Beyond /><Picture at={at} lit={lit} /><i className="nfg-walk__soft" /><i className="nfg-walk__soft right" /></div></div>
    </div>
  );
}
