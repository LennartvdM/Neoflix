import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Opening from './Opening.jsx';
import { IN } from './opening.js';
import { leftWalk } from '../walk.js';
import { BACK, INTO, LIES as REST, lands } from '../into.js';
import { makePace } from './pace.js';
import { ringIn } from './ring.js';

/**
 * The film: one canvas over the whole stage, behind the caption and the
 * glass. It plays the scene it is told to (`scene`, `unit`); `back` says
 * it has been told already: it is there at once.
 * `begins`: this is where the film itself begins. `round`: how often it has begun anew (autoplay.js).
 *
 * Until the film is there the first seconds of it are a video (Opening.jsx): the film takes over from it, at the second it is at.
 *
 * `flightRef` is the clock it shares with the camera (Travelling.jsx,
 * useCamera): `lasts` tells the camera how long the flight is, `pace` how
 * much faster time goes for who is in a hurry.
 *
 * It is loaded when the page is there, not with it, and nobody appears while the
 * page is still busy (`OPENS`; the owner, 2026-12-23: "It's better to delay that until the page
 * has comfortably loaded"): the page and its words; an empty room;
 * whatever is heavy, while nothing moves; the pictures come evenly; and they come. Whoever goes on before that
 * does not wait for it. Without WebGL there is
 * no film and `onNone` says so. A machine may take the graphics back (a phone does, from a tab
 * that has been away); what was made on the card is gone then, the light in the room as well. `onLost` says so (and how long it played), once
 * somebody is looking, and the film is put up anew (Travelling.jsx). `still`: no motion (lib/stillness.js). What you
 * were looking at stays as it is; anywhere you go meanwhile is one picture; and
 * when it may move again it goes on from the picture that is there.
 */
const GLIDE = 1.6;
const FIRST = 'moment'; // the scene that is in the video
/** Of the first scene. `even`: so many pictures in a row that take as long as each other; `most`: it waits no longer for those, and `ever`: for all of it; `room`: so long the room is empty at least, fading in included (ms). */
const OPENS = { even: 8, most: 1500, ever: 7000, room: 1500 };
const STAYS = { comes: 7000, ready: 14000 }; // (ms) no longer than this does whoever wants to go on wait for that, from when they first asked: while it is still on its way over the line; once it is here and nearly done
const BREATH = 100; // between one step of what is prepared and the next (ms)
const SHADERS = 6000; // it waits no longer for those (ms): then they are waited for where they are needed, as before
/**
 * Off to a source, the film is put away: a phone has no memory to spare for it. What stays is its last picture, and the second it was
 * at. Coming back, that picture is there at once, and the film goes on from it when it has been made again.
 */
let kept = null;
const LEFT = 1400; // that picture: so many pixels, the longer way
const keeps = (stage, canvas, t, w, h) => {
  const at = stage.leaves(t);
  if (!at || !canvas.width) return null;
  stage.draw(t); // (a canvas is empty again once it has been shown)
  const k = Math.min(1, LEFT / Math.max(canvas.width, canvas.height));
  const picture = Object.assign(document.createElement('canvas'), { width: Math.round(canvas.width * k), height: Math.round(canvas.height * k) });
  picture.getContext('2d').drawImage(canvas, 0, 0, picture.width, picture.height);
  return { at, picture, w, h };
};
/** When the page has loaded, has its letters, and has nothing to do for a moment. */
const settled = async () => {
  if (document.readyState !== 'complete') await new Promise((on) => window.addEventListener('load', on, { once: true }));
  await document.fonts?.ready;
  await new Promise((on) => (window.requestIdleCallback ? window.requestIdleCallback(on, { timeout: 1500 }) : setTimeout(on, 300)));
};
const MOST = 2; // device pixels per pixel, at most
/** A phone has three of them per pixel, and little to draw them with. */
const isLight = () => !!window.matchMedia?.('(pointer: coarse)').matches;
const QUIET = { light: 20, else: 30 }; // pictures a second, then
const HUSH = 1.6; // (s) so long it takes to come to a standstill
/** Of a picture gliding to another place in the window for a page, or back from it, the frame (`x`, `y`, `tall`) at `k` of the way: evenly to the eye, every moment so many times larger or smaller, about the one point that stays where it is. */
const glides = (was, to, k) => {
  let e = lands(k * REST);
  const ratio = to.tall / was.tall;
  if (Math.abs(ratio - 1) > 0.01) e = (ratio ** e - 1) / (ratio - 1);
  return { x: was.x + (to.x - was.x) * e, y: was.y + (to.y - was.y) * e, tall: was.tall + (to.tall - was.tall) * e };
};
/** The stage is a little larger under a page: the same picture in the window, in its px then. */
const sameIn = (at, k, w, h) => ({ x: (at.x - w / 2) * k + w / 2, y: (at.y - h / 2) * k + h / 2, tall: at.tall * k });
const LIES = 1000; // (ms) the page has come to rest by then (into.js), and the picture has glided to its place beside it
/** `?perf`: what it costs, on the page (perf.js). Asked once: the address goes along with where you are. */
const looksIn = typeof window !== 'undefined' && (/[?&]perf\b/.test(window.location.search) || !!window.__PERF);
const density = () => Math.min(window.devicePixelRatio || 1, isLight() ? 2 : 9);
export default function Film({ scene, unit, round = 0, begins, back, next, shown, still, w, h, scale, frame, shownAt, page, flightRef, onNone, onLost }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false); // there is a picture to be seen
  const [plays, setPlays] = useState(false); // and its clock runs
  const timeRef = useRef(0);
  const [left] = useState(() => (leftWalk() && !still ? kept : null));
  const sizeRef = useRef([w, h]);
  sizeRef.current = [w, h];
  const openRef = useRef(true);
  const [opening] = useState(begins); // came in there (`begins` is no longer so once they go on)
  const bakedRef = useRef(null); // the opening as a video
  const looksRef = useRef(null); // whatever says what the look is, when it is another (look.js)
  const calmRef = useRef(null); // everybody is in, or it is not going to play: only then does everything heavy begin
  const [baked, setBaked] = useState(false); // it plays
  if (!calmRef.current) {
    let says;
    calmRef.current = Object.assign(new Promise((on) => { says = on; }), { says: () => says() });
  }
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const playedRef = useRef('');
  const noneRef = useRef(onNone);
  noneRef.current = onNone;
  const lostRef = useRef(onLost);
  lostRef.current = onLost;

  useEffect(() => {
    let live = true;
    kept = null;
    const canvas = canvasRef.current;
    const video = begins && !still ? calmRef.current : null; // that goes first
    Promise.all([video, settled()])
      .then(() => (live ? Promise.all([import('./stage.js'), import('./scenes/index.js')]) : []))
      .then(([stage, scenes]) => {
        if (!live) return;
        const [{ makeStage, before }, { FILM }] = [stage, scenes];
        const makes = () => {
          stageRef.current = makeStage(canvasRef.current, FILM, { shadows: isLight() ? 1024 : 2048, checks: false, airs: false });
          stageRef.current.thrift(isLight());
          if (looksRef.current) stageRef.current.looks(looksRef.current);
        };
        // Its shaders are made while the page goes on (the ring turns): drawn at once, it stood still for each of them.
        const from = performance.now();
        const first = [...before(), makes, () => stageRef.current.airs(), () => stageRef.current.begins(), () => first.push(...stageRef.current.makes(sceneRef.current))];
        const waits = () => {
          if (!live) return;
          if (first.length) {
            // (Without WebGL it is here that it goes wrong.)
            try {
              first.shift()();
            } catch (wrong) {
              console.error(wrong);
              return void noneRef.current();
            }
            setTimeout(waits, 0);
          } else if (stageRef.current.ready() || performance.now() - from > SHADERS) setReady(true);
          else setTimeout(waits, 30);
        };
        setTimeout(waits, 0); // (not in one go with the stage: a tap in between is heard)
      })
      .catch(() => live && noneRef.current());
    return () => {
      live = false;
      if (stageRef.current && leftWalk()) kept = keeps(stageRef.current, canvas, timeRef.current, ...sizeRef.current);
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, []);

  // Whoever wants to go on while all of it is still being made stays for that moment (the owner, 2026-12-29: "scroll protection initially … the initial slide serves as a pacifier"): the film at the next place would have to be made while it moves, and stood
  // still. What is heavy begins at once then, under the video, instead of when everybody is in. True: not yet. `opened`: now one can (Travelling.jsx, `walks`).
  const cameRef = useRef(scene);
  const askedRef = useRef(0);
  flightRef.current.stays = () => {
    if (!opening || still || !shown || plays || scene !== cameRef.current) return false;
    calmRef.current.says();
    askedRef.current ||= performance.now();
    return performance.now() - askedRef.current < (stageRef.current ? STAYS.ready : STAYS.comes);
  };
  useEffect(() => {
    if (!plays) return undefined;
    const id = requestAnimationFrame(() => flightRef.current.opened?.()); // (it has taken over from the video by then)
    return () => cancelAnimationFrame(id);
  }, [plays]);

  // Whoever goes on already is not looking at who comes in, but waiting for the film: then it begins at once.
  useEffect(() => {
    if (scene !== cameRef.current) calmRef.current.says();
  }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    let lost = false;
    const tells = () => {
      if (!lost || document.hidden) return;
      lost = false;
      lostRef.current(timeRef.current);
    };
    const loses = () => {
      lost = true;
      tells();
    };
    canvas.addEventListener('webglcontextlost', loses);
    document.addEventListener('visibilitychange', tells);
    return () => {
      canvas.removeEventListener('webglcontextlost', loses);
      document.removeEventListener('visibilitychange', tells);
    };
  }, []);

  // Asked when a flight begins, before the scene is told to play.
  const lastedRef = useRef(0);
  // Null: it is still being made, and says so itself once it can go (`sets`). Only from the opening: who came in by a link sees no picture
  // yet, and once it is there it is simply there (`here`), so nobody has to wait for that.
  // By a link (Travelling.jsx, `moveTo`): from anywhere to anywhere.
  const comes = () => (flightRef.current.anew ? 'anew' : flightRef.current.skips === scene ? 'skip' : back ? 'end' : 'start');
  flightRef.current.lasts = () => {
    if (!ready && opening && shown && !still) return null;
    const s = ready && shown && !still && stageRef.current;
    lastedRef.current = s ? s.lasts(scene, timeRef.current, comes(), unit) : 0;
    return lastedRef.current;
  };

  // For the words that stand in the picture (Words.jsx): how far off a scene's
  // room is now, and where a point of the scene is, in the stage's pixels.
  // Whether everybody of the first scene has come in: in the video, or in the film where that doesn't play (the second sentence waits for it).
  flightRef.current.allIn = () => (plays ? timeRef.current : bakedRef.current?.on() ? bakedRef.current.time() : 0) >= IN;
  flightRef.current.clock = () => (plays ? timeRef.current : bakedRef.current?.on() ? bakedRef.current.time() : stageRef.current || opening ? 0 : null);
  // The story run back to its beginning (rewind.js), from its place `from`; `to`: where the picture is there. `done` once there is only the ring on the floor; then it is begun anew. With nothing: not, after all. False: there is no film to do it with.
  flightRef.current.rewinds = (from, to, done) => {
    const s = ready && plays && shown && !still && stageRef.current;
    endsRef.current = null;
    if (from == null) return !!stageRef.current?.stays();
    if (!s) return false;
    endsRef.current = { at: timeRef.current + s.rewinds(from, timeRef.current, to), done };
    return true;
  };
  flightRef.current.away = (name) => stageRef.current?.away(name) ?? null;
  flightRef.current.says = (name) => (still ? -1 : (stageRef.current?.says(name) ?? -1));
  flightRef.current.prints = (name) => (still ? null : stageRef.current?.prints(name) ?? null);
  flightRef.current.names = (name) => stageRef.current?.names(name) ?? null;
  flightRef.current.opens = (name) => stageRef.current?.opens(name) ?? null;
  flightRef.current.picks = (name, n) => !still && stageRef.current?.picks(name, n);
  flightRef.current.holds = (name) => !still && !!stageRef.current?.holds(name);
  // What leads to a part of the text (Leads.jsx): which of `names` is there, where it is, and that it is pointed at.
  flightRef.current.leadAt = (names, point, slack = 0) => (open && shown && stageRef.current?.leadAt(names, point, slack, timeRef.current)) || null;
  flightRef.current.leadBox = (name) => (open && shown && stageRef.current?.leadBox(name, timeRef.current)) || null;
  flightRef.current.leadCrowd = () => (open && shown && stageRef.current?.leadCrowd(timeRef.current)) || [];
  flightRef.current.leads = (name) => stageRef.current?.leads(name);
  flightRef.current.looks = (el) => {
    looksRef.current = el;
    stageRef.current?.looks(el);
  };
  flightRef.current.open = open && shown; // whether there is a film to be seen at all
  flightRef.current.where = (...point) => {
    const p = stageRef.current?.where(...point);
    return p && Number.isFinite(p.x + p.y) ? p : null; // (before its first picture the camera stands nowhere yet)
  };

  const { x, y, tall } = frame;
  // The opening is the film as well, until there is one: for a page it glides along in the same way, with the same clock.
  const bakedWas = useRef(null);
  useLayoutEffect(() => {
    const was = bakedWas.current;
    const to = { x, y, tall };
    bakedWas.current = { at: () => to, w, h, shownAt, page };
    if (!was || was.page === page || was.w !== w || was.h !== h || still || !bakedRef.current?.on()) return void bakedRef.current?.lies(to);
    const from = sameIn(was.at(), was.shownAt / shownAt, w, h);
    const { waits, lands: takes } = (page ? INTO : BACK).film;
    const began = performance.now();
    const at = () => { const k = (performance.now() - began - waits) / takes / REST; return k < 1 ? glides(from, to, k) : to; };
    bakedWas.current.at = at;
    let raf = 0;
    const goes = () => {
      bakedRef.current?.lies(at());
      if (at() !== to) raf = requestAnimationFrame(goes);
    };
    goes();
    return () => cancelAnimationFrame(raf);
  }, [x, y, tall, w, h, shownAt, page, still]);
  const endsRef = useRef(null); // when it has been run back
  const ratioRef = useRef(1);
  const givesRef = useRef({ ratio: 1, thrift: isLight(), shadows: true });
  const paceRef = useRef(null);
  paceRef.current ||= makePace({ thrift: isLight() });
  // In the same window the picture glides to another place in it (`GLIDE`
  // seconds, with the journey); in another window it is simply there.
  const glideRef = useRef(null);
  const placed = () => {
    const g = glideRef.current;
    const { lands: takes, waits } = g?.by || {};
    const k = !g ? 1 : g.by ? (g.began == null ? 0 : (performance.now() - g.began - waits) / takes / REST) : (timeRef.current - g.from) / GLIDE;
    if (k >= 1) glideRef.current = null;
    // For a page, or back from it, it goes with the page's clock (into.js).
    if (g?.by && k < 1) return glides(g.was, { x, y, tall }, k);
    const e = k * k * (3 - 2 * k);
    const at = (f) => (k < 1 ? g.was[f] + ({ x, y, tall }[f] - g.was[f]) * e : { x, y, tall }[f]);
    return { x: at('x'), y: at('y'), tall: at('tall') };
  };
  const placedRef = useRef(placed);
  placedRef.current = placed;
  const wasRef = useRef(null);
  useEffect(() => { canvasRef.current.placed = () => placedRef.current(); }, []); // (for scripts/travelling-into.mjs)
  const bareRef = useRef({ key: '', since: 0 });
  const fit = () => stageRef.current.size(w, h, Math.min(MOST, scale * density()) * ratioRef.current, placed());
  const fitRef = useRef(fit);
  fitRef.current = fit;

  /** The film takes over from the video, from one picture to the next. (Side by side they would be there twice: the film moves on. So its own picture is there at once as well, also where that was only just coming up.) */
  const takes = () => {
    const baked = bakedRef.current;
    if (!baked?.on()) return void baked?.gives();
    timeRef.current = baked.time();
    stageRef.current.draw(timeRef.current);
    const { style } = canvasRef.current;
    Object.assign(style, { transition: 'none', opacity: 1 });
    setTimeout(() => Object.assign(style, { transition: '', opacity: '' }), 300); // (by then it is `shown`)
    baked.gives();
  };

  // Told in the same breath as the camera: the journey begins with the hop.
  useEffect(() => {
    if (!ready) return;
    const was = wasRef.current;
    if (was && was.w === w && was.h === h && was.scale === scale && !still && !flightRef.current.anew) {
      if (was.y !== y || was.tall !== tall || was.x !== x || was.shownAt !== shownAt) {
        // (The stage is a little larger under a page: the picture begins where it was in the window.)
        glideRef.current = { was: sameIn(was.at(), was.shownAt / shownAt, w, h), from: timeRef.current, by: was.page !== page ? (page ? INTO : BACK).film : null };
      }
    } else glideRef.current = null;
    wasRef.current = { w, h, scale, x, y, tall, shownAt, page, at: placed };
    fit();
    if (still) {
      // Stopped on the way: then you are there. Stopped where you are: not a hair moves.
      const here = playedRef.current === `${scene} ${unit}` && stageRef.current.arrived(timeRef.current);
      if (here) stageRef.current.draw(timeRef.current);
      else timeRef.current = stageRef.current.still(scene, unit);
      playedRef.current = `${scene} ${unit}`;
      openRef.current = false;
    } else {
      // A link to an answer: the card gives it at once, so the film is there too.
      // Who is in the video: the film has them, exactly there, and then it goes on with them.
      if (bakedRef.current?.on() && scene !== FIRST) {
        if (openRef.current) stageRef.current.go(FIRST, 0, 0, 'start');
        openRef.current = false;
        takes();
      }
      const opens = openRef.current && !begins;
      // On to another before it had begun: then it begins with that.
      if (!openRef.current && playedRef.current !== `${scene} ${unit}`) {
        setOpen(true);
        setPlays(true);
      }
      playedRef.current = `${scene} ${unit}`;
      openRef.current = false;
      if (flightRef.current.sets) flightRef.current.sets(opens ? 0 : (lastedRef.current = stageRef.current.lasts(scene, timeRef.current, comes(), unit)));
      stageRef.current.go(scene, unit, timeRef.current, opens ? (back ? 'end' : 'here') : comes());
      flightRef.current.skips = null;
      flightRef.current.anew = false;
      if (opens && left) stageRef.current.resumes(left.at, timeRef.current);
      stageRef.current.draw(timeRef.current);
    }
  }, [ready, scene, unit, round, still, w, h, scale, x, y, tall, shownAt, page]);

  // It opens: the empty room; everything that takes long, while nothing moves; and then it begins.
  const begin = () => {
    takes();
    setPlays(true);
  };
  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    if (!ready || plays) return undefined;
    if (still) {
      setOpen(true);
      setPlays(true);
      return undefined;
    }
    let raf = 0;
    const from = performance.now();
    // One thing at a time, and each until the machine has really done it
    // (`done`): what it is asked for it only puts in line, and says yes.
    const first = [() => setOpen(true), () => stageRef.current.films(), () => first.unshift(...stageRef.current.parts()), () => nextRef.current && first.push(...stageRef.current.steps(nextRef.current, true))];
    let [seen, since, asked] = [0, 0, 0];
    const took = [];
    const looks = () => {
      raf = requestAnimationFrame(looks);
      const now = performance.now();
      if (now - from > OPENS.ever) return void begin();
      if (!stageRef.current.ready()) return;
      if (first.length) {
        first.shift()();
        seen ||= now;
        // Until all of that is done the picture that is there stays.
        if (first.length) return void stageRef.current.done(); // (asks)
      } else {
        since ||= now;
        if (asked) took.push(now - asked);
        const lately = took.slice(-OPENS.even);
        const even = lately.length === OPENS.even && Math.max(...lately) < Math.max(50, 1.5 * Math.min(...lately));
        if ((even || now - since > OPENS.most) && now - seen > OPENS.room) return void begin();
        asked = now;
      }
      seen ||= now;
      stageRef.current.draw(timeRef.current);
      stageRef.current.done(); // (asks)
    };
    raf = requestAnimationFrame(looks);
    return () => cancelAnimationFrame(raf);
  }, [ready, plays, still]);

  // The scene that is likely next is built while nothing moves.
  useEffect(() => {
    if (!ready || !plays || !next) return undefined;
    let [timer, steps] = [0, null];
    const goes = () => {
      if (!stageRef.current) return;
      if (steps) steps.shift()();
      else steps = [...stageRef.current.steps(next), ...stageRef.current.readies()];
      if (steps.length) timer = setTimeout(goes, BREATH);
    };
    timer = setTimeout(goes, 2600 + lastedRef.current * 1000);
    return () => clearTimeout(timer);
  }, [ready, plays, next]);

  useEffect(() => {
    if (!ready || !plays || !shown || still) return undefined;
    let raf = 0;
    let last = 0;
    let perf = null;
    let live = true;
    const share = (k) => {
      const was = ratioRef.current;
      ratioRef.current *= k;
      fitRef.current();
      ratioRef.current = was;
    };
    if (looksIn) import('./perf.js').then(({ makePerf }) => live && (perf = makePerf({ stage: stageRef.current, canvas: canvasRef.current, tries: share })));
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (perf?.busy) return void (last = lasted = 0);
      // On a phone the text lies over the whole of it (Page.jsx, `tucks`): nothing is drawn until it is to be seen again. Whoever was on their way does get there: their clock runs on.
      // (They were drawn until then, for seconds, and just while somebody began to scroll.)
      if (flightRef.current.covered && !glideRef.current) {
        if (last && !stageRef.current.arrived(timeRef.current)) timeRef.current += Math.min((now - last) / 1000, 0.1) * flightRef.current.pace;
        lasted = 0;
        return void (last = now);
      }
      // Beside a page somebody is reading, once everybody is where they were going and nobody points at them: fewer pictures a second will do. It keeps a phone cool.
      const { bare, lean, point } = flightRef.current;
      const quiet = !!bare && !lean && !point && now - bareRef.current.since > LIES && !glideRef.current && stageRef.current.arrived(timeRef.current);
      if (quiet && last && now - last < 1000 / (isLight() ? QUIET.light : QUIET.else) - 6) return;
      // Time runs on by what was really there to see: not while the tab was away.
      const step = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      // (Beside some sections it stands still, threads.js. It comes to that, and gets going again, by itself: only once everybody is there, and not while somebody points at it.)
      hush += Math.sign((flightRef.current.silent && quiet ? 0 : 1) - hush) * Math.min(step / HUSH, Math.abs((flightRef.current.silent && quiet ? 0 : 1) - hush));
      timeRef.current += step * flightRef.current.pace * hush;
      stageRef.current.clips(!bare, step);
      // A machine that cannot keep up gives something up (pace.js).
      // Before it is drawn: another size empties the canvas.
      // With a page open only a strip of it is to be seen (Travelling.jsx, `bare`). More, or another one: at once, and all of it. Less: once the page lies still.
      const key = bare ? `${bare.x} ${bare.y} ${bare.w} ${bare.h}` : '';
      if (key !== bareRef.current.key) {
        bareRef.current = { key, since: now };
        stageRef.current.bares(null);
      } else if (bare && now - bareRef.current.since > LIES) stageRef.current.bares(bare);
      const gives = step && !quiet && paceRef.current(step);
      if (gives) {
        givesRef.current = gives;
        if (ratioRef.current !== gives.ratio) {
          ratioRef.current = gives.ratio;
          fitRef.current();
        }
        stageRef.current.thrift(gives.thrift);
        stageRef.current.shadows(gives.shadows);
      }
      if (glideRef.current) {
        glideRef.current.began ??= now;
        stageRef.current.look(placedRef.current());
      }
      stageRef.current.leans(flightRef.current.lean);
      // (To a page it goes quiet once it has landed; back from it, it has its colours as it goes.)
      const moves = glideRef.current?.by;
      if (moves !== INTO.film || now - glideRef.current.began > moves.waits + moves.lands) stageRef.current.calms(flightRef.current.calm, moves === BACK.film);
      stageRef.current.points(flightRef.current.point);
      const ends = endsRef.current;
      if (ends && timeRef.current >= ends.at) {
        endsRef.current = null;
        stageRef.current.draw(timeRef.current);
        return void ends.done();
      }
      if (!perf) return void stageRef.current.draw(timeRef.current);
      const between = lasted ? (now - lasted) / 1000 : 0;
      lasted = now;
      const ours = perf.draws(() => stageRef.current.draw((timeRef.current += perf.busy ? 1 / 60 : 0)));
      perf.frame(between, ours, { place: playedRef.current, moves: !stageRef.current.arrived(timeRef.current), is: givesRef.current });
    };
    let lasted = 0;
    let hush = 1; // how fast it goes beside such a section
    raf = requestAnimationFrame(tick);
    return () => {
      live = false;
      perf?.dispose();
      cancelAnimationFrame(raf);
    };
  }, [ready, plays, shown, still]);

  // Until then: the ring they will stand in, and it draws itself. (A gleam ran round it for as long as nobody came. The owner, 2026-12-28: "distracting", and it
  // lay over the people. With the opening as a video there is hardly a wait left to fill.)
  const [first] = useState(begins);
  const line = first && !plays ? ringIn(frame) : null;
  const [gone, setGone] = useState(false); // the picture it was left at
  useEffect(() => {
    if (!open || !left) return undefined;
    const id = setTimeout(() => setGone(true), 750); // (the film has come up over it)
    return () => clearTimeout(id);
  }, [open]);
  // Whoever stops the film, or looks at something else, does not get the video either.
  useEffect(() => {
    if (still || !shown) bakedRef.current?.gives();
  }, [still, shown]);
  return (
    <>
      {line ? (
        <svg className={`trv-ring${open || !shown || !(begins || baked) ? ' gone' : ''}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <mask id="trv-ring" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <path d={line.round} pathLength="1" fill="none" stroke="#fff" strokeWidth={line.wide} />
          </mask>
          <path d={line.ring} fill="#fff" fillRule="evenodd" mask="url(#trv-ring)" />
        </svg>
      ) : null}
      {left && !gone && shown && left.w === w && left.h === h ? <div className="trv-left" ref={(el) => el?.replaceChildren(left.picture)} aria-hidden="true" /> : null}
      <canvas ref={canvasRef} className={`trv-film${open && shown ? ' shown' : ''}`} data-plays={plays || undefined} aria-hidden="true" />
      {/* (Once the film itself plays it never comes back: after a pause it was put there anew, and played on top of wherever one was. The owner, 2027-01-02.) */}
      {first && !still && !plays ? <Opening frame={frame} w={w} h={h} light={isLight()} api={bakedRef} begun={() => setBaked(true)} calm={calmRef.current.says} /> : null}
    </>
  );
}
