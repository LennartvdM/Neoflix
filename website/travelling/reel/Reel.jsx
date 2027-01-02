/**
 * Reel.jsx — where the session film can be seen, and what asks it to play (reel.js has the film itself; README.md).
 *
 * `Reel`: its frame. On a page that is the cartoon's own place, at the top of the column: while the film plays the cartoon makes way for it, so nothing in the text moves. Without a column it lies at the
 * foot of the window, and in the story itself it comes up large, out of the card or the screen that was pressed. `Seen`: a large one in the text, on the page about a session. `FilmAt`: a way to a moment of it, and `Said`: a quote one can press and hear; both are links to the page with the film,
 * for when somebody wants a new tab, or the site has no film.
 */
import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { assetUrl as media } from '../../lib/utils/assetUrl';
import { SESSION_SHEET } from '../../system/content/films.js';
import { filmAt } from '../../wider/content/places.js';
import { LENGTH, STRETCHES, clock, cueOf, stillAt, stretchAt } from './moments.js';
import { FADES, FILE, cameFrom, close, element, holds, hops, isOn, lengthOf, minds, moves, press, puts, seeks, stands, subtitles, useReel, waitsThere } from './reel.js';
import { subtitleAt } from './subtitles.js';
import './reel.css';

const Signs = lazy(() => import('./Signs.jsx')); // (the small buttons in the picture)

/** Play from second `at`; whether it can (reel.js, `press`). */
export const playFrom = (at, more) => press(at, { poster: media(stillAt(at)), ...more });
/** From second `at` of the film, to second `to` or on and on. */
export function FilmAt({ at, to, host, children, ...rest }) {
  const plays = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const { left, top, right, bottom } = (event.currentTarget.closest('figure')?.querySelector('i') || event.currentTarget).getBoundingClientRect();
    if (playFrom(at, { to, host, from: [left, top, right, bottom] })) event.preventDefault();
  };
  return <a href={filmAt(at)} target="_blank" rel="noopener" onClick={plays} {...rest}>{children}</a>;
}

const BEFORE = 0.35; // s: the subtitles' times are right to half a second
/** The last second of a few quotes: a press on one of them plays on to there. */
export const endOf = (lines) => (cueOf(lines.at(-1).text)?.end ?? 0) + BEFORE;
/** What somebody says in the film, word for word: press it, and one hears it. While it is being said a line runs along under it. */
export function Said({ text, to }) {
  const cue = cueOf(text);
  const along = useReel((s) => (cue && s.on && s.t >= cue.t - BEFORE - 0.1 && s.t < cue.end + 0.1 ? Math.round(Math.max(0, Math.min(1, (s.t - cue.t) / (cue.end - cue.t))) * 50) / 50 : -1));
  const said = `“${text}”`; // (the marks say: this is word for word)
  if (!FILE || !cue) return said;
  return <FilmAt at={Math.max(0, cue.t - BEFORE)} to={to} className={`trv-said${along >= 0 ? ' now' : ''}`} style={along >= 0 ? { '--along': along } : undefined} title={`Hear it, at ${clock(cue.t)} in the film`}>{said}</FilmAt>;
}

/** A picture of the film at second `t`, out of the one sheet with all of them (scripts/film-web.mjs); nothing without that sheet. */
const Shot = ({ t }) => {
  if (!SESSION_SHEET) return null;
  const { file, every, across, down } = SESSION_SHEET;
  const n = Math.min(across * down - 1, Math.round(t / every));
  return <i className="trv-reel__shot" style={{ backgroundImage: `url("${media(file)}")`, backgroundSize: `${across * 100}% ${down * 100}%`, backgroundPosition: `${((n % across) / (across - 1)) * 100}% ${(Math.floor(n / across) / (down - 1)) * 100}%` }} />;
};

/** The whole film as a line, a piece for every chapter: point at it and it says what is there, press or drag and the film goes there. (For the keyboard and a screen reader it is a slider.) */
function Line({ t, all }) {
  const [over, setOver] = useState(null); // the second under the pointer
  const points = (event) => {
    if (event.pointerType === 'touch') return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setOver(Math.max(0, Math.min(all, ((event.clientX - left) / width) * all)));
  };
  const at = over == null ? -1 : stretchAt(over);
  return (
    <div className="trv-reel__line" onPointerMove={points} onPointerLeave={() => setOver(null)}>
      {STRETCHES.map((x) => <i key={x.at} className={x.n === at ? 'over' : undefined} style={{ left: `${(x.at / all) * 100}%`, width: `${((x.to - x.at) / all) * 100}%`, '--of': Math.max(0, Math.min(1, (t - x.at) / (x.to - x.at))) }} />)}
      <input type="range" min="0" max={all} step="1" value={t} onChange={(event) => seeks(Number(event.target.value))} aria-label="Where in the film" aria-valuetext={`${clock(t)} of ${clock(all)}: ${STRETCHES[stretchAt(t)].says}`} />
      {over == null ? null : <span className="trv-reel__there" style={{ '--x': over / all }} aria-hidden="true"><Shot t={over} /><b>{clock(over)}</b> {STRETCHES[at].says}</span>}
    </div>
  );
}

/** What one holds it with: under the picture, and on the whole screen over its foot. */
function Holds({ frame, closes }) {
  const [t, plays, rests, fails] = [useReel((s) => Math.floor(s.t * 4) / 4), useReel((s) => s.plays), useReel((s) => s.rests), useReel((s) => s.fails)];
  const reads = useReel((s) => s.subtitles);
  const all = lengthOf(LENGTH);
  const large = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (frame.current.requestFullscreen) return void frame.current.requestFullscreen().catch(() => {});
    return void element().webkitEnterFullscreen?.(); // (an iPhone has only this)
  };
  const n = stretchAt(t);
  const next = STRETCHES[n + 1];
  return (
    <div className="trv-reel__holds">
      <button type="button" className={plays ? 'hold' : 'play'} onClick={holds} aria-label={plays ? 'Hold the film' : 'Play the film'} title={plays ? 'Hold' : rests ? 'Hear more' : 'Play'} />
      <Line t={t} all={all} />
      <button type="button" className="subs" onClick={subtitles} aria-pressed={reads} aria-label="Subtitles in English" title={reads ? 'Without subtitles' : 'With subtitles'} />
      <button type="button" className="large" onClick={large} aria-label="On the whole screen, or back" title="On the whole screen" />
      {closes ? <button type="button" className="away" onClick={close} aria-label="Close the film" title="Close" /> : null}
      <p>{fails ? <>It doesn’t play here. <a href={`${FILE}#t=${Math.floor(t)}`} target="_blank" rel="noopener">Open the film by itself</a></> : <><b>{clock(t)}</b> {STRETCHES[n].says}</>}</p>
      {next && !fails ? <button type="button" className="next" onClick={() => press(next.at)} title={`On to: ${next.says}`} aria-label={`On to the next part: ${next.says}`}>Next part</button> : null}
    </div>
  );
}

/** The film's chapters, beside the large one: the one that is on says where these pages go on about it. */
function Chapters({ onRead }) {
  const at = useReel((s) => stretchAt(s.t));
  const ref = useRef(null);
  useEffect(() => { // (the list only, not what it stands in)
    const li = ref.current.children[at];
    ref.current.scrollTo({ top: li.offsetTop - ref.current.clientHeight / 3, behavior: 'smooth' });
  }, [at]);
  return (
    <ol ref={ref} className="trv-reel__chapters" aria-label="What’s in the film">
      {STRETCHES.map((x) => (
        <li key={x.at} className={x.n === at ? 'now' : undefined}>
          <button type="button" onClick={() => press(x.at)} aria-current={x.n === at || undefined}><Shot t={x.shows} /><b>{clock(x.at)}</b><span>{x.says}</span></button>
          {x.n === at && onRead ? x.about.map(({ page, part, says }) => <button key={page + part} type="button" className="about" data-peek={`/questions/${page}#${part}`} onClick={() => { close(); onRead({ page, part }); }}><b>Read</b><span>{says}</span></button>) : null}
        </li>
      ))}
    </ol>
  );
}

/** What is being said, in English. */
function Subtitle() {
  const text = useReel((s) => (s.subtitles ? subtitleAt(s.t) : ''));
  return text ? <p className="trv-reel__subtitle"><q><span>{text}</span></q></p> : null;
}

/** The picture, in the frame it is for now. `onRead`: to what a sign in it is about. */
function Picture({ host, onRead, children }) {
  const ref = useRef(null);
  const [is, waits] = [useReel((s) => s.on && s.host === host), useReel((s) => s.waits)];
  useLayoutEffect(() => stands(host, ref.current), [host]);
  useLayoutEffect(() => { if (is) puts(ref.current); }, [is]);
  const goes = (sign) => { if (document.fullscreenElement) document.exitFullscreen(); waitsThere(); onRead(sign); };
  return <div ref={ref} className={`trv-reel__picture${is && waits ? ' waits' : ''}`} onClick={(event) => { if (event.target === element()) holds(); }}>{is ? <>{onRead ? <Suspense fallback={null}><Signs onPress={goes} /></Suspense> : null}<Subtitle /></> : children}</div>;
}

/** The frame that goes with a page. `place`: 'column' (in the cartoon's place), 'foot' (of the window), or 'stage' (large, over the story). `onRead`: to a part of a page, or a sheet on it. */
/* `peeks`: what shows a page before one goes there (peek/door.jsx). It is handed in: a drawing on a page can hold the film, a peek can hold that drawing, and files that ask for each other in a ring can't go into Framer. */
export function Reel({ place, onRead, peeks: Peeks }) {
  const is = useReel((s) => s.on && s.host === 'side');
  const [there, setThere] = useState(false); // (and a moment longer, while it fades)
  const ref = useRef(null);
  useEffect(() => {
    if (is) { setThere(true); return undefined; }
    const id = setTimeout(() => setThere(false), FADES);
    return () => clearTimeout(id);
  }, [is]);
  // Over the story it grows out of what was pressed: a card, or the screen in the room. And as long as it is there it has the keyboard.
  const large = place === 'stage';
  const signs = onRead && ((sign) => { if (large) close(); onRead(sign); });
  useLayoutEffect(() => {
    if (!is || !large) return undefined;
    const was = document.activeElement;
    const [picture, box] = [ref.current.querySelector('.trv-reel__picture'), cameFrom()];
    ref.current.querySelector('button').focus({ preventScroll: true });
    if (box && picture.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const to = picture.getBoundingClientRect();
      const [x, y] = [(box[0] + box[2] - to.left - to.right) / 2, (box[1] + box[3] - to.top - to.bottom) / 2];
      picture.animate([{ transform: `translate(${x}px, ${y}px) scale(${(box[2] - box[0]) / to.width}, ${(box[3] - box[1]) / to.height})` }, { transform: 'none' }], { duration: 720, easing: 'cubic-bezier(0.22, 0.9, 0.24, 1)' });
    }
    return () => { if (was?.isConnected && was !== document.body) was.focus({ preventScroll: true }); };
  }, [is, large]);
  // Escape shuts the film first, and the page only after that.
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape' && isOn() && !document.fullscreenElement && !document.querySelector('.trv-reel .pk:not(.goes), .pk[data-in=film]:not(.goes)')) { event.stopImmediatePropagation(); event.preventDefault(); close(); }
      if (!large || !isOn() || event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.('input')) return;
      // (Large over the story the keys are the film's: to walk on one closes it first.)
      const does = { ' ': () => !event.target.closest?.('button, a') && (holds(), true), ArrowLeft: () => hops(-5), ArrowRight: () => hops(5), ArrowUp: () => true, ArrowDown: () => true }[event.key];
      if (does) { event.stopImmediatePropagation(); if (does() !== false) event.preventDefault(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
  // (Nor does the wheel or a swipe over it move the story behind it.)
  useEffect(() => {
    if (!large || !ref.current) return undefined;
    const stays = (event) => event.stopPropagation();
    const all = ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup'];
    all.forEach((what) => ref.current.addEventListener(what, stays, { passive: true }));
    const el = ref.current;
    return () => all.forEach((what) => el.removeEventListener(what, stays));
  }, []);
  useEffect(() => close, []); // (back in the story it doesn't talk on)
  if (!FILE) return null;
  return (
    <section ref={ref} className={`trv-reel ${place}${is ? ' on' : there ? ' goes' : ''}`} aria-label="The film of a session" aria-hidden={is ? undefined : true} inert={is ? undefined : ''}
      onClick={(event) => { if (large && event.target === ref.current) close(); }} onPointerEnter={() => minds(true)} onPointerLeave={() => minds(false)} onFocus={() => minds(true)} onBlur={() => minds(false)}>
      {large ? <div className="trv-reel__own"><Picture host="side" onRead={signs} /><Holds frame={ref} closes /></div> : <><Picture host="side" onRead={signs} /><Holds frame={ref} closes /></>}
      {large ? <><Chapters onRead={onRead} />{Peeks ? <Peeks page={ref} /> : null}</> : null}
    </section>
  );
}

/** A large one in the text, with a picture of the film on it until somebody presses it. Once it has gone out of sight the film goes on beside the text. */
export function Seen({ says, onRead }) {
  const ref = useRef(null);
  const is = useReel((s) => s.on && s.host === 'text');
  useEffect(() => { // somebody came for a moment of it (`filmAt` in wider/content/places.js): it is said once, and then it is out of the address
    const url = new URL(window.location.href);
    const at = url.searchParams.get('film');
    if (at == null) return undefined;
    url.searchParams.delete('film');
    try { window.history.replaceState(window.history.state, '', url); } catch { /* (a sandboxed frame may refuse) */ }
    const goes = requestAnimationFrame(() => {
      const [el, all] = [ref.current, ref.current.closest('.trv-pg__scroll')];
      const [box, sees] = [el, all].map((one) => one.getBoundingClientRect());
      all.scrollTo({ top: all.scrollTop + box.top - sees.top - Math.max(0, (sees.height - box.height) / 2) });
      playFrom(Math.max(0, Number(at) || 0), { host: 'text' }); // (a browser may want a press first: then it stands there, ready)
    });
    return () => cancelAnimationFrame(goes);
  }, []);
  useEffect(() => {
    if (!is) return undefined;
    const sees = new IntersectionObserver(([{ isIntersecting }]) => { if (!isIntersecting && !document.fullscreenElement) moves('side'); }, { threshold: 0.2 });
    sees.observe(ref.current);
    return () => sees.disconnect();
  }, [is]);
  return (
    <div ref={ref} className={`trv-reel text${is ? ' on' : ''}`} onPointerEnter={() => minds(true)} onPointerLeave={() => minds(false)}>
      <Picture host="text" onRead={onRead}>
        <FilmAt at={0} host="text" className="trv-reel__begin" aria-label={says}><img src={media(stillAt(114))} alt="" /><i /></FilmAt>
      </Picture>
      {is ? <Holds frame={ref} /> : <p className="trv-reel__says">{says}</p>}
    </div>
  );
}
