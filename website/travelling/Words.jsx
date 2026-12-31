import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl as media } from '../lib/utils/assetUrl';
import { STORY, QUESTIONS, UNITS, answerOf } from './places.js';
import { STAGE, VIEW, SEAMS_OPEN_AT, cellOf, roomOf, sceneOf } from './world.js';
import { arrange } from './captions.js';
import { TONES, seenAt } from './film/wall.js';
import { real } from './film/palette.js';
import { AWAY, FINISHED, OVER, THEN, UNFINISHED, finishedAt, letters, unfinishedIn } from './film/unfinished.js';
import { BREAKS, HEAD_HIGH, HOOK, STARTS, lettersAt, printFor, spotIn } from './film/disclaimer.js';
import { firstGoes } from './first.js';
import { PHONE, paced, replies } from './phone.js';
import { ROUTE_META } from '../shared/routeMeta.js';

/**
 * The words, in the picture (captions.js says where and when). They belong
 * to the room they stand in: walk on and they stay behind with it, going
 * out of sight as the room does. Nothing is carried and nothing is stacked.
 */

/** What is said at a place: `s:k` in the story, `q:u` among the questions. */
export function saidAt(name) {
  const [a, b] = name.split(':');
  if (a === 's') {
    const beat = STORY[b];
    // (A phone says it in its own words, and nothing with them.)
    if (STAGE.phone) return { scene: sceneOf(Number(b)), unit: 0, story: true, id: beat.id, h: PHONE[beat.id][0], beats: PHONE[beat.id], film: beat.also && beat.film, also: beat.also, parts: beat.closes ? beat.parts : undefined, closes: beat.closes, rooms: beat.parts, forks: beat.forks };
    const proof = beat.film || (beat.proof && cellOf(beat.proof.q, beat.proof.u)?.film);
    return { scene: sceneOf(Number(b)), unit: 0, story: true, tag: beat.tag, h: beat.h, id: beat.id, turn: beat.turn, parts: beat.parts, closes: beat.closes, rooms: beat.parts, film: proof, also: beat.also, forks: beat.forks };
  }
  const [q, u] = [Number(a), Number(b)];
  const [cell, unit] = [answerOf(q, u), UNITS[u]];
  // (On a phone an answer is told in beats as well: what they do, and then what goes with it. What it rests on is on its page.)
  if (STAGE.phone) return { scene: sceneOf(null, q), unit: u, ask: QUESTIONS[q].question, h: cell.h, beats: [cell.h, ...(cell.parts ? [...cell.parts, cell.all] : paced(cell.b || '', 16))].filter(Boolean), open: cell.open, more: pageOf(q) };
  return {
    scene: sceneOf(null, q),
    unit: u,
    tag: `${unit.name} · ${unit.where}`,
    ask: QUESTIONS[q].question,
    h: cell.h,
    b: cell.parts ? cell.all : cell.b,
    parts: cell.parts,
    film: cell.film,
    open: cell.open,
    aside: cell.aside,
    further: QUESTIONS[q].parts,
    more: pageOf(q),
  };
}

/** How many beats a place has on a phone. */
export const beatsAt = (name) => saidAt(name).beats?.length ?? 1;

/** The nine rooms of the fork: each question as one asks it, and one for whoever wants to begin. (By its name only where a question would lie over the faces: a phone on its side.) */
const PATHS = [...QUESTIONS.map(({ short, question }) => ({ name: short, ask: question })), { name: 'How to start', ask: 'How do we start?' }];
const COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
/** What the blue line at the fork says once one has been in some of the rooms (the owner, SIXTEEN-SLIDES.md, 15). */
const leftOf = (asked) => {
  const left = asked.filter((was, n) => !was && n < QUESTIONS.length).length;
  return left === 0 ? 'That’s all eight. Ready when you are.' : left === 1 ? 'One left.' : `${COUNT[left]} left, in any order.`;
};

const sizeOf = (said) => (said.story ? 44 : said.h.length <= 12 ? 84 : said.h.length <= 20 ? 60 : 48);  // (the story in one size: two voices, one under the other, sound the same everywhere)
const UNDER_BAR = 80; // what stands round its own middle never gets higher than this: in a low window it would lie under the bar
const place = ({ x, y, w, hold }, card = null) => {
  const up = hold === 'middle' ? '-50%' : hold === 'bottom' ? '-100%' : '0%';
  // Under them stands the card into their text (`doorTo` in world.js): what would reach it goes up by that much. (`min`: its own height is only known there.)
  const over = card && x < card.x + card.w && x + w > card.x;
  const goes = over ? `min(${up}, calc(${Math.round(VIEW.top + card.y - 8 - y)}px - 100%))` : up;
  if (hold === 'middle') return { left: x, top: y, width: w, translate: `0 max(${Math.round(UNDER_BAR - y)}px, ${goes})` };
  return { left: x, top: y, width: w, translate: goes === '0%' ? undefined : `0 ${goes}` };
};
/** A headline never breaks inside a word: "opt-out" stays whole. And a few words of the story stay together. */
const TIGHT = [/leave space/, /your time,/, /to your(?= forehead)/];
const whole = (text) => TIGHT.reduce((t, r) => t.replace(r, (bit) => bit.replace(/ /g, '\u00a0')), text).split(/(\S+-\S+)/).map((bit, n) => (n % 2 ? <span key={bit} className="trv-whole">{bit}</span> : bit));

/** The same, with what one can point at in it as a button. */
const hooked = (text, hook) => {
  const [before, after] = text.split(HOOK);
  if (after === undefined) return whole(text);
  // It is a sticker on the name before it, that legal put on afterwards (the owner, 2026-12-31, from a sheet of six: "5 works best"). The sentence reads as if it weren't there; read aloud it has its brackets. (Without `hook` it is only there: on the way in and out.)
  const [, first, name] = before.match(/^(.*?)(\S+)\s*$/);
  const [, says] = HOOK.match(/^\((.*)\)$/);
  return <><span className="trv-hooked">{first}<span className="trv-hooked__on">{name}{' '}<button type="button" className={`trv-hook${hook ? ' lands' : ''}`} {...(hook || { tabIndex: -1 })}><i>(</i>{says}<i>)</i></button></span></span>{' '}{whole(after.trim())}</>;
};
/** Takes a paragraph apart into the lines it has just now, each a line of its own from then on: { from, to, typed, rest }, in letters. */
function breaks(p, text) {
  const words = p.firstChild;
  const range = document.createRange();
  const starts = [];
  let last = -Infinity;
  for (const { index, 0: word } of text.matchAll(/\S+/g)) {
    range.setStart(words, index);
    range.setEnd(words, index + word.length);
    const { top, height } = range.getClientRects()[0];
    if (top > last + height / 2) { starts.push(index); last = top; }
  }
  p.textContent = '';
  return starts.map((from, n) => {
    const el = document.createElement('span');
    const [typed, rest] = [document.createElement('span'), document.createElement('span')];
    const to = starts[n + 1] ?? text.length;
    el.append(typed, document.createElement('i'), rest);
    rest.textContent = text.slice(from, to);
    p.append(el);
    return { from, to, el, typed, rest };
  });
}
/**
 * What the lawyer reads out (film/disclaimer.js, film/lawyer.js): large, typed as he says it, and it piles up: what is new is typed on top, and pushes what was said down, line by line, until it is
 * out of its room (the owner: "each paragraph sinks down as a new one gets stacked on top"). (The owner, 2026-12-31, of the grey block it was: "ugly and small. Its a
 * disclaimer, not a fine print".) Where the words are under the picture it stands under them, so that one goes on seeing what it is about; elsewhere beside him, or above him where there is no
 * room for that. `by`: how he was called, or null. Where its lines end is measured once, before he begins (`breaks`), and after that letters are only uncovered: what one is reading stays where it is ("his text can definitely not re-adjust, that's a great way to give anyone trying to read it a headache", the owner). Where nothing moves he
 * doesn't come, and it is not typed. A screen reader has it in one piece.
 */
const SAYS = { w: 620, over: 640, least: 290, gap: 22, apart: 28, edge: 16, foot: 0.905, top: 88, heads: 0.6, letters: { phone: 30, upright: 26, wide: 26 }, smallest: 0.7, between: 0.55, first: 0.32, sinks: 11 };
function Disclaimer({ by, flightRef, still, frame }) {
  const ref = useRef(null);
  const lines = useRef([]);
  const rows = useRef([]); // of each paragraph, its lines (`breaks`)
  const [last, setLast] = useState(by);
  const kept = useRef({ t: 0, at: -Infinity }); // (where nothing moves the page itself knows how far he was; else lawyer.js does)
  if (by && by !== last) setLast(by);
  // Where he stands is known, and so is where this goes: it stays there. As large as the longest of them can be.
  useLayoutEffect(() => {
    const el = ref.current;
    const { x, y, high, beside } = spotIn(STAGE.w, STAGE.h);
    const half = HEAD_HIGH * high * STAGE.h * (beside ? 0.95 : 1.1);
    const [cx, cy] = [x * STAGE.w, y * STAGE.h];
    const of = el.offsetParent?.getBoundingClientRect();
    if (!of?.width) return;
    const k = STAGE.w / of.width;
    const words = el.parentElement.querySelector('.trv-words__at');
    const said = [...words.querySelectorAll('.trv-words__h, .trv-words__turn')].filter((one) => one.getAttribute('aria-hidden') !== 'true').map((one) => one.getBoundingClientRect());
    const [left_, right_, ends] = [Math.min(...said.map((r) => r.left)), Math.max(...said.map((r) => r.right)), Math.max(...said.map((r) => r.bottom))].map((v, n) => (v - (n < 2 ? of.left : of.top)) * k);
    const most = STAGE.h * SAYS.foot;
    let [left, top, w, room] = [left_, ends + SAYS.gap, right_ - left_, 0];
    if (STAGE.upright) room = most - top;
    else {
      const free = cx - half - SAYS.gap - SAYS.apart - right_;
      const next = beside && free >= SAYS.least;
      w = Math.min(next ? SAYS.w : SAYS.over, next ? free : STAGE.w - 2 * SAYS.edge);
      left = next ? cx - half - SAYS.gap - w : Math.max(SAYS.edge, Math.min(STAGE.w - 2 * SAYS.edge - w, cx - w / 2));
      // (Beside him the play goes on under it: it ends over their heads.)
      top = SAYS.top;
      room = (next ? STAGE.h * SAYS.heads : cy - half - SAYS.gap) - top;
    }
    Object.assign(el.style, { width: `${w.toFixed(1)}px`, transform: `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)` });
    const says = printFor(last || 'hover');
    lines.current.forEach((p, i) => { if (p) p.textContent = says[i]; });
    const size = SAYS.letters[STAGE.phone ? 'phone' : STAGE.upright ? 'upright' : 'wide'];
    for (let much = 1; much >= SAYS.smallest; much -= 0.05) {
      Object.assign(el.style, { fontSize: `${(size * much).toFixed(1)}px`, height: 'auto' });
      if (el.offsetHeight <= room) break;
    }
    el.style.height = `${Math.max(el.offsetHeight, room).toFixed(1)}px`;
    rows.current = lines.current.map((p, i) => (p ? breaks(p, says[i]) : []));
  }, [last, by, frame.x, frame.y, frame.tall, STAGE.w, STAGE.h]);
  useLayoutEffect(() => {
    let raf = 0;
    const says = printFor(last || 'hover');
    const goesOn = performance.now() - kept.current.at < 7000 && kept.current.t < BREAKS;
    const begun = performance.now() - (goesOn ? kept.current.t * 1000 : 0);
    let [is, before] = [[], begun]; // how far down each one is
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const moves = !still && flightRef.current.prints;
      const t = moves ? flightRef.current.prints('offer') : by ? (performance.now() - begun) / 1000 + 0.01 : null;
      const on = t !== null && t > 0;
      ref.current.classList.toggle('on', on);
      const now = performance.now();
      const dt = (now - before) / 1000;
      before = now;
      if (!on) { is = []; return; }
      // (Just before he goes on the pile makes room.)
      const n = Math.max(0, STARTS.findLastIndex((at) => t >= at - (still ? 0 : SAYS.first)));
      lines.current.forEach((p, i) => {
        if (!p) return;
        p.classList.toggle('now', i === n);
        p.style.visibility = i > n ? 'hidden' : 'visible';
        if (i > n) return;
        const letters = moves && i === n ? lettersAt(i, t, last || 'hover') : says[i].length;
        rows.current[i].forEach(({ from, to, el, typed, rest }) => {
          const at = Math.max(from, Math.min(to, letters));
          el.classList.toggle('at', letters >= from && (letters < to || to === says[i].length));
          if (typed.textContent.length === at - from) return;
          typed.textContent = says[i].slice(from, at);
          rest.textContent = says[i].slice(at, to);
        });
      });
      const top = lines.current[n];
      const em = parseFloat(getComputedStyle(top).fontSize);
      const room = ref.current.offsetHeight - top.offsetTop;
      let down = 0;
      for (let i = n; i >= 0; i -= 1) {
        const p = lines.current[i];
        is[i] = still || is[i] === undefined ? down : is[i] + (down - is[i]) * (1 - Math.exp(-dt * SAYS.sinks));
        const left = room - is[i];
        const mask = i === n ? 'none' : `linear-gradient(#000 ${(left - 2.6 * em).toFixed(1)}px, transparent ${Math.max(0, left).toFixed(1)}px)`;
        Object.assign(p.style, { transform: `translateY(${is[i].toFixed(1)}px)`, maskImage: mask, WebkitMaskImage: mask });
        // As high as it is by now: a line more, and all that is under it goes down a line.
        down += (i === n ? (p.querySelector('.at')?.offsetTop ?? 0) + 1.15 * em : p.offsetHeight) + SAYS.between * em;
      }
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      if (by) kept.current = { t: (performance.now() - begun) / 1000, at: performance.now() };
    };
  }, [by, last, still]);
  return (
    <>
      <div ref={ref} className={`trv-disclaimer${still ? ' still' : ''}`} aria-hidden="true">
        <b>Disclaimer</b>
        {printFor(last || 'hover').map((_, n) => <p key={`${last} ${n}`} ref={(el) => (lines.current[n] = el)} />)}
      </div>
      <div className="trv-disclaimer__said" role="status">{by ? printFor(by).map((text) => <p key={text}>{text}</p>) : null}</div>
    </>
  );
}

/** The page behind a question (website/wider), once it is there: every route is in routeMeta. */
const pageOf = (q) => (ROUTE_META[`/questions/${QUESTIONS[q].slug}`] ? `/questions/${QUESTIONS[q].slug}` : null);
/** That page, opened under the film (site.js); `onRead` is not there where there is no film to stay above it. */
const readOf = (to) => to.split('/').pop();

/** Where an answer goes on: first the way to its page, and then two parts of our own pages, that open under the film. (What it rests on stands on the page, and in the panel.) */
function Further({ parts, onLeave, onRead, door }) {
  return (
    <p className={`trv-words__under${door ? '' : ' doored'}`}>
      {door}
      {parts.map(([page, part, says]) => {
        const opens = (event) => { if (!onRead || event.metaKey || event.ctrlKey || event.shiftKey) { onLeave?.(event); return; } event.preventDefault(); onRead(page, { part }); };
        return <Link key={part} to={`/questions/${page}`} onClick={opens}>{says}</Link>;
      })}
    </p>
  );
}

/** A moment of a real session: its picture small, whoever says it in the middle, and the line. */
const STILL = { w: 128, h: 86, near: 0.62 };
function Moment({ film, waits, two }) { // (`waits`: its room is there already, or the words above it would make a jump when it comes)
  const w = film.wide * STILL.near;
  const h = (w * 406) / 720;
  const at = (want, size, room) => Math.round(Math.max(room - size, Math.min(0, room / 2 - want * size)));
  return (
    <figure className={`trv-words__film${waits ? ' waits' : ''}${two ? ' two' : ''}`} title="Word for word from the session film’s subtitles">
      <i style={{ width: STILL.w, height: STILL.h, backgroundImage: `url(${media(`videos/session/${film.frame}.webp`)})`, backgroundSize: `${w}px auto`, backgroundPosition: `${at(film.face[0], w, STILL.w)}px ${at(film.face[1], h, STILL.h)}px` }} />
      <figcaption><b>{film.who} · {film.at}</b>{film.line}</figcaption>
    </figure>
  );
}

/** The sentence that doesn't fit, on the first slide: in the picture until the crew has got rid of it (film/unfinished.js). Nobody needs it: a screen reader is told what happens. */
function Unfinished({ flightRef, frame, onThere }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = unfinishedIn(frame, flightRef.current.since?.('moment') ?? 0);
      if (!p) return void (ref.current.style.display = 'none');
      ref.current.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%) rotate(${p.turn.toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    tick();
    onThere();
    return () => cancelAnimationFrame(raf);
  }, [frame.x, frame.y, frame.tall]);
  return <p ref={ref} className="trv-unfinished" aria-hidden="true" style={{ fontSize: Math.round(frame.tall * letters(STAGE.upright)) }}>{UNFINISHED.map((line) => <span key={line}>{line}</span>)}</p>;
}

/** And that sentence to its end, where they sit round the table. */
function Finished({ flightRef, frame, still, name }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = ref.current;
      const [t, over] = [still ? 99 : flightRef.current.since?.(name), flightRef.current.where?.(...OVER)];
      const is = t == null || !over ? null : finishedAt(t);
      el.style.opacity = is ? is.there : 0;
      if (!is) return;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const beside = STAGE.upright && !STAGE.phone ? 300 + w / 2 : 0; // (there the sign to the page stands at the top left)
      const x = Math.min(Math.max(over.x, beside), STAGE.w - w / 2 - 14);
      const y = Math.max(over.y - h, 68); // (right under the bar, so that it leaves the recording free)
      el.style.transform = `translate(${x.toFixed(1)}px, ${(y + is.y * h).toFixed(1)}px) translateX(-50%)`;
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [name, still, frame.x, frame.y, frame.tall]);
  return <p ref={ref} className="trv-unfinished whole" style={{ fontSize: Math.round(frame.tall * letters(STAGE.upright) * (!STAGE.upright ? 0.86 : STAGE.phone ? 0.74 : 0.67)) }}>{FINISHED.map((line) => <React.Fragment key={line}><span>{line}</span>{' '}</React.Fragment>)}</p>;
}

/** Where the labels of a place stood last: who leaves it leaves them there. (What goes is drawn anew, and without this they all lay in the corner.) */
const STOOD = {};

/**
 * One place's words. `cue` is how many of its cues have gone by: 1 the
 * words, 2 the turn (or the rest of an answer). `gone`: we have walked on;
 * `stays`: only to another unit, the room is the same; `swift`: back into the lens, and the screen comes to the front past them.
 */
export function Words({ name, cue, beat = 0, there, depth, gone, stays, swift, flightRef, onLeave, asked, onPath, onRead, doored, still }) {
  const said = saidAt(name);
  const at = arrange(said.scene, said.unit);
  const ref = useRef(null);
  // They stay in their room: as far off as that is now.
  useEffect(() => {
    if (!gone) return undefined;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const x = flightRef.current.away?.(said.scene);
      if (x != null && ref.current) ref.current.style.transform = `translateX(${x.toFixed(1)}px)`;
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [gone]);
  // What is said at a thing in the scene goes where that goes.
  const labels = at.on && said.parts;
  const labelRef = useRef([]);
  const stood = (STOOD[name] ||= []);
  useEffect(() => {
    if (!labels || gone) return undefined;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const names = flightRef.current.names?.(said.scene);
      at.on.forEach((stands, n) => {
        const point = names?.[n] || stands;
        const p = flightRef.current.where?.(...point);
        const el = labelRef.current[n];
        if (!p || !el) return;
        // Wider than what is to be seen of its thing: then to the side where nothing is before it.
        const [x, y, z, half, free] = point;
        const over = free ? el.offsetWidth / 2 + 10 - (flightRef.current.where(x + half, y, z).x - p.x) : 0;
        if (over > 0) p.x += free * over;
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, ${at.stalk ? '-100%' : '0'})`;
        // The camera may leave a thing behind; its words go before they are cut off.
        const seen = Math.max(0, Math.min(1, (Math.min(p.x, STAGE.w - p.x) - el.offsetWidth / 2 - 14) / 24)).toFixed(2);
        el.style.setProperty('--seen', seen);
        stood[n] = { transform: el.style.transform, '--seen': seen };
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [name, gone, at.words.x, at.words.y]);
  // Of an answer in parts, the one the film is showing just now stands out.
  const partRef = useRef([]);
  const [replied, setReplied] = useState(null);
  useEffect(() => {
    if (!said.parts || gone || cue < 2) return undefined;
    let raf = 0;
    let was = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = flightRef.current.says?.(said.scene) ?? -1;
      if (now === was) return;
      // All parts of it have been told once: then what somebody may well say to that.
      if (said.aside && was === said.parts.length - 1) setReplied(name);
      was = now;
      partRef.current.forEach((el, n) => {
        el?.classList.toggle('told', n === now);
        el?.classList.toggle('waits', now >= 0 && n !== now);
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [name, gone, cue >= 2]);
  // Things that open: whoever points at one, or presses it, looks in there (`opens` in captions.js).
  const [looks, setLooks] = useState(-1); // at the fork: at which one
  const opens = at.opens && cue >= 1 && there && !gone ? at.opens : null; // (not while its wall still comes by)
  const openRef = useRef([]);
  const [pressed, setPressed] = useState(-1);
  const picks = (n) => {
    flightRef.current.picks?.(said.scene, n);
    if (said.forks) setLooks(n);
  };
  useEffect(() => {
    if (!opens) return undefined;
    let raf = 0;
    let comes = true;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = flightRef.current.opens?.(said.scene);
      if (comes) comes = Math.abs(flightRef.current.away?.(said.scene) ?? 0) > 5; // its wall is still sliding in: no names on it yet
      opens.forEach((rests, n) => {
        const [x, y, z, w, h, open = 0] = now?.[n] || rests;
        const el = openRef.current[n];
        let [a, b] = [flightRef.current.where?.(x - w / 2, y + h, z), flightRef.current.where?.(x + w / 2, y, z)];
        // Whoever comes in at the fork itself has the rooms to choose from before there is a film: each a plain tile, where it will stand.
        const early = said.forks && !(a && b);
        if (early) [a, b] = [[x - w / 2, y + h, z], [x + w / 2, y, z]].map((p) => seenAt(p, at.film, STAGE.h > STAGE.w));
        if (!el || !a || !b) return;
        el.classList.toggle('early', !!said.forks && !flightRef.current.open); // (until it is there to be seen, and not only made)
        el.classList.toggle('comes', comes);
        // At the fork the name of a room that lies under the open one is not to stand on that.
        if (said.forks) {
          const top = now?.findIndex((o) => o[5] > 0.25) ?? -1;
          const box = top >= 0 && top !== n ? openRef.current[top]?.getBoundingClientRect() : null;
          const its = box && el.firstChild.getBoundingClientRect();
          el.classList.toggle('under', !!box && its.right > box.left - 4 && its.left < box.right + 4 && its.bottom > box.top - 4 && its.top < box.bottom + 4);
        }
        Object.assign(el.style, { left: `${a.x.toFixed(1)}px`, top: `${a.y.toFixed(1)}px`, width: `${(b.x - a.x).toFixed(1)}px`, height: `${(b.y - a.y).toFixed(1)}px`, zIndex: open > 0.02 ? 2 : 1 }); // what lies over the others is what you point at
      });
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      picks(-1);
    };
  }, [name, !!opens]);
  const on = (n) => (cue >= n ? ' on' : '');
  // "(not affiliated)": whoever points at it, taps it or presses it calls the lawyer; and then moves away, taps elsewhere, or presses it again.
  const [by, setBy] = useState(null);
  const lay = useRef(null); // where the mouse lay before the sticker was on
  const landing = (event) => event.currentTarget.getAnimations().some((one) => one.animationName === 'trv-stuck');
  const hooks = !!said.story && !gone && said.h.includes(HOOK);
  const called = hooks && beat === 0 ? by : null;
  useEffect(() => { if (hooks) flightRef.current.picks?.(said.scene, called ? 0 : -1); }, [called, hooks]);
  useEffect(() => {
    if (!called || called === 'hover') return undefined;
    const away = (event) => {
      if (event.type === 'keydown' ? event.key !== 'Escape' : event.target.closest?.('.trv-hook')) return;
      if (event.type === 'keydown') event.stopPropagation(); // (that is for him, and not for the page)
      setBy(null);
    };
    const on = ['pointerdown', 'keydown'];
    on.forEach((what) => window.addEventListener(what, away, true));
    return () => on.forEach((what) => window.removeEventListener(what, away, true));
  }, [called]);
  const hook = hooks && cue >= 1 ? {
    'aria-expanded': !!called,
    // Only who points at it: not a mouse that lay there already when the sticker came.
    onPointerEnter: (event) => { if (event.pointerType !== 'mouse') return; lay.current = landing(event) ? [event.clientX, event.clientY] : null; if (!lay.current) setBy('hover'); },
    onPointerMove: (event) => { if (event.pointerType !== 'mouse' || by) return; if (!lay.current || landing(event)) lay.current = [event.clientX, event.clientY]; else if (Math.hypot(event.clientX - lay.current[0], event.clientY - lay.current[1]) > 6) { lay.current = null; setBy('hover'); } },
    onPointerLeave: (event) => { if (event.pointerType !== 'mouse') return; lay.current = null; setBy(null); },
    onBlur: () => setBy((was) => (was === 'keys' ? null : was)),
    onClick: (event) => { const how = event.detail === 0 ? 'keys' : 'tap'; setBy((was) => (was === 'hover' ? was : was ? null : how)); },
  } : null;
  const invites = said.forks && asked?.some(Boolean) ? leftOf(asked) : said.turn ?? said.beats?.[1];
  const turn = invites && !said.beats ? <p key={said.forks ? invites : undefined} className={`trv-words__turn${on(2)}`} style={said.parts && !said.forks && !said.closes ? { '--d': `${0.6 + said.parts.length * 0.35}s` } : undefined}>{whole(invites)}</p> : null; // (the second voice comes after all of what was said)
  const deep = cue >= 2 && depth >= SEAMS_OPEN_AT;
  const aside = said.aside && replied === name && !gone ? said.aside : null;
  const foot = (
    <>
      {aside ? (
        <p className="trv-words__aside">
          <b>{aside.ask}</b>
          {aside.says}
          <small>Our own note, not {UNITS[said.unit].name}’s. <Link to={aside.to} onClick={(event) => { if (!onRead || event.metaKey || event.ctrlKey || event.shiftKey) { onLeave?.(event); return; } event.preventDefault(); onRead(readOf(aside.to), { part: aside.part }); }}>{aside.name}</Link></small>
        </p>
      ) : null}
      {said.film && !aside && (said.beats ? cue >= 1 && beat === said.beats.length - 1 : said.story || deep) ? [said.film, said.also].filter(Boolean).map((film) => <Moment key={film.at} film={film} waits={cue < 2 && !said.beats} two={!!said.also} />) : null}
      {(said.further?.length || (said.more && !doored)) && !said.beats && deep ? <Further parts={said.further || []} onLeave={onLeave} onRead={onRead} door={said.more && !doored ? (onRead ? <button type="button" className="trv-words__more" onClick={() => onRead(readOf(said.more))}>The whole story</button> : <Link className="trv-words__more" to={said.more} onClick={onLeave}>The whole story</Link>) : null} /> : null}
    </>
  );
  return (
    <div className={`trv-words${said.story ? ' story' : ''}${said.open ? ' open' : ''}${gone ? ' gone' : cue >= 1 ? ' said' : ''}${stays ? ' stays' : ''}${swift ? ' swift' : ''}${at.middle ? ' middle' : ''}${at.within ? ' within' : ''}`} style={at.within ? { '--under': real('under') } : undefined} ref={ref} data-words={gone ? undefined : name} inert={gone ? '' : undefined}>
      <div className={`trv-words__at${on(1)}`} style={{ ...place(at.words, doored), '--size': `${sizeOf(said)}px` }}>
        {said.tag ? <span className={`trv-words__tag${on(1)}`}>{said.tag}</span> : null}
        {said.ask ? <p className={`trv-words__ask${on(1)}`}>{said.ask}</p> : null}
        {said.beats
          ? said.beats.map((says, n) => [says, said.forks && n ? invites : says]).map(([says, text], n) => <p key={says} className={`trv-words__h beat${said.id && replies(said.id, n) ? ' second' : ''}${n === beat ? on(1) : ''}`} aria-hidden={n !== beat} role={n === beat && !gone ? 'heading' : undefined} aria-level={n === beat && !gone ? 1 : undefined}>{text.includes(HOOK) ? hooked(text, n === beat ? hook : null) : text}</p>)
          : <p className={`trv-words__h${on(1)}`} role={gone ? undefined : 'heading'} aria-level={gone ? undefined : 1}>{hooked(said.h, hook)}</p>}
        {said.beats && said.more && beat === said.beats.length - 1 && cue >= 1 && onRead ? <button type="button" className="trv-words__read" onClick={() => onRead(readOf(said.more))}>Read more</button> : null}
        {said.closes && !at.turn && !said.beats ? turn : null}
        {said.parts && !labels && (!said.beats || beat === said.beats.length - 1) ? (
          <ul className={`trv-words__parts${on(2)}`}>
            {said.parts.map((part, n) => <li key={part} ref={(el) => (partRef.current[n] = el)} style={{ '--d': `${0.25 + n * 0.35}s` }}>{part}</li>)}
          </ul>
        ) : null}
        {at.turn || said.closes ? null : turn}
        {said.b ? <p className={`trv-words__b${on(2)}`}>{said.b}</p> : null}
        {at.foot ? null : foot}
      </div>
      {said.id === 'together' && !gone ? <Finished flightRef={flightRef} frame={at.film} still={still} name={said.scene} /> : null}
      {hooks ? <Disclaimer by={called} flightRef={flightRef} still={still} frame={at.film} /> : null}
      {at.turn ? <div className={`trv-words__at${on(2)}`} style={{ ...place(at.turn), '--size': `${sizeOf(said)}px` }}>{turn}</div> : null}
      {at.foot && deep ? <div className="trv-words__at foot on" style={place(at.foot, doored)}>{foot}</div> : null}
      {labels ? said.parts.map((part, n) => (
        <p key={part} ref={(el) => (labelRef.current[n] = partRef.current[n] = el)} className={`trv-words__label${at.names ? ' name' : ''}${on(2)}`} style={{ '--d': `${0.25 + n * 0.35}s`, '--stalk': `${at.stalk?.[n] || 0}px`, '--room': Number.isFinite(at.room) ? `${Math.round(at.room)}px` : undefined, ...(gone ? stood[n] : null) }}>{part}</p>
      )) : null}
      {opens && said.forks ? opens.map((_, n) => (
        <button
          key={PATHS[n].name}
          type="button"
          className={`trv-opens path${looks === n ? ' looks' : ''}${asked?.[n] ? ' asked' : ''}${n === QUESTIONS.length ? ' yours' : ''}`}
          ref={(el) => (openRef.current[n] = el)}
          style={{ '--tone': TONES[n] }}
          aria-label={`${PATHS[n].ask}${asked?.[n] ? ' (asked)' : ''}`}
          onPointerEnter={(event) => event.pointerType === 'mouse' && picks(n)}
          onPointerLeave={(event) => event.pointerType === 'mouse' && picks(-1)}
          onFocus={(event) => event.target.matches(':focus-visible') && picks(n)}
          onBlur={() => picks(-1)}
          onClick={() => onPath(n)}
        >
          <span>{STAGE.lying ? PATHS[n].name : PATHS[n].ask}</span>
        </button>
      )) : null}
      {opens && !said.forks ? opens.map((_, n) => (
        <button
          key={said.rooms[n]}
          type="button"
          className="trv-opens"
          ref={(el) => (openRef.current[n] = el)}
          aria-label={`Look in: ${said.rooms[n]}`}
          aria-pressed={pressed === n}
          onPointerEnter={(event) => event.pointerType === 'mouse' && picks(n)}
          onPointerLeave={(event) => event.pointerType === 'mouse' && picks(pressed)}
          onFocus={(event) => event.target.matches(':focus-visible') && picks(n)}
          onBlur={() => { setPressed(-1); picks(-1); }}
          onClick={() => { const next = pressed === n ? -1 : n; setPressed(next); picks(next); }}
        />
      )) : null}
    </div>
  );
}

/**
 * The words of the place you are at or going to, and of the ones you are
 * leaving, until their room is out of sight. `left` is how many seconds of
 * the journey are still to go, or null when it is over (Travelling.jsx).
 */
const OUT = 2000;
const NEVER = 12000; // ms: so long the first words wait for a film
export default function WordsIn({ name, beat = 0, shown, lit, depth, back, still, flightRef, onLeave, asked, onPath, onRead, doored }) {
  const said = saidAt(name);
  // Whoever opens the site at its beginning; not who comes back there, or wants no motion.
  const [fresh, setFresh] = useState(name === 's:0' && !back && !still);
  if (fresh && (name !== 's:0' || still)) setFresh(false);
  const begins = fresh && shown;
  // Who comes back to a sentence has heard it: all of it is there at once.
  // And the way back is short: they come as it ends, not before it has begun.
  const cues = arrange(said.scene, said.unit).at.map((at) => (back ? Math.max(Math.min(at, 0), -0.6) : at));
  // Every time you come somewhere is another time. (Back, and on again before you were there: then its words were still up, all the way.)
  const [visit, setVisit] = useState({ name, n: 0 });
  if (visit.name !== name) setVisit({ name, n: visit.n + 1 });
  const [state, setState] = useState({ n: 0, cue: still ? 2 : 0 });
  const [leaving, setLeaving] = useState([]);
  const cue = visit.name === name && state.n === visit.n ? state.cue : 0;
  const pass = (n) => setState((s) => (s.n === visit.n && s.cue >= n ? s : { n: visit.n, cue: n }));
  const wasRef = useRef({ name, cue, beat });
  useLayoutEffect(() => {
    const was = wasRef.current;
    if (was.name !== name && was.cue > 0 && shown && !still) {
      const gone = { ...was, id: `${was.name}@${Date.now()}` };
      setLeaving((all) => [...all.filter((o) => o.name !== name), gone]);
      // (Not while the film is still being made: until it can go they stay, see useCamera.)
      const ends = () => (flightRef.current.waits ? setTimeout(ends, 300) : setTimeout(() => setLeaving((all) => all.filter((o) => o.id !== gone.id)), OUT));
      setTimeout(ends, 0);
    }
    wasRef.current = { name, cue, beat };
  }, [name, cue, beat]);
  // On the way: the camera says how long it still is.
  // (And to where: who turns round gets one more frame of the flight that was, and that one was nearly there.)
  flightRef.current.togo = (s, to) => to === name && cues.forEach((at, n) => at < 0 && s <= -at && pass(n + 1));
  useEffect(() => {
    if (!lit || !shown) return undefined;
    if (still) return pass(2);
    // At the very beginning they wait until that sentence is gone: by the film's own clock, that may still be a video, or not be there yet. (It isn't coming? Then neither do they wait.)
    if (begins) {
      const from = performance.now();
      const id = setInterval(() => {
        const t = flightRef.current.since?.('moment') ?? (performance.now() - from > NEVER ? AWAY : 0);
        THEN.forEach((at, n) => t >= at && pass(n + 1));
        if (t >= THEN[1]) clearInterval(id);
      }, 50);
      return () => clearInterval(id);
    }
    const timers = cues.map((at, n) => setTimeout(() => pass(n + 1), Math.max(at, 0) * 1000));
    return () => timers.forEach(clearTimeout);
  }, [name, lit, shown, still]);
  // What stood in the page before there was any code (first.js).
  const heard = name === 's:0' && shown ? begins || cue >= 1 : null;
  useLayoutEffect(() => {
    if (heard !== false && !begins) firstGoes(heard);
  }, [heard]);
  if (!shown) return null;
  return (
    <>
      {begins ? <Unfinished flightRef={flightRef} frame={arrange(said.scene).film} onThere={() => firstGoes(true)} /> : null}
      {leaving.filter((o) => o.name !== name).map((o) => <Words key={o.id} name={o.name} cue={o.cue} beat={o.beat} depth={1} gone stays={roomOf(saidAt(o.name).scene) === roomOf(said.scene)} swift={saidAt(o.name).scene === 'onfilm' && said.scene === 'rounds'} flightRef={flightRef} />)}
      <Words key={name} name={name} cue={cue} beat={beat} there={lit} depth={lit ? depth : 1} flightRef={flightRef} onLeave={onLeave} asked={asked} onPath={onPath} onRead={onRead} doored={doored} still={still} />
    </>
  );
}
