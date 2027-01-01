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
 * It is one panel, which stands still in the window with the picture and the words of one stop in it. Scrolling only says which stop. (The words used to scroll by, over a picture that stayed: wherever
 * one stopped between two stops, or made the window another size, they stood beside the panel. The owner, 2026-12-28, with three pictures of that: "it's all terrible".) Three ways to lay it out,
 * chosen in one place, `lays`, and figures.css goes by that (`data-lies`):
 *   beside  the words next to the picture, and at every stop the picture on the other side ("the image will have to travel horizontally for the next text to move into the new position first")
 *   under   a narrower page: the picture above, the words under it
 *   flow    a phone, or a window too low for a panel: there the words do scroll, under a picture that stays
 *           (on a phone a stop has all the room under the picture to itself, and its text comes a thought or two at a time: travelling/phone.js)
 * In a panel a camera (frame.js) has what is to be seen at a stop large, and in the middle of its own part of it.
 * On arriving at a stop its words are gone through once, one after the other, so that one sees what belongs to what.
 */
import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { paced } from '../../travelling/phone.js';
import { STAGE } from '../../travelling/world.js';
import { paragraphs } from '../content/places.js';
import { beats } from './beats.js';
import { Begins } from './where-it-begins.js';
import { frame, seen as shows } from './frame.js';
import { Told } from './told.js';

const bits = (text) => text.split(/(\{[\w-]+: [^}]+\})/).filter(Boolean).map((bit) => { const m = bit.match(/^\{([\w-]+): ([^}]+)\}$/); return m ? { is: m[1], words: m[2] } : bit; });
const named = (text) => bits(text).filter((b) => b.is).map((b) => b.is);
const [BESIDE, PANEL] = [660, 460]; // px wide: from here on beside each other, and from here on a panel at all
const [LEAST, MOST, ROOM, OVER] = [0.43, 0.5, 0.74, 28]; // beside: how high the panel is, of its width, at least and at most; at most so much of the window; px over and under the longest text
const [ABOVE, UNDER] = [0.62, [6, 30]]; // under: how high the picture is, of the width; px over and under the longest text
const [HANGS, LOWER, STEP, HEAD] = [16, 0.42, 0.45, 22]; // px: the panel stays at least so far under the top of the text; of the room round it, so much is above; how far one scrolls from stop to stop, of the window; px over a text (flow)
const TURNS = 620; // ms: the picture to the other side (figures.css)
const [ARRIVE, EACH] = [2100, 1900]; // ms: until those in the picture stand where they go, and how long each is pointed at

/**
 * The highlighter, in the turquoise of the nurse in the film (the owner, 2026-12-29: "the grey smudge doesn't work"; `--highlighter`, page.css): strokes over the words, whose ink goes through them (`multiply`, the owner the same evening). Before (the owner, 2026-12-28: "more subtle … sit behind the text … a bit more transparency and also its own subtle blur … fit more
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
  return <span ref={ref} className="nfg-marker" aria-hidden="true">{names.map((name) => places[name]?.map((box, k) => <i key={`${name}${k}`} className={lit === name ? 'on' : ''} style={box} />))}</span>;
}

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

const LOW = 520; // px: a window this low (one enlarged to 200%, a phone on its side) has no room for a picture that stays and words that go by: then every stop has its own, as on paper
const HORIZON = 244; // where the floor begins in a drawing 560 wide (props.jsx, `Room`)
// What there is to see at each stop of a picture, once measured.
const SEEN = new Map();

/** What the page scrolls in. None in a peek (travelling/peek): that is the picture by itself, and it stands still, also where the card hangs inside the page (in Framer). */
const pageOf = (el) => (el.closest('.pk-mini') ? null : el.closest('.trv-pg__scroll'));

export default function Walk({ stops, line, Picture }) {
  const ref = useRef(null);
  const told = useContext(Told); // what the picture shows at every stop, in words (alt.js)
  const [at, setAt] = useState(Math.min(useContext(Begins), stops.length - 1));
  const [led, setLed] = useState(null); // what the text is pointing at of its own accord
  const [own, setOwn] = useState(null); // what the reader points at
  const [seen, setSeen] = useState(false);
  const lit = own || led;
  const [low, setLow] = useState(false);
  const paper = usePaper() || low; // then every stop has the picture beside it, as it is there
  const [first, setFirst] = useState(false); // on which side the picture begins: left? (Page.jsx, `LEFT`)
  const [turns, setTurns] = useState(false); // it is on its way to the other
  const now = useRef(at);
  const arrives = (n) => {
    if (n === now.current) return;
    now.current = n;
    setAt(n);
    setTurns(true);
  };
  useEffect(() => { if (!turns) return undefined; const timer = setTimeout(() => setTurns(false), TURNS); return () => clearTimeout(timer); }, [at, turns]);
  useLayoutEffect(() => setFirst(!!ref.current.closest('.nfg-part.left')), []);
  const left = (n) => (n % 2 ? !first : first);
  // How it is laid out, how high the panel is and where it stays: all of that is decided here.
  const [panel, setPanel] = useState(null); // { lies, wide, high, above, svg } in px; null: flow
  const moved = useRef({ within: false, going: false, where: '' }); // is one at this scrollytell now; is it on its way to a stop (beats.js)
  /** Where each stop comes to rest, in px of the text. */
  const rests = () => {
    const el = ref.current;
    if (el.dataset.lies === 'each') return [];
    const root = el.closest('.trv-pg__scroll');
    const [top, room] = [root.getBoundingClientRect().top - root.scrollTop, root.clientHeight];
    const name = el.closest('.nfg-part')?.querySelector('h2');
    const title = name ? name.getBoundingClientRect().top - top - 34 : Infinity;
    const holds = (y) => Math.max(0, Math.min(y, root.scrollHeight - room));
    if (el.dataset.lies !== 'flow') {
      const from = el.getBoundingClientRect().top - top;
      const [high, hangs, step] = ['--high', '--hangs', '--step'].map((v) => parseFloat(el.style.getPropertyValue(v)));
      // (The first with the name of the part above it, when the panel can be seen whole then.)
      return stops.map((_, n) => ({ y: holds(n ? from - hangs + n * step : Math.min(from - hangs, Math.max(title, from + high + HANGS - room))), long: 0 }));
    }
    const picture = el.querySelector('.nfg-walk__picture').offsetHeight;
    return [...el.querySelectorAll('.nfg-walk__stop')].map((stop, n) => {
      const [from, to] = [stop.querySelector('h3').getBoundingClientRect().top - top, stop.lastElementChild.getBoundingClientRect().bottom - top];
      const y = holds(Math.min(from - picture - (STAGE.phone ? 26 : 6), n ? Infinity : title));
      return { y, long: Math.max(0, to + (STAGE.phone ? 72 : 26) - room - y) };
    });
  };
  /** Another window, or something above it that took another height: the same stop. The place on the page moved then and not the reader, who would find another text there. */
  const stays = () => {
    const el = ref.current;
    if (el.dataset.lies === 'each') return false;
    const root = el.closest('.trv-pg__scroll');
    const where = [el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop, root.clientHeight, el.clientWidth, el.dataset.lies === 'flow' ? 0 : el.offsetHeight].map(Math.round).join();
    if (where === moved.current.where) return false;
    moved.current.where = where;
    if (!moved.current.within || moved.current.going) return false;
    root.scrollTop = rests()[now.current].y;
    return true;
  };
  useLayoutEffect(() => {
    const el = ref.current;
    const root = pageOf(el);
    if (!root) return undefined;
    const longest = () => Math.max(...[...el.querySelectorAll('.nfg-walk__stop')].map((stop) => stop.lastElementChild.getBoundingClientRect().bottom - stop.querySelector('h3').getBoundingClientRect().top));
    const lays = () => {
      const [room, wide] = [root.clientHeight, el.clientWidth];
      if (!room || !wide) return;
      const fits = room - 2 * HANGS;
      let it = null;
      // (`small`: the words a size smaller, when the longest wouldn't fit)
      for (const small of wide < 980 ? [true] : [false, true]) {
        if (wide < PANEL) break;
        el.dataset.lies = wide < BESIDE ? 'under' : 'beside';
        el.dataset.small = small;
        const text = longest();
        const above = wide < BESIDE ? Math.round(Math.min(wide * ABOVE, fits - text - UNDER[0] - UNDER[1])) : 0;
        const high = Math.round(above ? above + text + UNDER[0] + UNDER[1] : Math.max(wide * LEAST, text + 2 * OVER, Math.min(wide * MOST, room * ROOM)));
        const fit = above ? above >= 0.34 * wide : text + 2 * OVER <= fits;
        if (fit) { it = { lies: el.dataset.lies, wide, high: Math.min(high, fits), above, room }; break; }
      }
      const each = !it && window.innerHeight < LOW;
      if (!it) { el.dataset.lies = each ? 'each' : 'flow'; delete el.dataset.small; }
      setLow(each);
      const px = (name, v) => el.style.setProperty(name, `${Math.round(v)}px`);
      if (!it) px('--room', room - el.querySelector('.nfg-walk__picture').offsetHeight);
      if (it) {
        px('--high', it.high);
        px('--above', it.above);
        px('--hangs', Math.max(HANGS, (room - it.high) * LOWER));
        px('--step', Math.max(220, room * STEP));
        it.svg = el.querySelector('.nfg-walk__picture svg').clientWidth;
      }
      // Where the words scroll along under it (a phone), the picture is a card by itself: the camera has all of that.
      if (!it && !each) { const { clientWidth: across, clientHeight: tall } = el.querySelector('.nfg-walk__picture > div'); it = { lies: 'flow', wide: across, high: tall, svg: across }; }
      setPanel((was) => (JSON.stringify(was) === JSON.stringify(it) ? was : it));
      stays();
    };
    lays();
    document.fonts?.ready.then(lays);
    const sizes = new ResizeObserver(lays);
    sizes.observe(root);
    sizes.observe(el);
    if (root.firstElementChild) sizes.observe(root.firstElementChild);
    return () => sizes.disconnect();
  }, []);
  // What there is to see at each stop: every one of them is drawn once, out of sight and at rest, and measured (frame.js). Before anything is painted.
  // The one in view at once, before anything is painted; the others one by one when there is nothing else to do: all of them at once held the page up for half a second (the-room has fourteen).
  if (!SEEN.has(Picture)) SEEN.set(Picture, {});
  const edges = SEEN.get(Picture);
  const [probe, setProbe] = useState(-1);
  const missing = panel ? (edges[at] ? stops.findIndex((_, k) => !edges[k]) : at) : -1;
  useLayoutEffect(() => {
    if (probe >= 0) { const svg = ref.current.querySelector('.nfg-walk__probe svg'); const floor = svg.querySelector(':scope > .floor'); edges[probe] = Object.assign(shows(svg) || [0, 0, 1, 0.7], { floor: !!floor && Number(getComputedStyle(floor).opacity) > 0.5 }); setProbe(-1); return undefined; }
    if (missing < 0) return undefined;
    if (missing === at && panel.lies !== 'flow') { setProbe(at); return undefined; }
    const idle = window.requestIdleCallback ? window.requestIdleCallback(() => setProbe(missing), { timeout: 4000 }) : window.setTimeout(() => setProbe(missing), 600);
    return () => (window.cancelIdleCallback || window.clearTimeout)(idle);
  }, [probe, missing, at]);
  /** The picture's own part of the panel. */
  const box = () => {
    const { lies, wide, high, above } = panel;
    if (lies === 'flow') return { x: wide * 0.05, y: high * 0.09, w: wide * 0.9, h: high * 0.82, least: 1, most: 1.4 }; // (never smaller than drawn: the letters are as small as they may be)
    if (lies === 'under') return { x: wide * 0.05, y: 26, w: wide * 0.9, h: above - 26 - 14 };
    const [air, w] = [0.045 * wide, wide * (wide > 980 ? 0.54 : 0.51)];
    return { x: left(at) ? air : wide - air - w, y: Math.min(air, high * 0.1), w, h: high - 2 * Math.min(air, high * 0.1) };
  };
  const view = panel && edges[at] ? frame(edges[at], box(), panel.svg) : null;
  // The floor lies in the panel and not in the drawing: it goes along with it, and fades out before the words (the owner, 2026-12-29: "The horizon is cool for the image but a nuisance in the text").
  const kept = useRef(0); // (where there is none it stays where it was, and only fades)
  if (view && edges[at].floor) kept.current = view.y + view.z * (HORIZON / 560) * panel.svg;
  const ground = view ? { '--horizon': `${kept.current.toFixed(1)}px`, opacity: edges[at].floor ? 1 : 0 } : undefined;
  // Which stop one is at, however one got there; and from stop to stop (beats.js).
  useEffect(() => {
    const el = ref.current;
    const root = pageOf(el);
    if (!root) return undefined;
    const all = [...el.querySelectorAll('.nfg-walk__stop')];
    const looks = () => {
      if (moved.current.going || stays()) return;
      const them = rests();
      const [y, room] = [root.scrollTop, root.clientHeight];
      moved.current.within = them.length > 0 && y > them[0].y - 60 && y < them[them.length - 1].y + them[them.length - 1].long + 60;
      if (them.length && y > them[0].y - 0.4 * room) setSeen(true);
      // In a panel the nearest; where the words scroll, the one that has come up to where one reads.
      const last = !them.length || el.dataset.lies === 'flow'
        ? all.findLastIndex((stop) => stop.getBoundingClientRect().top < root.getBoundingClientRect().top + 0.78 * room)
        : them.reduce((best, it, n) => (Math.abs(it.y - y) < Math.abs(them[best].y - y) ? n : best), 0);
      arrives(Math.max(0, last));
    };
    looks();
    root.addEventListener('scroll', looks, { passive: true });
    const done = beats(root, { rests, goes: (n) => { Object.assign(moved.current, { within: true, going: true }); arrives(n); setSeen(true); }, rest: () => { moved.current.going = false; looks(); } });
    return () => { done(); root.removeEventListener('scroll', looks); };
  }, []);
  /** Somebody goes through the links with the keys: then the words of that stop are there. */
  const comes = (n) => { if (n === now.current || ['flow', 'each'].includes(ref.current.dataset.lies)) return; ref.current.closest('.trv-pg__scroll').scrollTop = rests()[n].y; arrives(n); };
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
    <div ref={ref} className={`nfg-walk${left(at) ? ' left' : ''}${turns ? ' turns' : ''}`} style={{ '--stops': stops.length }}>
      <div className="nfg-walk__text">
        {stops.map((stop, n) => (
          <div key={stop.at} className={`nfg-walk__stop${left(n) ? ' left' : ''}${n === at ? ' on' : n < at ? ' before' : ''}`} onFocus={() => comes(n)}>
            <Marker names={named(stop.text)} lit={n === at ? lit : null} />
            {paper ? <div className="nfg-walk__still" role={told ? 'img' : undefined} aria-label={told?.[n]}><Picture at={n} lit={null} /></div> : null}
            <h3>{stop.at}</h3>
            {/* (For who hears it: under the name of its own stop, and at all of them, also where there is only one picture.) */}
            {told && !paper ? <span className="nfg-walk__told" role="img" aria-label={told[n]} /> : null}
            {paragraphs(stop.text).flatMap((p) => (STAGE.phone && !paper ? paced(p) : [p])).map((p) => (
              <p key={p}>{bits(p).map((b, k) => (b.is
                ? <span key={k} className={`nfg-says${n === at && lit === b.is ? ' lit' : ''}`} data-is={b.is} onPointerEnter={() => n === at && setOwn(b.is)} onPointerLeave={() => setOwn(null)} onClick={() => { arrives(n); setOwn(b.is); }}>{b.words}</span>
                : <React.Fragment key={k}>{line(b)}</React.Fragment>))}</p>
            ))}
          </div>
        ))}
      </div>
      {probe >= 0 ? <div className="nfg-walk__probe" aria-hidden="true"><Picture at={probe} lit={null} /></div> : null}
      <div className="nfg-walk__picture"><div data-tells={told?.[at]} onPointerOver={over} onPointerLeave={() => setOwn(null)} style={view ? { '--view': `translate(${view.x.toFixed(1)}px, ${view.y.toFixed(1)}px) scale(${view.z.toFixed(3)})` } : undefined}>{view ? <i className="nfg-walk__floor" style={ground} /> : null}<Picture at={at} lit={lit} /><i className="nfg-walk__soft" /><i className="nfg-walk__soft right" /></div></div>
    </div>
  );
}
