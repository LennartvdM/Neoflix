import React, { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import CrossSection from './CrossSection.jsx';
import { Link } from 'react-router-dom';
import { prefersReducedMedia } from '../lib/utils/reducedMedia';
import { setStill, useStill } from '../lib/stillness';
import { assetUrl as media } from '../lib/utils/assetUrl';
import Film from './film/Film.jsx';
import WordsIn, { beatsAt, saidAt } from './Words.jsx';
import Leads from './Leads.jsx';
import { arrange, besidePage } from './captions.js';
import { BACK } from './into.js';
import { QUESTIONS, UNITS, TOOLBOX_TREE, STORY, SOURCES, CHAPTER, aloneOf, answerOf, calledOf } from './places.js';
import { leaveWalk, leftWalk, endWalk } from './walk.js';
import { useBacks } from './backs.js';
import Peeks from './peek/door.jsx';
import { Reel, playFrom } from './reel/Reel.jsx';
import { close as shutFilm, useReel } from './reel/reel.js';
import { LAST as END, useAutoplay } from './autoplay.js';
import { CONTENTS_PAGE, ORDER, homeOf, pageAddress, pageUnder, partAt, partUnder, readAt, titleOf, toPage, toStory as toStoryAddress } from './site.js';
import { firstGoes } from './first.js';
import {
  LYING,
  STAGE,
  shapeStage,
  isSnug,
  HUB,
  SPAN,
  MAP,
  VIEW,
  CAMERA,
  DEPTHS,
  SEAMS_OPEN_AT,
  START,
  LED_IN,
  FORK,
  askedOf,
  nextAsk,
  CLOSING,
  LAST,
  stationAt,
  centreOf,
  hubAt,
  cameraAt,
  hopTop,
  lens,
  inWindow,
  heldAt,
  laid,
  PILE,
  besideBox,
  beside,
  tracks,
  waysFrom,
  wideCamera,
  SIGN,
  signposts,
  doorTo,
  sceneOf,
  FLIGHT,
  goesBack,
  LAID,
  laidOut,
  satellites,
  walked,
  stepsBetween,
  roundHub,
  storyAt,
  storyBox,
  storyAround,
  storyCamera,
  ledWay,
  stepsToStory,
  stepsFromStory,
  cellOf,
  inWorld,
  isNeighbour,
  addressOf,
  storyAddress,
  placeAt,
} from './world.js';
import { toldOf } from './told.js';
import Told from './tells/Told.jsx';

import { WHEEL, stepper } from './gesture.js';
import { OPENS_AT } from './phone.js';
import './look.css';
import Logo from './Logo.jsx'; // (its styles before the stage's, that say where it stands)
import { lookOf } from './look.js';
import './travelling.css';
import './autoplay.css';
import './into.css'; // (here, and not with the page: the stage needs it before there is one)
import './page.css';

// The page under a place of the story (ONE-SITE.md): only fetched when somebody opens one.
const ASKED = 2000; // (ms) so long ago is only just
/** It gives a little under one's hand, and comes back. */
const gives = (el) => {
  if (!el?.animate || el.getAnimations().some((it) => it.id === 'gives')) return;
  el.animate([{ translate: '0 0' }, { translate: '0 -11px', offset: 0.3, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' }, { translate: '0 0' }], { id: 'gives', duration: 620, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' });
};
const thePage = () => import('./Page.jsx');
const Page = lazy(thePage);

/**
 * The travelling interface: a map of places (a question in a unit), each
 * a station at a fixed spot, joined by dashed tracks. The reader looks
 * at one station at a time.
 *
 *   - Moving is a hop. The camera pulls out until the station you leave
 *     and the one you go to are both in view, crosses over along the
 *     tracks, and comes down on the new one (the owner's direction,
 *     2026-12: "zoom out, and zoom in").
 *   - Staying goes deeper. What lies further on, what the place rests
 *     on and where it stops come up around the station while you stay.
 *   - One gesture is one step.
 *   - The card you leave comes along. It stays in your hand while the
 *     map moves, comes down beside the station you land on, and then
 *     goes under it: a pile, the last card's top showing (the owner,
 *     2026-12: hopping "means you lose your old card").
 *   - It begins on the path. The story (why anyone would want this) is
 *     the first four stations, walked like all the others; the panel
 *     and the route come when the reader reaches the questions.
 *   - It ends on the path too: one step past the last question is a
 *     sentence that hands it over ("Film something you do well").
 *
 * The rules (where stations stand, how the camera hops, what comes up
 * when) are world.js; the words are places.js; this file draws them and
 * listens. The camera is driven per frame, outside React: a hop is a
 * transform on one element, the map itself never re-renders for it.
 */

// `s` is the sentence of the story the reader is on, or null once they
// are among the questions, at (q, u). `led` is how much of the way in
// they walked; `closed` the unit they reached the closing sentence from.
// `pile` is the cards they carry, the last one first: each
// the name of a place ('s:2' a sentence, '3:1' a question in a unit).
const nameOf = (state) => (state.s != null ? `s:${state.s}` : `${state.q}:${state.u}`);
// Leaving a place you were on, its card comes along on top of the pile.
// A card is in one place only: the one you go to is not in the pile.
// Passing over a place without landing leaves the pile as it was.
const carry = (state, to, landed) => [...(landed ? [nameOf(state)] : []), ...state.pile].filter((name, n, all) => name !== to && all.indexOf(name) === n);
// What the film showed where you landed has been told: whoever comes back to the beginning
// has had it (`comesBack`). Going on, its journey is made again, every time (the owner,
// 2026-12-22: the walk is the best part, and it could not be had back).
const toldBy = (state, landed) => (landed ? { ...state.told, [sceneOf(state.s, state.q)]: true } : state.told);

function init(start, onStory) {
  return {
    s: onStory ? start.s ?? 0 : null,
    led: 0,
    closed: null,
    q: start.q,
    u: start.u,
    depth: 1,
    held: false, // the reader set the depth by hand; staying no longer raises it
    step: 0,
    trail: onStory ? [] : [[start.q, start.u]],
    returns: false, // the last step went back
    told: {}, // the scenes of the film that have been seen
    seen: onStory ? {} : { [`${start.q}:${start.u}`]: true },
    pile: [],
    path: onStory ? [] : [start.q], // the questions as they were asked, one after another, since the fork: the way back
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'go': {
      const { q, u } = action;
      if (!inWorld(q, u) || (state.s == null && q === state.q && u === state.u)) return state;
      return {
        ...state,
        s: null,
        // Walked to its end, the way in is walked whole; skipped, it is not.
        led: state.s === LED_IN - 1 ? LED_IN : state.led,
        q,
        u,
        depth: 1,
        held: false,
        step: state.step + 1,
        trail: [...state.trail, [q, u]],
        seen: { ...state.seen, [`${q}:${u}`]: true },
        told: toldBy(state, action.landed),
        // On is on, also from the last question to one that was passed over.
        returns: action.way === 'on' ? false : action.way === 'back' || goesBack(nameOf(state), `${q}:${u}`),
        path: action.way === 'back' ? state.path.slice(0, -1) : q === state.path.at(-1) ? state.path : [...(state.s === FORK ? [] : state.path), q],
        pile: carry(state, `${q}:${u}`, action.landed),
      };
    }
    case 'story': {
      // Onto a sentence of the story (from another, or back from the questions).
      const s = Math.max(0, Math.min(STORY.length - 1, action.s));
      if (s === state.s) return state;
      const end = s === CLOSING;
      return { ...state, s, led: end ? state.led : Math.max(state.led, s), closed: end && state.s == null && state.q === LAST ? state.u : state.closed, depth: 1, held: false, step: state.step + 1, told: toldBy(state, action.landed), returns: goesBack(nameOf(state), `s:${s}`), pile: carry(state, `s:${s}`, action.landed) };
    }
    // Run back to the beginning (autoplay.js): nothing of the story has been told, and nobody came from anywhere.
    case 'again':
      return { ...state, s: 0, depth: 1, held: false, step: state.step + 1, told: {}, returns: false, pile: [], round: (state.round ?? 0) + 1 };
    case 'depth': {
      // `only: 'raise'` is staying (never takes anything away again).
      if (action.only === 'raise' && state.depth >= action.depth) return state;
      const depth = Math.max(1, Math.min(DEPTHS.length, action.depth));
      if (depth === state.depth && !action.hold) return state;
      return { ...state, depth, held: state.held || !!action.hold };
    }
    default:
      return state;
  }
}

/**
 * Under a finger: one swipes (`.touch`). On a phone, and in any window as narrow as one (a preview
 * beside a conversation): from edge to edge, and larger letters (`.pocket`).
 */
const isTouch = () => !!window.matchMedia?.('(pointer: coarse)').matches;
const isPhone = () => (isTouch() ? Math.min(window.innerWidth, window.innerHeight) < 600 : window.innerWidth < 480);
let can3D = null;
const has3D = () => (can3D ??= !!document.createElement('canvas').getContext('webgl2'));
/** A small touch screen that cannot show the film gets a list; everything else the stage (shapeStage). */
const isList = () => isTouch() && window.innerWidth < 932 && !has3D();

/** How far a finger goes before it is a step, in px. */
const SWIPE = 36;
const ZOOMED = 1.02; // from here on the page counts as enlarged

/** The stage takes the window's shape (`shapeStage`) and is scaled to it as one piece. */
/** A stage drawn at two thirds takes its small letters along, to 8 px. They shrink less: by at most `LIFT.most` larger, and nothing where it is at its own size. (The upright stage and the lying one have sizes of their own.) */
const LIFT = { to: 0.96, most: 1.3 };
const lift = (form, scale) => (/upright|lying/.test(form) ? 1 : Math.round(100 * Math.max(1, Math.min(LIFT.most, LIFT.to / scale))) / 100);

function useFit() {
  const measure = () => {
    const phone = isPhone();
    STAGE.phone = phone;
    const scale = phone ? shapeStage(window.innerWidth, window.innerHeight) : shapeStage(window.innerWidth - 32, window.innerHeight - 24);
    const flow = isList();
    return { flow, scale: flow ? 1 : scale, w: STAGE.w, h: STAGE.h, form: `${STAGE.upright ? ' upright' : STAGE.lying ? ` lying${STAGE.w < LYING.tight ? ' tight' : ''}` : isSnug() ? ' snug' : ''}${STAGE.under && !STAGE.upright && !STAGE.lying ? ' low' : ''}${phone ? ' pocket' : ''}${isTouch() ? ' touch' : ''}` };
  };
  const [fit, setFit] = useState(measure);
  useLayoutEffect(() => {
    const onResize = () => setFit(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return fit;
}

// Off, a steady pace, and down again: what lies below passes at one speed.
const CRUISE = 0.3;
const cruise = (t) => (t < CRUISE ? (t * t) / (2 * CRUISE * (1 - CRUISE)) : t > 1 - CRUISE ? 1 - (1 - t) ** 2 / (2 * CRUISE * (1 - CRUISE)) : (t - CRUISE / 2) / (1 - CRUISE));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The camera. Rests where it is told to (`rest`, for the place named
 * `place`); when the place changes it hops:
 * the zoom dips (in log space, so the pull-out feels even) while the
 * point it looks at crosses over, eased so most of the crossing happens
 * high up. A new step during a hop starts the next hop from wherever the
 * camera is. `camRef` always holds where it is now.
 *
 * It also carries the pile (`pileRef`, an element in the map). At rest
 * the pile lies at `under`, the corner of the station you are on. On a
 * hop it does not go with the map: it is held in the window, where the
 * next station will end up. The hop itself ends `aside` of the place, so
 * the station lands beside the card you hold; after `PILE.waitMs` the
 * camera goes on to `rest`, the card still held where it is, and so the
 * station comes over it (`onOver`). Your eyes can stay where they are.
 *
 * THE FLIGHT (the owner, 2026-12-22: "it should be more like in-flight
 * entertainment during the journey"). Where the film has something to tell
 * on the way, the hop takes as long as that takes: the question is asked
 * at take-off, the film plays, and the card comes in with its arrival.
 * `flightRef` is the clock both keep: `lasts()` the film's length in
 * seconds, `pace` how fast time goes, `hurry()` lands within
 * `FLIGHT.hurryMs` (null when there is nothing to hurry). `lasts()` is null while the film is
 * still being made: then nobody leaves (`waits`) until it says how long (`sets`).
 *
 * `onTurn` is called once, `CAMERA.turn` of the way into a hop: from
 * there the station you are going to is the dark one, turning dark as
 * the camera comes down on it.
 */
function useCamera(worldRef, groundRef, place, rest, aside, active, reduced, onLand, onOver, pileRef, under, onTurn, flightRef) {
  const landRef = useRef(onLand);
  landRef.current = onLand;
  const overRef = useRef(onOver);
  overRef.current = onOver;
  const turnRef = useRef(onTurn);
  turnRef.current = onTurn;
  const camRef = useRef(rest);
  // Where the pile is, in the map, and how large.
  const heldRef = useRef(heldAt(rest, inWindow(rest, under)));
  const rafRef = useRef(0);
  const wasActive = useRef(false);
  const placeRef = useRef(place);
  const shapeRef = useRef(`${STAGE.w}:${STAGE.h}`);
  const shape = `${STAGE.w}:${STAGE.h}`;
  useLayoutEffect(() => {
    const el = worldRef.current;
    const see = (cam) => {
      el.style.transform = lens(cam);
      if (groundRef.current) groundRef.current.style.transform = lens(cam);
    };
    // Coming with a card, the camera first comes down beside the place.
    const to = beside(rest, aside);
    // Arriving on the map is not a hop: the camera is simply there.
    const arriving = !wasActive.current;
    wasActive.current = active && !!el;
    const stayed = placeRef.current === place;
    const came = placeRef.current;
    placeRef.current = place;
    // Another window: everything has a new spot in it, at once.
    const reshaped = shapeRef.current !== shape;
    shapeRef.current = shape;
    cancelAnimationFrame(rafRef.current);
    const flight = flightRef.current;
    flight.pace = 1;
    flight.hurry = null;
    flight.sets = null;
    flight.waits = false;
    el?.closest('.trv-stage')?.removeAttribute('data-waits');
    if (!el) {
      camRef.current = rest;
      heldRef.current = heldAt(rest, inWindow(rest, under));
      return undefined;
    }
    const from = { ...camRef.current };
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    const down = inWindow(rest, under);
    const hold = (cam, at) => {
      heldRef.current = heldAt(cam, at);
      if (pileRef.current) pileRef.current.style.transform = laid(heldRef.current);
    };
    if (!active || arriving || reduced || reshaped || (far < 1 && Math.abs(to.s - from.s) < 0.001 && !stayed)) {
      camRef.current = rest;
      see(rest);
      hold(rest, down);
      el.classList.remove('is-hopping', 'is-landing');
      landRef.current(true);
      overRef.current();
      return undefined;
    }
    // Over the map to the place itself, when the station lies beside the
    // card you came with, or something beside the station needs room. The
    // pile stays where it is in the window while the station comes over it
    // (`off`: how far it still is from lying under it).
    const settle = (wait) => {
      const cam0 = { ...camRef.current };
      const off = { x: heldRef.current.x - under.x, y: heldRef.current.y - under.y };
      const over = Math.hypot(off.x, off.y) > 1;
      const ms = over ? PILE.overMs : CAMERA.roomMs;
      const t0 = performance.now() + wait;
      let begun = false;
      const glide = (now) => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms));
        if (!begun && now >= t0) {
          begun = true;
          overRef.current();
        }
        const e = easeInOut(t);
        const cam = { x: cam0.x + (rest.x - cam0.x) * e, y: cam0.y + (rest.y - cam0.y) * e, s: cam0.s + (rest.s - cam0.s) * e };
        camRef.current = cam;
        see(cam);
        heldRef.current = { x: under.x + off.x * (1 - e), y: under.y + off.y * (1 - e), k: 1 };
        if (pileRef.current) pileRef.current.style.transform = laid(heldRef.current);
        if (t < 1) rafRef.current = requestAnimationFrame(glide);
      };
      rafRef.current = requestAnimationFrame(glide);
    };
    if (stayed && !el.classList.contains('is-hopping')) {
      settle(0);
      return () => cancelAnimationFrame(rafRef.current);
    }
    const hop = Math.min(CAMERA.maxMs, CAMERA.ms * (0.8 + 0.2 * Math.sqrt(far / SPAN.x)));
    // The film may still be being made (a slow phone, and somebody who does not wait for it). Then nobody leaves yet: what was
    // said stays, and the way on begins when the film can. (It was a hop of a second then, and the words came down over the whole walk.)
    const lasts = stayed ? 0 : flight.lasts();
    const stage = el.closest('.trv-stage');
    let waits = lasts == null;
    let ms = Math.max(hop, (lasts || 0) * 1000);
    const dip = Math.log(Math.min(from.s, to.s) / hopTop(from, to));
    // With the film you travel in there; without one, over the map.
    const inFilm = flight.filmed && !stayed;
    // The new card is seen when it is past the film's picture, coming down.
    let landing = 0;
    // The dot on the route is where you are: under way as long as you are.
    // (Set on the animation: by now it has begun, at its length in the CSS.)
    const onRoute = (change) => el.closest('.trv-stage').querySelector('.trv-route')?.getAnimations({ subtree: true }).filter((a) => ['left', 'width'].includes(a.transitionProperty)).forEach(change);
    let gone = 0;
    const leaves = () => {
      landing = Math.min(FLIGHT.landMs, ms * 0.32);
      onRoute((a) => a.effect.updateTiming({ duration: ms }));
      flight.hurry = ms < FLIGHT.long ? null : () => {
        const pace = Math.max(1, (ms - gone) / FLIGHT.hurryMs);
        if (pace <= flight.pace) return;
        flight.pace = pace;
        onRoute((a) => a.updatePlaybackRate(pace));
      };
    };
    if (waits) {
      flight.waits = true;
      stage.setAttribute('data-waits', '');
      flight.hurry = () => {}; // (pressed again: it is heard already)
      flight.sets = (secs) => {
        flight.sets = null;
        waits = flight.waits = false;
        stage.removeAttribute('data-waits');
        ms = Math.max(hop, secs * 1000);
        leaves();
      };
    } else leaves();
    let last = performance.now();
    // Where the pile is in the window now: the map leaves, it stays.
    const up = { ...inWindow(from, heldRef.current), k: heldRef.current.k * from.s };
    let turned = false;
    el.classList.remove('is-landing');
    el.classList.add('is-hopping');
    // Taking off: no station is lit until the camera comes down.
    landRef.current(false);
    const frame = (now) => {
      if (waits && !flight.filmed) flight.sets(0); // it did not come
      if (waits) {
        last = now;
        rafRef.current = requestAnimationFrame(frame);
        return;
      }
      // As the film counts: a long frame, or a tab that was away, is no flying time.
      gone += Math.max(0, Math.min(now - last, 100)) * flight.pace;
      last = now;
      const t = Math.min(1, gone / ms);
      if (gone >= ms - landing) el.classList.add('is-landing');
      if (!stayed) flight.togo?.((ms - gone) / 1000, place);
      const e = ms >= FLIGHT.long ? cruise(t) : easeInOut(t);
      if (inFilm) {
        // The card is put down at the place, once you are there.
        const off = FLIGHT.from * (1 - easeOut(Math.max(0, (gone - ms + landing) / landing)));
        const cam = { ...to, x: to.x - off / to.s };
        camRef.current = cam;
        see(cam);
        hold(cam, { x: up.x + (down.x - up.x) * e, y: up.y + (down.y - up.y) * e, k: up.k + (down.k - up.k) * e });
      } else {
      const ls = Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e - dip * Math.sin(Math.PI * t);
      const cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, s: Math.exp(ls) };
      camRef.current = cam;
      see(cam);
      hold(cam, { x: up.x + (down.x - up.x) * e, y: up.y + (down.y - up.y) * e, k: up.k + (down.k - up.k) * e });
      }
      // High up, the station you are going to starts to turn dark.
      if (!turned && t >= CAMERA.turn) {
        turned = true;
        turnRef.current();
      }
      if (t < 1) rafRef.current = requestAnimationFrame(frame);
      else {
        el.classList.remove('is-hopping', 'is-landing');
        flight.pace = 1;
        flight.hurry = null;
        landRef.current(true);
        if (aside) settle(PILE.waitMs);
        else overRef.current();
      }
    };
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [place, rest.x, rest.y, rest.s, aside, under.x, under.y, active, reduced, shape]);
  return [camRef, heldRef];
}

/**
 * The station you are on has a fixed size on the map and shows all of
 * what it says, so the type steps down until it fits. Measured with the
 * seams open (their widest), so staying never pushes a line out of the
 * card. Returns the ref to put on the station.
 */
function useFitText(dark) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.style.removeProperty('--fit');
    if (!dark) return undefined;
    const fit = () => {
      el.classList.add('is-measured', 'is-still');
      let scale = 1;
      el.style.removeProperty('--fit');
      while (el.scrollHeight > el.clientHeight + 1 && scale > 0.7) {
        scale -= 0.03;
        el.style.setProperty('--fit', scale.toFixed(2));
      }
      el.classList.remove('is-measured');
      // Read once more before transitions are allowed again, so closing
      // the seams after measuring is not itself animated.
      void el.offsetHeight;
      el.classList.remove('is-still');
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
    };
  }, [dark]);
  return ref;
}

// The answer's size follows its length: a two-word answer fills the card.
const headlineSize = (text) => (text.length <= 12 ? 80 : text.length <= 20 ? 62 : text.length <= 27 ? 50 : 42);

/** A headline never breaks inside a word: "opt-out" stays whole. */
const whole = (text) => text.split(/(\S+-\S+)/).map((bit, n) => (n % 2 ? <span key={bit} className="trv-whole">{bit}</span> : bit));

/**
 * One station: one place on the map. The one you are on is the one dark
 * object; the ways on (a step away) are white and can be taken; further
 * off they fade with the distance, until you stay or hop, when the map
 * is legible everywhere.
 */
function Station({ i, j, s, q, u, lit, dark = lit, depth, onGo, onIn, carried, gone }) {
  const question = QUESTIONS[i];
  const unit = UNITS[j];
  const cell = cellOf(i, j);
  const here = carried || (s == null && i === q && j === u);
  const d = carried ? 0 : s == null ? stepsBetween(i, j, q, u) : stepsFromStory(s, i, j);
  const at = carried ? { ...stationAt(i, j), x: 0, y: 0 } : stationAt(i, j);
  // The card in your hand is the station as you left it, not a station:
  // nothing to press, nothing for a screen reader (the pile's tab is).
  const Tag = carried ? 'span' : 'button';
  const { h: headline, b: body } = answerOf(i, j);
  // The one you are on turns dark when the camera has come down on it.
  // The station you are going to is dark from the middle of the hop
  // (`coming`: turning dark while the camera comes down on it).
  const reach = here && dark ? 'here' : here ? 'landing' : d === 1 ? 'next' : d === 2 ? (depth >= 2 ? 'soon' : 'off') : 'far';
  const classes = ['trv-st', reach, here && dark && !lit && 'coming', (!cell || cell.open) && 'none', carried && 'carried', gone, s == null && i === q && !carried && 'mate'].filter(Boolean).join(' ');
  const ref = useFitText(reach === 'here');
  return (
    <Tag
      ref={ref}
      type={carried ? undefined : 'button'}
      aria-hidden={carried ? 'true' : undefined}
      className={classes}
      style={{
        left: at.x,
        top: at.y,
        width: at.w,
        height: at.h,
        // An answer shown in parts needs the room: its headline steps down.
        '--hs': `${cell?.parts ? Math.min(headlineSize(headline), 56) : headlineSize(headline)}px`,
        '--d': `${Math.min(d, 6) * 70}ms`,
      }}
      // Tab stops at the other answers round this hub: those are in the
      // window. The next question is an arrow or a stop on the route away.
      tabIndex={carried ? undefined : reach === 'next' && (i === q || s != null) ? 0 : -1}
      aria-current={here && !carried ? 'true' : undefined}
      aria-disabled={here && !carried && !onIn ? 'true' : undefined}
      aria-label={here ? undefined : `${question.short}, ${unit.name}: ${headline}`}
      data-goto={here ? undefined : `${i}:${j}`}
      onClick={here ? onIn : () => onGo(i, j)}
    >
      <span className="trv-st__city">{unit.name}</span>
      {s == null && i === q && !carried ? (
        // Its face for when the reader steps back: who, and the answer in
        // short, large enough to read from there.
        <span className="trv-st__wide" aria-hidden="true" style={{ '--ws': `${!cell ? 52 : headline.length <= 12 ? 78 : headline.length <= 20 ? 66 : 56}px` }}>
          <i>{unit.name}</i>
          <b>{whole(headline)}</b>
        </span>
      ) : null}
      <span className="trv-st__tag">
        {here ? `${unit.name} · ${unit.where}` : `${unit.name} · ${question.short}`}
      </span>
      <span className="trv-st__hd">{whole(headline)}</span>
      {here && dark && cell?.parts ? (
        // One surface, cut where the answer has parts. Staying opens the
        // seams; what holds for every part stays fused beneath them.
        <span className={`trv-parts${depth >= SEAMS_OPEN_AT ? ' apart' : ''}${cell.all ? ' has-all' : ''}`}>
          <span className="trv-parts__row">
            {cell.parts.map((part) => (
              <span key={whole(part)} className="trv-part">
                {whole(part)}
              </span>
            ))}
          </span>
          {cell.all ? <span className="trv-parts__all">{cell.all}</span> : null}
        </span>
      ) : (
        <span className="trv-st__bd">{body}</span>
      )}
    </Tag>
  );
}

/**
 * A sentence of the story: a station like any other, on the way in. It
 * says one thing; its turn (the short second half) is the accent.
 */
function StoryStation({ k, s, q, u, lit, dark = lit, depth, onStory, carried, gone }) {
  const beat = STORY[k];
  const here = carried || s === k;
  const d = carried ? 0 : stepsToStory(k, s, q, u);
  const at = carried ? { ...storyBox(k), x: 0, y: 0 } : storyBox(k);
  const Tag = carried ? 'span' : 'button';
  const reach = here && dark ? 'here' : here ? 'landing' : d === 1 ? 'next' : d === 2 ? (depth >= 2 ? 'soon' : 'off') : 'far';
  const ref = useFitText(reach === 'here');
  return (
    <Tag
      ref={ref}
      type={carried ? undefined : 'button'}
      aria-hidden={carried ? 'true' : undefined}
      className={`trv-st story ${reach}${here && dark && !lit ? ' coming' : ''}${carried ? ' carried' : ''}${gone ? ` ${gone}` : ''}`}
      style={{ left: at.x, top: at.y, width: at.w, height: at.h, '--hs': '46px', '--d': `${Math.min(d, 6) * 70}ms` }}
      tabIndex={carried ? undefined : reach === 'next' ? 0 : -1}
      aria-current={here && !carried ? 'true' : undefined}
      aria-disabled={here && !carried ? 'true' : undefined}
      data-goto={here ? undefined : `s:${k}`}
      onClick={here ? undefined : () => onStory(k)}
    >
      <span className="trv-st__city">{beat.mark}</span>
      <span className="trv-st__tag">{beat.tag}</span>
      <span className="trv-st__hd">
        {beat.h}
        {beat.turn ? <em>{beat.turn}</em> : null}
      </span>
      {here && dark && beat.parts ? (
        <span className={`trv-parts${depth >= SEAMS_OPEN_AT ? ' apart' : ''}`}>
          <span className="trv-parts__row">
            {beat.parts.map((part) => (
              <span key={whole(part)} className="trv-part">
                {whole(part)}
              </span>
            ))}
          </span>
        </span>
      ) : null}
    </Tag>
  );
}

/**
 * The pile: the cards you carry. The last one shows its top as a tab
 * above the station you are on (where it was and what it said; pressing
 * it goes back there), the two before it an edge each.
 *
 * On a hop the card you just left is in your hand: the station as it
 * was, whole and dark, held in the window while the map moves (the camera
 * does that: `useCamera`), over everything on the map, because what is in
 * your hand is nearer than any of it. It stays where your eyes are: as
 * you go it only rises by the height of a tab, to the spot it will lie
 * in, and every card below goes one deeper. The station you come down on
 * lands beside it, and then comes over it (`tucked`). The card you were
 * reading never moves off and never changes from dark to light.
 */
function Pile({ pile, lit, tucked, apart, base, pileRef, held, onGo, onStory }) {
  // In the hand the pile is as wide as the card on top of it; lying
  // under a station, as wide as that.
  const top = pile[0] && sizeOfCard(pile[0]);
  // The card just taken up is drawn once where its station is, and told
  // to go aside on the next frame, so that it travels there.
  const [aside, setAside] = useState(pile[0]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAside(pile[0]));
    return () => cancelAnimationFrame(frame);
  }, [pile[0]]);
  return (
    <div
      className={`trv-pile${tucked ? '' : ' in-hand'}${apart ? ' apart' : ''}`}
      inert={apart ? '' : undefined}
      ref={pileRef}
      style={{
        transform: laid(held),
        '--w': `${tucked || !top ? base.w : top.w}px`,
        '--tab': `${PILE.tab}px`,
        '--edge': `${PILE.edge}px`,
        '--inset': `${PILE.inset}px`,
      }}
    >
      {pile.slice(0, PILE.shown + 1).map((name, n) => {
        const level = n + 1;
        const fresh = n === 0 && aside !== name;
        // Taken up where its station is, wherever the pile is just then.
        const at = fresh ? sizeOfCard(name) : null;
        const [a, b] = name.split(':');
        const story = a === 's';
        const card = tabOf(name);
        return (
          <div key={name} className={`trv-pile__card level-${Math.min(level, PILE.shown + 1)}${fresh ? ' fresh' : ''}${isOpen(name) ? ' open' : ''}`} style={{ '--n': n, ...(at ? { '--dx': `${(at.x - held.x) / held.k}px`, '--dy': `${(at.y - held.y) / held.k}px` } : null) }}>
            {level <= 1 ? (
              <span className="trv-pile__face">
                {story ? (
                  <StoryStation k={Number(b)} carried lit depth={1} />
                ) : (
                  <Station i={Number(a)} j={Number(b)} carried lit depth={1} />
                )}
              </span>
            ) : null}
            <button
              type="button"
              className="trv-pile__tab"
              tabIndex={level === 1 && tucked ? 0 : -1}
              aria-label={`Back to the card before: ${card.tag}. ${card.headline}`}
              data-goto={level === 1 && tucked ? name : undefined}
              onClick={() => (story ? onStory(Number(b)) : onGo(Number(a), Number(b)))}
            >
              <span className="trv-st__tag">{card.tag}</span>
              <span className="trv-pile__hd">{card.headline}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
// A tab has two lines. A sentence with its turn that would not fit them
// shows without the turn, not cut off in the middle of it.
const tabLine = (beat) => (beat.turn && `${beat.h} ${beat.turn}`.length <= 64 ? `${beat.h} ${beat.turn}` : beat.h);
/** What a carried card's tab says: `s:k` is a story card, `q:u` a station. */
const tabOf = (name) => {
  const [a, b] = name.split(':');
  if (a === 's') return { tag: STORY[b].tag, headline: tabLine(STORY[b]) };
  return { tag: `${UNITS[b].name} · ${QUESTIONS[a].short}`, headline: answerOf(Number(a), Number(b)).h };
};
/** A place without an answer is a pale card, in the pile too. */
const isOpen = (name) => {
  const [a, b] = name.split(':');
  return a !== 's' && !cellOf(Number(a), Number(b));
};
const sizeOfCard = (name) => {
  const [a, b] = name.split(':');
  return a === 's' ? storyBox(Number(b)) : stationAt(Number(a), Number(b));
};
/**
 * A film moment's still, laid so that whoever says the line is in the
 * corner of the card that is not under the station (right and above).
 */
const FACE_AT = { x: 0.71, y: 0.25 };
const stillOf = (film, box) => {
  const w = film.wide;
  const h = (w * 406) / 720;
  const place = (want, size, room) => Math.round(Math.max(room - size, Math.min(0, want)));
  return {
    backgroundImage: `url(${media(`videos/session/${film.frame}.webp`)})`,
    backgroundSize: `${w}px auto`,
    backgroundPosition: `${place(box.w * FACE_AT.x - film.face[0] * w, w, box.w)}px ${place(box.h * FACE_AT.y - film.face[1] * h, h, box.h)}px`,
  };
};

/** Under the sentence you are on: the film moment it points at. */
function StoryAround({ s, lit }) {
  if (!lit || s == null) return null;
  return storyAround(s).map(({ film, box }) => (
    <div key={`${s}-film`} className="trv-sat film" style={{ left: box.x, top: box.y, width: box.w, height: box.h, ...stillOf(film, box) }}>
      <span className="trv-st__tag">{film.who} · {film.at}</span>
      <span className="trv-sat__line">{film.line}</span>
    </div>
  ));
}

/**
 * A source, tucked under the station that rests on it: the way down to
 * the paper or the page itself. One of ours opens here (Back returns to
 * the walk); somebody else's, at the publisher, in a tab of its own.
 */
function Slip({ source: [name, short], onLeave, style }) {
  const { to, doi, title } = SOURCES[name];
  const face = (
    <>
      <span>More on this</span>
      <i aria-hidden="true">{to ? '→' : '↗'}</i>
      <b>{short}</b>
      {calledOf(name)}
    </>
  );
  const props = { className: 'trv-sat slip', style, title, 'aria-label': `More on this: ${short}, ${calledOf(name)}` };
  return to ? (
    <Link to={to} onClick={onLeave} {...props}>
      {face}
    </Link>
  ) : (
    <a href={`https://doi.org/${doi}`} target="_blank" rel="noopener noreferrer" {...props}>
      {face}
    </a>
  );
}

/** What comes up around the station you are on while you stay. */
function Satellites({ q, u, depth, flow, onLeave }) {
  if (depth < 3) return null;
  const question = QUESTIONS[q];
  const cell = cellOf(q, u);
  const at = satellites(q, u);
  const box = (b) => ({ left: b.x, top: b.y, width: b.w, height: b.h });
  return (
    <>
      {question.under.slice(0, at.slips.length).map((source, i) => (
        <Slip key={`s${q}:${u}:${i}`} source={source} onLeave={onLeave} style={{ ...box(at.slips[i]), height: 'auto', minHeight: at.slips[i].h, '--d': `${i * 90}ms` }} />
      ))}
      {cell?.film ? (
        <div
          key={`f${q}:${u}`}
          className="trv-sat film"
          title="Word for word from the session film’s subtitles"
          style={{ ...box(at.film), ...stillOf(cell.film, at.film) }}
        >
          <span className="trv-st__tag">{cell.film.who} · {cell.film.at}</span>
          <span className="trv-sat__line">{cell.film.line}</span>
        </div>
      ) : null}
    </>
  );
}

/**
 * The pile laid out at the closing station: the questions a unit meets, and
 * under each the answer you read. Each goes to its place.
 */
function LaidOut({ pile, u: unit, onGo }) {
  const { title, cards } = laidOut(pile);
  return (
    <div className="trv-laid" role="group" aria-label="The questions your unit will meet">
      <p className="trv-laid__title" style={{ left: title.x, top: title.y }}>
        The questions your unit will meet
      </p>
      {cards.map(({ q, u, box, from, by }, n) => (
        <button
          key={q}
          type="button"
          className={`trv-laid__card${u == null ? ' open' : ''}`}
          style={{ left: box.x, top: box.y, width: box.w, height: box.h, '--fx': `${from.x}px`, '--fy': `${from.y}px`, '--bx': `${by.x}px`, '--by': `${by.y}px`, '--d': `${n * 70}ms` }}
          data-goto={`${q}:${u ?? unit}`}
          onClick={() => onGo(q, u ?? unit)}
        >
          <b>{QUESTIONS[q].question}</b>
          {u == null ? null : <small>{UNITS[u].name}: {answerOf(q, u).brief ?? answerOf(q, u).h}</small>}
        </button>
      ))}
    </div>
  );
}

/**
 * On the glass, along the foot of the film: a signpost for every way on.
 * Pressing one, or a tick of the wheel over it, goes there.
 */
function Signposts({ signs, door, onGo, onStory, onRead }) {
  const all = door ? [door, ...signs] : signs; // (in the order they lie there, for the Tab key)
  return all.map((sign, i) => {
    const { goto } = sign;
    const [a, b] = (goto || '').split(':');
    return (
      <button
        key={goto || 'text'}
        type="button"
        className={`trv-sign${sign.same ? ' same' : ''}${goto ? '' : ' text'}`}
        style={{ left: sign.box.x, top: sign.box.y, width: sign.box.w, height: sign.box.h, '--d': `${i * 110}ms` }}
        data-goto={goto}
        onClick={() => (!goto ? onRead() : a === 's' ? onStory(Number(b)) : onGo(Number(a), Number(b)))}
      >
        <span className="trv-sign__face">
          <span className="trv-sign__tag">{sign.tag}</span>
          <b>{sign.name}</b>
          {sign.way ? <i aria-hidden="true">{sign.way}</i> : null}
        </span>
      </button>
    );
  });
}

// The network's edges do not change: worked out once.
const EDGES = tracks();

/**
 * The tracks. While you stand somewhere, the ones that start there are
 * drawn again on top, with a shadow under them, and all others recede; on a
 * hop the whole network is there. On them the way you came: every step you took drawn
 * again in blue. When the page opens, the tracks lay themselves out
 * from the station you land on (a mask drawn along each edge).
 */
function Tracks({ s, led, closed, q, u, lit, trail, arriving }) {
  const here = s == null ? centreOf(q, u) : storyAt(s);
  const edges = EDGES;
  const way = walked(trail);
  const mine = waysFrom(s, q, u);
  const resting = lit && !arriving;
  return (
    <svg className="trv-tracks" width={MAP.w} height={MAP.h} aria-hidden="true">
      {/* The mask is as large as the map, so it is only there while the
          tracks are being laid; after that they are plain paths. */}
      {arriving ? (
        <mask id="trv-laid" maskUnits="userSpaceOnUse" x="0" y="0" width={MAP.w} height={MAP.h}>
          {edges.map((t) => {
            const { from } = t;
            return (
              <path
                key={t.key}
                d={t.d}
                pathLength="1"
                style={{ '--d': `${Math.min(900, Math.hypot(from.x - here.x, from.y - here.y) * 0.3)}ms` }}
              />
            );
          })}
        </mask>
      ) : null}
      <g className={`trv-tracks__laid${resting ? ' receding' : ''}`} mask={arriving ? 'url(#trv-laid)' : undefined}>
        {edges.map((t) => (
          <path key={t.key} className={t.kind} d={t.d} />
        ))}
      </g>
      {resting ? (
        <g key={mine.join()} className="trv-tracks__laid mine">
          {edges
            .filter((t) => mine.includes(t.key))
            .map((t) => (
              <React.Fragment key={t.key}>
                <path className={`${t.kind} under`} d={t.d} />
                <path className={t.kind} d={t.d} />
              </React.Fragment>
            ))}
        </g>
      ) : null}
      {/* Why two questions are tied. On a hop it is written on the track;
          standing somewhere, the signposts say it. */}
      <g className={`trv-tracks__whys${resting ? ' at-rest' : ''}`}>
        {edges
          .filter((t) => t.why)
          .map((t) => (
            <text key={`${t.key}-why`} className="trv-tracks__why" x={t.mid.x} y={t.mid.y}>
              {t.why}
            </text>
          ))}
      </g>
      <path className="walked" d={`${ledWay(led, closed)} ${way.tracks}`} />
      <path className="walked flight" d={way.flights} />
    </svg>
  );
}

/**
 * The hubs: each question as a node of its own, its answers on spokes
 * around it. Taking a hub goes to that question in the unit you are in;
 * the one you are at steps back to show all its answers, and in again.
 */
function Hubs({ s, q, u, wide, onGo, onWide }) {
  return QUESTIONS.map((question, i) => {
    const at = hubAt(i);
    const here = s == null && i === q;
    return (
      <button
        key={question.slug}
        type="button"
        className={`trv-hub${here ? ' on' : ''}`}
        style={{ left: at.x - HUB.r, top: at.y - HUB.r, '--r': `${HUB.r}px` }}
        data-goto={here ? undefined : `${i}:${u}`}
        tabIndex={-1}
        aria-label={here ? `${question.question} All four answers` : question.question}
        aria-pressed={here ? wide : undefined}
        onClick={here ? onWide : () => onGo(i, u)}
      >
        <b>{String(i + 1).padStart(2, '0')}</b>
        <span>{question.short}</span>
      </button>
    );
  });
}

/** Every place on the ground, as on the route: what the tracks run between, whatever card is or isn't up. */
function Places() {
  const spots = [...STORY.map((_, k) => [`s:${k}`, storyAt(k)]), ...QUESTIONS.flatMap((_, i) => UNITS.map((__, j) => [`${i}:${j}`, centreOf(i, j)]))];
  return spots.map(([name, at]) => <span key={name} className="trv-spot" style={{ left: at.x, top: at.y }} />);
}

/** The whole, small: every place as a dot, your trail through them. */
function Mini({ q, u, depth, seen, trail, onGo }) {
  const CW = 12;
  const CH = 10;
  const points = trail
    .slice(-7)
    .map(([i, j]) => `${j * CW + CW / 2},${i * CH + CH / 2}`)
    .join(' ');
  return (
    <div className="trv-mini" role="group" aria-label="Every place">
      <svg width={UNITS.length * CW} height={QUESTIONS.length * CH} aria-hidden="true">
        <polyline points={points} />
      </svg>
      {QUESTIONS.map((question, i) =>
        UNITS.map((unit, j) => {
          const here = i === q && j === u;
          const classes = [
            'trv-mini__cell',
            answerOf(q, j).open && 'none',
            here && 'on',
            isNeighbour(i, j, q, u, depth) && 'nb',
            seen[`${i}:${j}`] && 'seen',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={`${i}:${j}`}
              type="button"
              className={classes}
              style={{ left: j * CW, top: i * CH }}
              aria-label={`${question.question} ${unit.name}`}
              aria-current={here ? 'true' : undefined}
              data-goto={here ? undefined : `${i}:${j}`}
              onClick={() => onGo(i, j)}
            />
          );
        })
      )}
    </div>
  );
}

const number = (i) => String(i + 1).padStart(2, '0');

/**
 * Whose words the answer on the station is: shortened by us, from where,
 * and the way there. Said for the one answer you are at, because it is
 * not the same source for all of them (`from` in places.js).
 */
function Provenance({ q, u, tab, onLeave, onSheet }) {
  const cell = cellOf(q, u);
  const unit = UNITS[u];
  const from = (cell?.from || ['own']).map((name) =>
    name === 'own' ? { to: unit.page, says: `${unit.name}’s own page` } : { to: SOURCES[name].to, says: name.startsWith('Toolbox') && unit.slug === 'leiden' && cell.from.includes('own') ? 'its advice' : calledOf(name), title: SOURCES[name].title }
  );
  return (
    <p className="trv-console__note">
      {cell && !cell.open ? 'Paraphrased from ' : 'Not yet on '}
      {from.map(({ to, says, title }, i) => (
        <React.Fragment key={to}>
          {i ? ' and ' : null}
          <Link to={to} title={title} tabIndex={tab} onClick={(event) => { if (to !== unit.page || !onSheet || event.metaKey || event.ctrlKey || event.shiftKey) { onLeave?.(event); return; } event.preventDefault(); onSheet(unit.slug); }}>
            {says}
          </Link>
        </React.Fragment>
      ))}
    </p>
  );
}

/**
 * The panel across the top: the question you are on, the units, the
 * view, the depth, the whole in small. It belongs to the questions, so
 * on the way in (the story) it is away, above the stage, and comes down
 * when the reader reaches the first one.
 *
 * On a desktop it is one line: where you are, whose answer, from where.
 * The view, the depth and the whole in small open under it when asked for.
 *
 * Its parts arrive the same way, each with what it controls: at the
 * first answer the question, the units and the first depth; a depth's
 * name when you have stayed that long (until then it is a dot); the
 * view switch and the whole in small after the first step, when there
 * is a way walked to show in it. On and back are the wheel, the arrow
 * keys, the route and the signposts; only a narrow window, which has
 * neither of the last two, gets buttons for it.
 *
 * Where the film plays there is no depth to set: what comes up by staying is two lines and two signs then, and
 * "Next door / Further on / Underneath" told a visitor nothing. (Space still brings it now.)
 */
/** What the logo says to who can't see it, and to who rests on it: in the story past its beginning, and elsewhere. */
const TO_START = { 'aria-label': 'Neoflix: back to the start', title: 'Back to the start' };
const CONTENTS = { 'aria-label': 'Neoflix: the contents', title: 'Contents: everything on these pages, and looking something up' };
function Console({ away, narrow, walked: hasWalked, q, u, onStep, onAll, onGo, depth, held, onDepth, published, onPublished, wide, onWide, onLeave, onSheet, films, asks, children }) {
  const question = QUESTIONS[q];
  const tab = away ? -1 : 0;
  // One line, until you ask for the rest of it.
  const [open, setOpen] = useState(false);
  const shut = !narrow && !open;
  return (
    <section className={`trv-console is-panel${away ? ' is-away' : ''}${hasWalked ? ' walked' : ''}${narrow ? '' : ' line'}${films ? ' films' : ''}${open ? ' open' : ''}${published ? ' published' : ''}`} aria-label="Controls" inert={away ? '' : undefined}>
      <h1 className="trv-console__brand">
        <button type="button" onClick={onAll} tabIndex={tab} {...(films ? TO_START : CONTENTS)}>
          <Logo />
        </button>
        {films ? null : <small>a design study</small>}
      </h1>
      <div className="trv-console__ask">
        <b>{number(q)}</b>
        {/* Where the words stand in the film the question is among them, over its answer: then this is its name, as on the wall and on the route. */}
        <h2>{asks ? question.short : question.question}</h2>
        {narrow ? (
          <span className="trv-console__steps">
            <button type="button" aria-label="Previous question" tabIndex={tab} onClick={() => onStep(-1)}>
              ↑
            </button>
            <button
              type="button"
              aria-label="Next question"
              tabIndex={tab}
              onClick={() => onStep(1)}
            >
              ↓
            </button>
          </span>
        ) : null}
      </div>
      <Provenance q={q} u={u} tab={tab} onLeave={onLeave} onSheet={onSheet} />
      <div className="trv-console__units" role="group" aria-label="Unit">
        {UNITS.map((unit, j) => (
          <button
            key={unit.id}
            type="button"
            className={answerOf(q, j).open ? 'none' : undefined}
            aria-pressed={j === u}
            tabIndex={tab}
            data-goto={j === u ? undefined : `${q}:${j}`}
            onClick={() => onGo(q, j)}
          >
            {unit.name}
          </button>
        ))}
        {narrow || published ? null : (
          <button type="button" className="all" aria-pressed={wide} tabIndex={tab} onClick={onWide}>
            All four
          </button>
        )}
      </div>
      {/* (The toolbox as it was published, beside this one, belongs to the map, and so does the whole in small: in the film everything leads to our own pages, and stepping back
          shows the whole. What is left under the line is, on a phone, whose words these are; a larger screen has that on the line, and no arrow.) */}
      {films && !published ? null : <div className="trv-console__switch" role="group" aria-label="View" inert={(hasWalked || films) && (!shut || published) ? undefined : ''}>
        <button type="button" aria-pressed={!published} tabIndex={tab} onClick={() => onPublished(false)}>
          Travelling
        </button>
        <button type="button" aria-pressed={published} tabIndex={tab} onClick={() => (setOpen(false), onPublished(true))}>
          As published
        </button>
      </div>}
      {films ? null : <div className={`trv-console__depth${published ? ' idle' : ''}`} role="group" aria-label="Depth" inert={published || shut ? '' : undefined}>
        <i>{depth < DEPTHS.length && !held && !published ? 'stay …' : ''}</i>
        {DEPTHS.map((level, i) => (
          <button
            key={level.name}
            type="button"
            className={i + 1 <= depth ? 'on' : undefined}
            aria-pressed={i + 1 <= depth}
            tabIndex={tab}
            onClick={() => onDepth(i + 1)}
          >
            <span>{level.name}</span>
          </button>
        ))}
      </div>}
      {films ? null : <div className="trv-console__whole" inert={hasWalked && !shut ? undefined : ''}>{children}</div>}
      {narrow || !films || published ? null : <Moves tab={tab} />}
      {narrow ? null : (
        <button type="button" className="trv-console__more" aria-expanded={open} aria-label={open ? 'Fewer controls' : 'More controls'} title={open ? 'Fewer controls' : 'More controls'} tabIndex={tab} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            {open ? <path d="M5 12.5 10 7.5l5 5" /> : <path d="M5 7.5l5 5 5-5" />}
          </svg>
        </button>
      )}
    </section>
  );
}

/**
 * The route: the eight questions in the order a unit meets them, as a
 * line along the bottom, in whatever order they are asked (the fork). The dark marker (with the unit you
 * are in) travels the line. What you have asked is drawn in blue; the little wall at its beginning goes back to all of them. The four that
 * are one chapter stand closer together, on one strip (CHAPTER in places.js). On a phone the way on is beside it,
 * where the story has it (`.trv-route__on`; elsewhere the signposts say it).
 */
const STOPS = (() => {
  const inIt = QUESTIONS.map((one) => CHAPTER.includes(one.slug));
  const far = inIt.reduce((all, is, i) => [...all, i ? all[i - 1] + (is && inIt[i - 1] ? 0.72 : 1) : 0], []);
  return far.map((x) => x / far.at(-1));
})();
function Route({ q, u, asked, ahead, shown, onGo, onAll, onNext }) {
  const at = (i) => `${(STOPS[i] * 100).toFixed(2)}%`;
  const [from, to] = [CHAPTER[0], CHAPTER.at(-1)].map((slug) => STOPS[QUESTIONS.findIndex((one) => one.slug === slug)] * 100);
  return (
    <nav className={`trv-route${shown ? ' shown' : ''}`} aria-label="The questions, in the order a unit meets them">
      <span className="trv-route__chapter" style={{ '--from': `${from}%`, '--wide': `${to - from}%` }} />
      <span className="trv-route__line" />
      {/* What was asked, wherever they began: between two of those it is walked. */}
      {STOPS.slice(1).map((x, i) => <span key={x} className={`trv-route__walked${asked[i] && asked[i + 1] ? ' on' : ''}`} style={{ left: at(i), width: `${((x - STOPS[i]) * 100).toFixed(2)}%` }} />)}
      <button type="button" className="trv-route__all" onClick={onAll} tabIndex={shown ? 0 : -1} title="All eight questions" aria-label="Back to all eight questions" data-goto={`s:${FORK}`}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{[3, 8.5, 14].flatMap((y) => [3, 8.5, 14].map((x) => <rect key={`${x} ${y}`} x={x} y={y} width="3.4" height="3.4" rx="1" />))}</svg>
        <span className="trv-route__lab" aria-hidden="true">All</span>
      </button>
      {QUESTIONS.map((question, i) => {
        const been = asked[i];
        return (
          <button
            key={question.slug}
            type="button"
            className={`trv-route__stop${i === q ? ' on' : ''}${been ? ' been' : ''}`}
            style={{ left: at(i) }}
            aria-label={question.short} // (on a phone the word isn't there, only the dot)
            aria-current={i === q ? 'step' : undefined}
            tabIndex={shown ? 0 : -1}
            data-goto={i === q ? undefined : `${i}:${u}`}
            onClick={() => onGo(i, u)}
          >
            <span className="trv-route__dot" />
            <span className="trv-route__lab">{question.short}</span>
          </button>
        );
      })}
      <span className="trv-route__here" style={{ left: at(q) }} aria-hidden="true">
        <i>{UNITS[u].name}</i>
      </span>
      <button type="button" className="trv-route__on" onClick={onNext} tabIndex={shown ? 0 : -1} aria-label={ahead == null ? 'That was all eight: back to the questions' : `Next: ${QUESTIONS[ahead].question}`}>
        <span>{ahead == null ? 'All eight' : 'Next'}</span>
        <i aria-hidden="true">↑</i>
      </button>
    </nav>
  );
}

/**
 * The control: the same question in the toolbox's own tree, with the
 * pages a reader has to open today to piece the answer together.
 */
function AsPublished({ question, onLeave }) {
  const hit = new Set(question.pages);
  const pages = TOOLBOX_TREE.filter((entry) => hit.has(entry.id));
  return (
    <div className="trv-docs">
      <nav aria-label="The toolbox as published">
        {TOOLBOX_TREE.map((entry) =>
          entry.level ? (
            <div key={entry.level} className="trv-docs__lv">
              {entry.level}
            </div>
          ) : (
            <Link
              key={entry.id}
              to={entry.to}
              onClick={onLeave}
              className={`trv-docs__it${entry.sub ? ' sub' : ''}${hit.has(entry.id) ? ' hit' : ''}`}
            >
              {entry.label}
            </Link>
          )
        )}
      </nav>
      <div className="trv-docs__page">
        <div className="trv-docs__crumb">Neoflix toolbox · as it is published, in its own order</div>
        <h3>{question.question}</h3>
        <p>
          The toolbox has no page for this question. To answer it, a reader opens {pages.length} pages and puts the
          pieces together:
        </p>
        <ol>
          {pages.map((entry) => (
            <li key={entry.id}>
              <Link to={entry.to} onClick={onLeave}>
                {entry.label}
              </Link>
              {entry.id.startsWith('u-') ? <small>one unit’s answer</small> : null}
            </li>
          ))}
        </ol>
        <p className="trv-docs__back">Switch back, and each unit answers it for you.</p>
      </div>
    </div>
  );
}

/** Whether everything stands still: as the device asks, until the visitor says otherwise (`Moves`). */
function useReducedMotion() {
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query?.addEventListener) return undefined;
    const onChange = () => setStill(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return useStill();
}
/** A film whose graphics are taken away is put up anew; `often` times in a row within `soon` seconds of film, and it is the map. */
const REELS = { often: 4, soon: 20 };
/** A device that spares data or has little memory gets pictures anyway: there is nothing to stop. */
const SPARES = () => prefersReducedMedia() && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Stops everything that moves by itself, and lets it go on. What starts by
 * itself, beside something to read, has to be stoppable (WCAG 2.2.2).
 */
function Moves({ tab }) {
  const still = useStill();
  const [spares] = useState(SPARES);
  if (spares) return null;
  const label = still ? 'Play' : 'Pause';
  return (
    <button type="button" className="trv-moves" aria-label={label} title={label} tabIndex={tab} onClick={() => setStill(!still)}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        {still ? <path d="M7 4.8v10.4l8.2-5.2z" /> : <path d="M6 5h2.6v10H6zM11.4 5H14v10h-2.6z" />}
      </svg>
    </button>
  );
}

/** The story by itself: on, or off (autoplay.js). Not the pause button: that one stops what moves, this as well. */
function Autoplay({ on, rests, bare, onPress }) {
  return (
    <button type="button" className={`trv-plays${bare ? ' bare' : ''}${on ? ' on' : ''}`} onClick={onPress} aria-pressed={on} aria-label="Autoplay" title={on ? 'Autoplay is on: the story walks on by itself, and begins again at the end' : rests ? 'Autoplay waits while you look around. Press to go on now.' : 'The story walks on by itself, and begins again at the end'}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path className="line" d="M15.9 6.1A7.1 7.1 0 1 0 17.1 10M16.6 2.9v3.7h-3.7" />
        <path d="M8.2 7v6l4.7-3z" />
      </svg>
      {bare ? null : 'Autoplay'}
    </button>
  );
}

/**
 * A visit is one path. It starts on the first sentence of the story,
 * at the far end of the way in, and is walked from there: sentence to
 * sentence, into the first question, and on through the network. There
 * is no screen before the map. A link to a place (?q=…&unit=…) starts
 * at that place; so does a narrow screen, which shows a stack.
 */
/** `?look`: the pattern sheet, everything it is made of and a control for each (Board.jsx). */
const Board = lazy(() => import('./Board.jsx'));
export default function Travelling(props) {
  const [board, setBoard] = useState(() => new URLSearchParams(window.location.search).has('look'));
  useEffect(() => {
    const opens = () => setBoard(true); // (from the foot of the contents, Page.jsx: one comes back there)
    window.addEventListener('trv-look', opens);
    return () => window.removeEventListener('trv-look', opens);
  }, []);
  const shuts = () => {
    try { if (window.location.search.includes('look')) window.history.replaceState(null, '', window.location.pathname); } catch { /* (a preview may not have an address of its own) */ }
    setBoard(false);
  };
  return board ? <Suspense fallback={null}><Board onShut={shuts} /></Suspense> : <Story {...props} />;
}
/** `look`: another look than ours, { name: value } (look.js): the board, or Framer. */
function Story({ look }) {
  const rootRef = useRef(null);
  const looks = useMemo(() => lookOf(look), [JSON.stringify(look ?? null)]);
  const another = Object.keys(looks).length > 0;
  // Who comes in by a page's address (site.js) is at that page's place in the story.
  const [linked] = useState(() => {
    const read = readAt(window.location);
    const home = read && read !== CONTENTS_PAGE ? homeOf(read) : null;
    return placeAt(window.location.search) || (home ? (home.s != null ? { ...START, s: home.s } : { q: home.q, u: 0 }) : null);
  });
  // Back from a source: the walk as it was left.
  const [back] = useState(() => {
    const left = leftWalk()?.state;
    if (!left || !linked) return null;
    if (linked.s != null) return isList() ? null : { ...left, s: linked.s, depth: 1, held: false, path: [] }; // at the fork, with what was asked
    return left.q === linked.q && left.u === linked.u ? left : null;
  });
  useEffect(endWalk, []);
  // What stood in the page before there was any code: who goes away, or gets no words in a picture, does not take it along (else: Words.jsx).
  useEffect(() => () => firstGoes(false), []);
  const [state, dispatch] = useReducer(reducer, null, () => back || init(linked || START, (!linked || linked.s != null) && !isList()));
  // Arriving: the stations rise round the one you start on and the
  // tracks lay themselves out from it.
  const [arriving, setArriving] = useState(!back);
  const [published, setPublished] = useState(() => !!back && leftWalk().published);
  const { scale, flow, form, w: stageW, h: stageH } = useFit();
  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const worldRef = useRef(null);
  const groundRef = useRef(null);
  const { s, led, closed, q, u, depth, held, step, trail, seen, told, returns, pile } = state;
  // Every journey is made for going on, to the right: made to the left whoever brings the recording walks backwards, and through people.
  // So going back is the short way, also to what was not seen yet (a link opened in the middle). But the story begins with its beginning.
  const comesBack = returns && (s !== 0 || !!told?.[sceneOf(0)]);
  const pileRef = useRef(null);
  const onStory = s != null;
  const closing = s === CLOSING;
  // The place the camera has come down on. On the render in which the
  // reader moves on, that is already not the place they are going to:
  // nothing is lit, and the card they leave is in the hand, from the
  // first frame.
  const place = onStory ? `s:${s}` : `${q}:${u}`;
  const [landed, setLanded] = useState(place);
  const lit = landed === place;
  const setLit = (down) => setLanded(down ? place : null);
  // Dark: the station you are on, from the middle of the hop that takes
  // you there (the camera says when: `onTurn`).
  const [turned, setTurned] = useState(place);
  const dark = lit || turned === place;
  // "As published" takes the map away: the camera has nothing to drive,
  // and is simply on the place when the map comes back.
  // The station you are on: the pile lies under it. The card in the hand
  // is where that will be from the start; the station lands beside it
  // (`hand` is where the card then is, seen from the station).
  const base = onStory ? storyBox(s) : stationAt(q, u);
  const [noFilm, setNoFilm] = useState(false);
  const [reel, setReel] = useState({ nr: 0, soon: 0 }); // which film this is, and how many before it were over soon
  const onLost = (played) => {
    const soon = played < REELS.soon ? reel.soon + 1 : 0;
    if (soon > REELS.often) setNoFilm(true);
    else setReel({ nr: reel.nr + 1, soon });
  };
  // With the film there are no cards: nothing is carried (Words.jsx).
  const hand = pile.length && (flow || published || noFilm) ? besideBox(base, sizeOfCard(pile[0]), goesBack(pile[0], place)) : null;
  // Stepped back from the place you are on, to see the question's four
  // answers at once. Any move ends it.
  const [wideAt, setWideAt] = useState(null);
  const wide = wideAt === place && lit && !onStory && !flow && !published;
  const wideRef = useRef(wide);
  wideRef.current = wide;
  // The film is on, and the map veiled where it plays, unless you have
  // stepped back to look at the map itself.
  const filmed = !flow && !published && !wide && !noFilm;
  useEffect(() => {
    if (!filmed) firstGoes(false);
  }, [filmed]);
  // With the film you step back out of its building; without it, over the map.
  const outside = wide && !noFilm;
  const overMap = wide && noFilm;
  const onWide = () => {
    setPublished(false);
    setWideAt(wide ? null : place);
  };
  const rest = onStory ? storyCamera(s) : overMap ? wideCamera(q) : cameraAt(q, u);
  // The station comes over the card you brought a moment after it landed:
  // `tucked` is "the pile lies under *this* place".
  const [tuckedAt, setTuckedAt] = useState(place);
  const tucked = tuckedAt === place;
  const aside = hand ? hand.x - base.x : 0;
  // The clock the camera and the film share while you are on the way.
  const flightRef = useRef({ lasts: () => 0, pace: 1, hurry: null });
  useEffect(() => { if (another) flightRef.current.looks?.(rootRef.current); }, [looks]);
  flightRef.current.filmed = filmed;
  // Where the picture is, and the words in it.
  const { film: picture } = arrange(sceneOf(s, q), onStory ? 0 : u);
  const headingRef = useRef(null); // the step you are on the way with
  // The place the card in your hand came from is empty while you hold it,
  // and fills again when it is put down.
  const fromPlace = (name) => (name !== pile[0] ? '' : tucked ? 'refill' : 'gone');
  const [camRef, heldRef] = useCamera(worldRef, groundRef, place, rest, aside, !flow && !published, reduced, setLit, () => setTuckedAt(place), pileRef, base, () => setTurned(place), flightRef);
  // Only a place you landed on leaves you its card.
  const litRef = useRef(lit);
  litRef.current = lit;
  // At the closing station the pile comes apart, if there is an answer in it. (Upright the way to begin needs that room, and the wall one step back says what you asked.)
  const apart = !STAGE.upright && closing && lit && tucked && depth >= LAID.from && pile.some((name) => !name.startsWith('s:'));

  const stateRef = useRef(state);
  stateRef.current = state;
  // How far one is in what a phone tells at a place (phone.js): which beat of it.
  const [beats, setBeats] = useState(null);
  const beatsRef = useRef(beats);
  beatsRef.current = beats;
  const beatNow = (name) => (beatsRef.current?.last ? beatsAt(name) - 1 : beatsRef.current?.name === name ? beatsRef.current.n : 0);
  const beat = STAGE.phone ? beatNow(nameOf(state)) : 0;
  const opensAt = STAGE.phone && s != null ? OPENS_AT[STORY[s].id]?.[beat] ?? null : null;
  useEffect(() => {
    if (opensAt == null) return undefined;
    const at = sceneOf(s);
    flightRef.current.picks?.(at, opensAt);
    return () => flightRef.current.picks?.(at, -1);
  }, [s, opensAt]);
  // A PAGE UNDER THE PLACE (Page.jsx, site.js; the owner, 2026-12-27: "the entire site … flow out of this story, not as this
  // journey"). The film stays, as a band above; the page is an ordinary one, under it. It has its own address (/questions/<slug>; site.js), and one
  // Back shuts it; walking from page to page adds no stops, and the film walks to where each page is at home.
  const [reading, setReading] = useState(() => readAt(window.location));
  const [anchor, setAnchor] = useState(() => (readAt(window.location) ? partAt(window.location) : null));
  const [way, setWay] = useState(0); // which way one walked to it: on (1), back (-1), or neither
  const readRef = useRef(reading);
  readRef.current = reading;
  const openedAt = useRef(null);
  const whereNow = () => (stateRef.current.s != null ? `s:${stateRef.current.s}` : `${stateRef.current.q}:${stateRef.current.u}`);
  const moveTo = (home) => {
    const here = stateRef.current;
    if (!home) return false;
    if (home.s != null) {
      if (here.s === home.s) return false;
      toStory(home.s);
    } else if (here.s != null || here.q !== home.q || (home.u != null && home.u !== here.u)) go(home.q, home.u ?? here.u, 'on');
    else return false;
    // Asked for by name (a link, a picture on the contents, a unit on a page): the journey is for who walks, this is a ride (stage.js, `SKIP`).
    const to = home.s != null ? sceneOf(home.s, null) : sceneOf(null, home.q);
    if (to !== sceneOf(here.s, here.q)) flightRef.current.skips = to;
    return true; // (it moved)
  };
  /** Open a page, or go on to another. From a place's own door (`here`) the film stays where it is: shutting the page, one is where one was. */
  const read = (slug, to = null, here = false, walked = 0) => {
    walkedRef.current = 0;
    const { history, location } = window;
    try {
      const url = new URL(location.href);
      toPage(url, slug);
      // Walking on through the story (`here` and `walked`) adds no stops. A page one asks for, by a link, along a thread or in the contents, is one of its own: Back is where one was reading.
      const from = readRef.current;
      if (from && (from === slug || (here && walked))) history.replaceState({ ...history.state, read: slug }, '', url);
      else {
        const { idx } = history.state || {};
        if (!from) { openedAt.current = whereNow(); openerRef.current = document.activeElement; }
        history.pushState({ ...history.state, idx: idx == null ? idx : idx + 1, key: `trv${Date.now()}`, read: slug, opened: from ? undefined : true }, '', url);
      }
    } catch {
      // A sandboxed frame may refuse; the address is a convenience.
    }
    setReading(slug);
    setAnchor(to);
    setWay(walked);
    if (slug !== CONTENTS_PAGE && !here) moveTo(to?.u != null ? { ...homeOf(slug), u: to.u } : homeOf(slug)); // (`u`: along a hospital's thread, to its floor)
  };
  /**
   * With a page open the story goes on as well (the owner, 2026-12-27): a step over the film is a step in it, and the text goes with it at once: "the
   * text comes first and because the text arrives fast the user gets better context for the animation that plays above" (the owner, 2026-12-28; before
   * that it waited until one stood still). `walkedRef`: which way somebody has just walked, until the text has gone along.
   */
  const walkedRef = useRef(0);
  /** Where on its page a place's text begins (site.js, `PARTS`): two or three places have one page between them, and the text goes along to the next part of it. */
  const atPart = (where) => (partUnder(where) ? { part: partUnder(where) } : null);
  useLayoutEffect(() => {
    const d = walkedRef.current;
    if (!d || !readRef.current) return;
    const { s: at, q: asks } = stateRef.current;
    // (At the wall of questions the text is the contents, at the eight.)
    const [slug, to] = at === FORK ? [CONTENTS_PAGE, `place-${STORY[FORK].id}`] : [pageUnder(at != null ? { s: at } : { q: asks }), atPart({ s: at })];
    if (slug) read(slug, to, true, d);
    walkedRef.current = 0;
  }, [state.s, state.q]);
  /** To a place of the story by its mark (Page.jsx, `Marks`): the film rides there, and the text is the one under that place. */
  const toMark = ({ s: at, q: asks, slug }, d) => {
    if (slug) return void read(slug, null, false, d);
    moveTo(at != null ? { s: at } : { q: asks });
    if (at === FORK) read(CONTENTS_PAGE, `place-${STORY[FORK].id}`, true, d);
    else read(pageUnder({ s: at, q: asks }) ?? CONTENTS_PAGE, atPart({ s: at }), true, d);
  };
  /** From a thing in the picture (leads.js) to its part of the text. The film stays where it is, and Back is where one was. */
  const follow = ({ page, part, sheet, reel, box }) => (reel && playFrom(reel.at, { from: box })) || read(page, sheet ? `sheet-${sheet}` : { part }, true);
  const walk = (axis, d) => {
    // The last place has a few pages: those first, one after another.
    if (stateRef.current.s === CLOSING) {
      const own = ORDER.filter((slug) => homeOf(slug).s === CLOSING);
      const n = own.indexOf(readRef.current) + d;
      if (own[n]) return void read(own[n], null, true, d);
      if (d > 0) return;
    }
    walkedRef.current = d;
    step1(axis, d, true);
  };
  /** Back to the film: where it is, or at `to`. */
  // Back from a page one is where one left off, also with the keyboard: at the door to that page, once it is there again.
  const wasReading = useRef(null);
  const openerRef = useRef(null); // what was pressed to open it: that, if it is still there
  useEffect(() => {
    const was = wasReading.current;
    wasReading.current = reading;
    if (!was || reading) return undefined;
    let tries = 0;
    const finds = window.setInterval(() => {
      tries += 1;
      if (document.activeElement && document.activeElement !== document.body) { window.clearInterval(finds); return; }
      const door = [openerRef.current, ...document.querySelectorAll('.trv-wayin__more, .trv-sign.text, .trv-words__more, .trv-words__read')].find((el) => el?.isConnected && el !== document.body && el.getClientRects().length && !el.closest('[inert]'));
      door?.focus({ preventScroll: true });
      if (door || tries > 40) window.clearInterval(finds);
    }, 150);
    return () => window.clearInterval(finds);
  }, [reading]);
  const shut = (to) => {
    walkedRef.current = 0;
    const { history, location } = window;
    moveTo(to);
    try {
      // (Opened here and nothing has moved since: that is one Back. Else the stop stays, and becomes the place the film is at.)
      if (history.state?.opened && !to && openedAt.current === whereNow()) return history.back();
      const url = new URL(location.href);
      toStoryAddress(url);
      history.replaceState({ ...history.state, read: undefined, opened: undefined }, '', url);
    } catch {
      // (as above)
    }
    setReading(null);
    return undefined;
  };
  useEffect(() => {
    const onPop = () => {
      const slug = readAt(window.location);
      walkedRef.current = 0;
      setReading(slug);
      // (Where one was reading on it: Page.jsx, `kept`. An address somebody types, or changes, has no state of ours: then the part it says.)
      setAnchor((!window.history.state && partAt(window.location)) || { back: true });
      setWay(0);
      if (slug && slug !== CONTENTS_PAGE) moveTo(homeOf(slug));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  // By itself, for a stand or a conference; and run back (autoplay.js).
  const auto = useAutoplay(
    { s, place, beat, beats: STAGE.phone && onStory ? beatsAt(place) : 1, lit, reading, still: reduced || prefersReducedMedia(), runs: !noFilm && !flow && !reduced && !prefersReducedMedia() },
    {
      on: () => take('along', 1, stateRef.current),
      again: () => {
        flightRef.current.anew = true;
        setBeats(null);
        setPublished(false);
        setWideAt(null);
        headingRef.current = null;
        dispatch({ type: 'again' });
      },
      shut: () => shut(),
    },
    flightRef
  );
  const rewinds = auto.mode === 'rewinds' && !reading;
  const autoRef = useRef(auto);
  autoRef.current = auto;
  useEffect(() => {
    if (!rewinds) return undefined;
    let over = false;
    const done = () => {
      over = true;
      autoRef.current.begin();
      autoRef.current.began();
    };
    // (A place of the eight questions, or beyond the end: from the end.)
    if (!flightRef.current.rewinds?.(Math.min(stateRef.current.s ?? END, END), arrange(sceneOf(0)).film, done)) done();
    return () => void (over || flightRef.current.rewinds?.(null));
  }, [rewinds]);
  const idleRef = useRef(published || flow || !!reading || rewinds);
  idleRef.current = published || flow || !!reading || rewinds;

  const onLeave = () => {
    const here = stateRef.current;
    const name = here.s != null ? `s:${here.s}` : `${here.q}:${here.u}`;
    const page = readRef.current;
    // (From a page: the card leads back to that page.)
    if (page) leaveWalk({ state: here, published }, { tag: 'Neoflix', headline: page === CONTENTS_PAGE ? 'Contents' : titleOf(page), to: pageAddress(page) });
    else leaveWalk({ state: here, published }, { ...tabOf(name), to: `/travelling${here.s != null ? storyAddress(here.s) : addressOf(here.q, here.u)}` });
  };
  const go = (nq, nu, way) => {
    setBeats(null);
    headingRef.current = null;
    // Moving on while the tracks are still being laid: they are simply there.
    setArriving(false);
    setWideAt(null);
    dispatch({ type: 'go', q: nq, u: nu, way, landed: litRef.current });
  };
  const toStory = (k) => {
    setBeats(null);
    headingRef.current = null;
    setArriving(false);
    setPublished(false);
    setWideAt(null);
    dispatch({ type: 'story', s: k, landed: litRef.current });
  };
  // One step along the path, from wherever the reader is. On the way in
  // there is only on and back; the last sentence leads into the first
  // question, and up from the first question is the last sentence again.
  // Down from the last question is the closing sentence, and up from
  // that the answer you came from.
  //
  // During a flight the same step again is not one further: it lands you
  // now. The other way turns you round.
  const step1 = (axis, d, sure = false) => {
    const here = stateRef.current;
    const heading = `${axis}:${d}`;
    if (flightRef.current.hurry && (!headingRef.current || headingRef.current === heading)) {
      flightRef.current.hurry();
      return;
    }
    // Where there is something to look at yourself, the first step on only points that out.
    if (d > 0 && !sure && !STAGE.phone && here.s != null && here.s !== CLOSING && flightRef.current.holds?.(sceneOf(here.s))) return;
    take(axis, d, here);
    headingRef.current = heading;
  };
  const take = (axis, d, here) => {
    // On a phone a place is told in beats (phone.js): those first, and back the way they came. (Beside its text there are none: a step there is a place.)
    if (STAGE.phone && axis === 'along' && !readRef.current) {
      const name = nameOf(here);
      const to = beatNow(name) + d;
      if (to >= 0 && to < beatsAt(name)) return void setBeats({ name, n: to });
      walks(axis, d, here);
      if (d < 0 && here.s !== 0) setBeats({ last: true }); // (back: to the last thing said there)
      return;
    }
    walks(axis, d, here);
  };
  // The very first step waits until the film is all there (Film.jsx, `stays`). Meanwhile the picture gives a little and comes back, so one feels it is heard; and who has only just asked goes on by itself as soon as it can. (Not who asked long ago: they are
  // looking at something again.)
  const waitsRef = useRef(null);
  const walks = (axis, d, here) => {
    waitsRef.current = null;
    if (d > 0 && here.s === 0 && !readRef.current && flightRef.current.stays?.()) {
      waitsRef.current = { axis, d, at: performance.now() };
      gives(stageRef.current);
      return;
    }
    if (here.s === CLOSING) {
      // On from the last place: its page comes up, and the site goes on from there.
      if (d < 0) toStory(FORK);
      else if (pageUnder(here)) read(pageUnder(here), null, true);
    } else if (here.s === FORK && d > 0) {
      // Who does not choose gets them in order; and after the eighth, what comes after that.
      const next = nextAsk(here.seen);
      if (next != null) go(next, here.u, 'on');
      else toStory(CLOSING);
    } else if (here.s != null) toStory(here.s + d);
    else if (axis === 'round') go(here.q, roundHub(here.u, d));
    else if (d < 0) {
      // The way they came: the question before, and before the first the fork.
      if (here.path.length > 1) go(here.path.at(-2), here.u, 'back');
      else toStory(FORK);
    } else {
      const next = nextAsk(here.seen, here.q);
      if (next != null) go(next, here.u, 'on');
      else toStory(FORK);
    }
  };
  flightRef.current.opened = () => {
    const asked = waitsRef.current;
    waitsRef.current = null;
    if (asked && performance.now() - asked.at < ASKED && stateRef.current.s === 0 && !idleRef.current) step1(asked.axis, asked.d, true);
  };
  /** From the fork: into one of the eight, or to what is yours. */
  const onPath = (n) => (n < QUESTIONS.length ? go(n, stateRef.current.u, 'on') : toStory(CLOSING));

  useEffect(() => {
    if (!arriving) return undefined;
    // The last track starts .9 s in and takes .9 s.
    const timer = setTimeout(() => setArriving(false), 1900);
    return () => clearTimeout(timer);
  }, [arriving]);

  // Staying goes deeper. The clock starts when the camera has come down,
  // and every move starts it again.
  useEffect(() => {
    if (held || published || wide || !lit) return undefined;
    const timers = DEPTHS.map((level, i) =>
      i === 0
        ? null
        : setTimeout(() => dispatch({ type: 'depth', depth: i + 1, only: 'raise' }), level.after + (step ? 0 : 400))
    );
    return () => timers.forEach(clearTimeout);
  }, [step, held, published, wide, lit]);

  // Landing with the keyboard on a station you have just left: the focus
  // comes along to the one you are on.
  useEffect(() => {
    const focused = document.activeElement;
    if (!lit || !focused?.classList?.contains('trv-st') || focused.classList.contains('here')) return;
    worldRef.current?.querySelector('.trv-st.here:not(.carried)')?.focus({ preventScroll: true });
  }, [lit, s, q, u]);

  // The film of a real session over the story: the cartoon rests behind it, and who walks on leaves it.
  const filmOver = useReel((x) => x.on) && !reading;
  useEffect(() => {
    if (!filmOver) return undefined;
    const id = setTimeout(() => { flightRef.current.covered = true; }, 900);
    return () => { clearTimeout(id); flightRef.current.covered = false; };
  }, [filmOver]);
  useEffect(() => { if (!reading) shutFilm(); }, [s, q, u]);

  // A place has an address, and Back leads out the way one came in: from a question to the wall, from there into the story.
  useBacks({ s, q, u, step }, flow, { toStory, go }, !!reading);

  // (Before the first picture is shown, not after it: a key in between went nowhere.)
  useLayoutEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('textarea,input') || event.metaKey || event.ctrlKey || event.altKey) return;
      // "As published" is a page to read: the map under it stays where it is.
      if (idleRef.current) return;
      const here = stateRef.current;
      const onButton = !!event.target.closest?.('button');
      if (event.key === 'ArrowRight') step1('round', 1);
      else if (event.key === 'ArrowLeft') step1('round', -1);
      else if (event.key === 'ArrowDown') step1('along', 1);
      else if (event.key === 'ArrowUp') step1('along', -1);
      else if (event.key === 'Escape' && wideRef.current) setWideAt(null);
      else if (event.key === 'Escape' && here.s !== FORK) toStory(FORK); // to all eight, from anywhere
      else if (event.key === ' ' && !onButton) {
        // Space lands you, brings the next depth now, or, stepped back, goes in again.
        if (flightRef.current.hurry) flightRef.current.hurry();
        else if (wideRef.current) setWideAt(null);
        else dispatch({ type: 'depth', depth: here.depth + 1, only: 'raise' });
      } else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // One gesture, one step (gesture.js). A native listener:
  // React's wheel events are passive and could not stop the page.
  useEffect(() => {
    const stage = stageRef.current;
    const feed = stepper();
    // The place under the pointer counts only once the pointer has been
    // moved since the last hop, and moved on purpose (`aim` px, not a
    // tremor): a hop slides the map under a still pointer, and the next
    // tick should not go wherever that happened to leave it.
    let aimed = false;
    let from = null;
    const onMove = (event) => {
      if (aimed) return;
      if (!from) from = [event.clientX, event.clientY];
      else if (Math.hypot(event.clientX - from[0], event.clientY - from[1]) >= WHEEL.aim) {
        aimed = true;
        stage.classList.add('is-aimed');
      }
    };
    // Zoomed in with two fingers, one finger (or the trackpad) moves what is enlarged; back at its own size it walks on again.
    const view = window.visualViewport;
    const zoomed = () => !!view && view.scale > ZOOMED;
    const onZoom = () => stage.closest('.trv').toggleAttribute('data-zoomed', zoomed());
    const onWheel = (event) => {
      // A pinch is a zoom, not a step; "As published" scrolls by itself.
      if (idleRef.current || event.ctrlKey || zoomed()) return;
      event.preventDefault();
      // A mouse wheel may count in lines (Firefox) or pages, not pixels.
      const unit = event.deltaMode === 1 ? WHEEL.line : event.deltaMode === 2 ? window.innerHeight : 1;
      // The event's own time: while a hop is starting they may come late.
      const sum = feed(event.timeStamp, event.deltaX * unit, event.deltaY * unit);
      if (!sum) return;
      // Over a place (a station, a stop on the route, a dot in the
      // matrix, a unit), the tick goes there, whichever way it turned.
      // Elsewhere it takes one step along the axis it turned on.
      const target = aimed && event.target.closest?.('[data-goto]');
      aimed = false;
      // Aiming again is measured from where the pointer was at this tick.
      from = [event.clientX, event.clientY];
      stage.classList.remove('is-aimed');
      if (target) {
        const [a, b] = target.dataset.goto.split(':');
        if (a === 's') toStory(Number(b));
        else go(Number(a), Number(b));
        return;
      }
      if (Math.abs(sum[0]) > Math.abs(sum[1])) step1('round', sum[0] > 0 ? 1 : -1);
      else step1('along', sum[1] > 0 ? 1 : -1);
    };
    // One swipe, one step: as soon as it is clear where it goes, and no
    // more until the finger has been lifted. Up is on, to the left the next unit.
    let finger = null;
    const onDown = (event) => {
      const [t] = event.touches;
      finger = event.touches.length === 1 && !idleRef.current && !zoomed() ? [t.clientX, t.clientY] : null;
    };
    const onSwipe = (event) => {
      if (idleRef.current || event.touches.length > 1 || zoomed()) return;
      event.preventDefault();
      if (!finger) return;
      const [x, y] = [finger[0] - event.touches[0].clientX, finger[1] - event.touches[0].clientY];
      if (Math.max(Math.abs(x), Math.abs(y)) < SWIPE) return;
      finger = null;
      if (Math.abs(x) > Math.abs(y)) step1('round', x > 0 ? 1 : -1);
      else step1('along', y > 0 ? 1 : -1);
    };
    stage.addEventListener('touchstart', onDown, { passive: true });
    stage.addEventListener('touchmove', onSwipe, { passive: false });
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointermove', onMove);
    view?.addEventListener('resize', onZoom);
    return () => {
      stage.removeEventListener('touchstart', onDown);
      stage.removeEventListener('touchmove', onSwipe);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointermove', onMove);
      view?.removeEventListener('resize', onZoom);
    };
  }, []);

  // While a page is open the picture stands above it or beside it (captions.js, `besidePage`), with the place's own words, where there is room. The film
  // is as large as the window all the while: it is its frame that glides there, so the camera goes from the band to the column and back by itself.
  const scene = sceneOf(s, q);
  const room = reading && !flow ? besidePage(scene, onStory ? 0 : u, window.innerWidth, window.innerHeight) : null;
  const beside = noFilm && !room?.foot ? null : room; // (Without a film the column stays, with a picture of the place: else the text jumped wider under one's eyes when the film gave up, and without WebGL nobody saw what else there is about it.)
  // (And all over it: the stage has a margin round it otherwise, and that would be an edge in the picture.)
  const shownAt = beside ? Math.max(window.innerWidth / stageW, window.innerHeight / stageH) : scale;
  const inStage = (at, of, all) => (at - (all - of * shownAt) / 2) / shownAt;
  const framed = ({ film }) => ({ x: Math.round(inStage(film.x, stageW, window.innerWidth)), y: Math.round(inStage(film.y, stageH, window.innerHeight)), tall: Math.round(film.tall / shownAt) });
  const frame = beside ? framed(beside) : picture;
  // What of the film the page leaves free, in px of the stage: no more is drawn (film/Film.jsx). (30: beside the paper's round corners one sees it as well.)
  flightRef.current.bare = beside && (beside.band || beside.side) ? (() => {
    const { innerWidth: W, innerHeight: H } = window;
    const [x, y] = [inStage(beside.side ? W - beside.side - 30 : 0, stageW, W), inStage(0, stageH, H)];
    return { x, y, w: inStage(W, stageW, W) - x, h: inStage(beside.foot ? beside.foot + 40 : beside.side ? H : beside.band + 30, stageH, H) - y };
  })() : null;
  const besideRef = useRef(null);
  besideRef.current = { film: beside?.film };
  /** Where the pointer is over the film there, in units of the room from its middle: the picture leans in (stage.js, `leans`). */
  const onLean = (px, py) => {
    const { film: at } = besideRef.current;
    flightRef.current.lean = px == null || !at ? null : [((px - at.x) * 5.6) / at.tall, ((py - at.y) * 5.6) / at.tall];
  };
  // Where the pointer is on the film, wherever that is: over the words or a button it is on those. Who is there notices (film/notice.js); and what
  // opens (the wall of questions, the three rooms) does so above a page as well, where its own buttons are not there (Words.jsx).
  const opensRef = useRef(null);
  opensRef.current = beside && filmed ? { scene, all: arrange(scene).opens } : null;
  useEffect(() => {
    let picked = -1;
    const picks = (n) => {
      if (n !== picked && opensRef.current) flightRef.current.picks?.(opensRef.current.scene, n);
      picked = n;
    };
    const nowhere = () => {
      flightRef.current.point = null;
      picks(-1);
    };
    const onPoint = ({ clientX, clientY, pointerType, target }) => {
      const canvas = stageRef.current?.querySelector('.trv-film');
      if (pointerType === 'touch' || !canvas || (target.closest?.('a, button, input') && !target.closest('.trv-pg__band')) || target.closest?.('.trv-pg__sheet-of-paper')) return nowhere();
      const box = canvas.getBoundingClientRect();
      const [x, y] = [((clientX - box.left) * STAGE.w) / box.width, ((clientY - box.top) * STAGE.h) / box.height];
      flightRef.current.point = [x, y];
      const { all } = opensRef.current || {};
      const { where } = flightRef.current;
      if (!all || !where) return picks(-1);
      return picks(all.findIndex(([px, py, z, w, h]) => {
        const [a, b] = [where(px - w / 2, py + h, z), where(px + w / 2, py, z)];
        return !!a && !!b && x > a.x && x < b.x && y > a.y && y < b.y; // (nowhere yet, before its first picture)
      }));
    };
    window.addEventListener('pointermove', onPoint, { passive: true });
    document.documentElement.addEventListener('pointerleave', nowhere);
    return () => {
      window.removeEventListener('pointermove', onPoint);
      document.documentElement.removeEventListener('pointerleave', nowhere);
    };
  }, []);
  const asked = askedOf(seen);
  const ahead = nextAsk(seen, onStory ? -1 : q); // the question that is next
  const question = QUESTIONS[q];
  const unit = UNITS[u];
  // The page that is open; and once it is shut, as it was, until it has cleared and the film's own words have taken over again (into.js).
  const sheetRef = useRef(null);
  const [, setCleared] = useState(null);
  const landedRef = useRef(!!reading); // came in at a page: no film has made way for that one
  if (reading) sheetRef.current = {
    slug: reading,
    anchor,
    way,
    unfilmed: noFilm,
    band: beside?.band ?? 0,
    side: beside?.side ?? 0,
    foot: beside?.foot ?? 0,
    said: onStory ? { tag: STORY[s].tag, h: aloneOf(s) } : { tag: `${unit.name} · ${question.short}`, h: answerOf(q, u).h },
    is: { s: onStory ? s : null, q, u: onStory ? null : u, slug: s === CLOSING ? (ORDER.includes(reading) && homeOf(reading).s === CLOSING ? reading : 'how-to-begin') : null },
    does: { onCalm: (k) => { flightRef.current.calm = k; }, onCovers: (is) => { flightRef.current.covered = is; }, onSilent: (is) => { flightRef.current.silent = is; }, onPlace: toMark, onUnit: moveTo, onRead: read, onShut: shut, onLeave, onWalk: walk, onLean },
  };
  else if (reduced) sheetRef.current = null;
  const sheet = sheetRef.current;
  useEffect(() => {
    if (reading) return undefined;
    landedRef.current = false;
    const id = setTimeout(() => { sheetRef.current = null; setCleared({}); }, BACK.gone);
    return () => clearTimeout(id);
  }, [reading]);
  // The film makes way at once, and the page has to be there then: its code comes over the line before anybody asks for it, once the film stands still.
  useEffect(() => {
    if (!filmed || !lit || prefersReducedMedia()) return undefined;
    const id = setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(thePage, { timeout: 2000 }) : thePage()), 1500);
    return () => clearTimeout(id);
  }, [filmed, lit]);
  const under = pageUnder(onStory ? { s } : { q });
  const signs = onStory ? [] : signposts(q, u, seen);
  const door = onStory || !under ? null : doorTo(q, signs);
  const cell = cellOf(q, u);
  const up = lift(form, scale);
  // On a narrow screen only the place and its ways on, as a stack.
  const stations = [];
  QUESTIONS.forEach((_, i) =>
    UNITS.forEach((__, j) => {
      if (!flow || stepsBetween(i, j, q, u) <= 1) stations.push([i, j]);
    })
  );
  if (flow) stations.sort((a, b) => stepsBetween(...a, q, u) - stepsBetween(...b, q, u));

  return (
    <div className={`trv${flow ? ' flow' : form}${arriving ? ' arriving' : ''}${onStory ? ' on-story' : ''}${reading ? ' reads' : sheet ? ' returns' : ''}${rewinds ? ' rewinds' : ''}${auto.quiet && !reading ? ' unattended' : ''}`} ref={rootRef} style={{ ...looks, '--s': shownAt, '--up': up, '--up-row': (1 + (up - 1) * Math.max(0, Math.min(1, (stageW - 1120) / 170))).toFixed(2), '--stage-w': `${stageW}px`, '--stage-h': `${stageH}px` }}>
      <div className="trv-fit" inert={reading ? '' : undefined}>
        <div className="trv-stage" ref={stageRef}>
          {/* The ground: what you travel over. Under the film; the cards are above it. */}
          {published || flow ? null : (
            <div className={`trv-ground${overMap ? ' is-wide' : ''}${filmed || outside ? ' is-veiled' : ''}`} style={{ top: VIEW.top, height: VIEW.bottom - VIEW.top }}>
              <div className="trv-world" ref={groundRef} style={{ width: MAP.w, height: MAP.h, transform: lens(camRef.current) }}>
                <Tracks s={s} led={led} closed={closed} q={q} u={u} lit={lit} trail={trail} arriving={arriving} />
                <Places />
                <Hubs s={s} q={q} u={u} wide={wide} onGo={go} onWide={onWide} />
              </div>
            </div>
          )}
          {published || flow ? null : (
            <>
              <div className="trv-haze rim" style={{ '--top': `${VIEW.top}px`, '--foot': `${VIEW.bottom}px` }} />
            </>
          )}
          {flow ? null : (
            <Film
              key={reel.nr}
              scene={sceneOf(s, q)}
              unit={onStory ? 0 : u}
              round={state.round}
              begins={s === 0 && !another} // (that is a video, in our own colours)
              back={comesBack}
              flightRef={flightRef}
              next={auto.mode === 'plays' && s === END ? sceneOf(0) : onStory && s < FORK ? sceneOf(s + 1) : ahead != null ? sceneOf(null, ahead) : sceneOf(onStory ? CLOSING : FORK)}
              shown={filmed}
              still={reduced || prefersReducedMedia()}
              w={stageW}
              h={stageH}
              scale={scale}
              frame={frame}
              shownAt={shownAt}
              page={!!beside}
              onNone={() => setNoFilm(true)}
              onLost={onLost}
            />
          )}
          {flow || published || noFilm || onStory ? null : <CrossSection shown={outside} q={q} u={u} seen={seen} whole={whole} onGo={go} onIn={onWide} />}
          {published ? <AsPublished question={question} onLeave={onLeave} /> : null}
          {!published ? (
            <div className={`trv-view${overMap ? ' is-wide' : ''}${filmed || outside ? ' is-outside' : ''}`} inert={filmed || outside ? '' : undefined} style={{ top: VIEW.top, height: VIEW.bottom - VIEW.top }}>
              <div className="trv-map">
                <div className="trv-world" ref={worldRef} style={{ width: MAP.w, height: MAP.h, transform: lens(camRef.current) }}>
                  {flow ? null : <StoryAround s={s} lit={lit} />}
                  {flow
                    ? null
                    : STORY.map((beat, k) => (
                        <StoryStation key={beat.id} k={k} s={s} q={q} u={u} lit={lit} dark={dark} depth={depth} onStory={toStory} gone={fromPlace(`s:${k}`)} />
                      ))}
                  {stations.map(([i, j]) => (
                    <Station key={`${i}:${j}`} i={i} j={j} s={s} q={q} u={u} lit={lit} dark={dark} depth={depth} onGo={go} onIn={wide ? onWide : undefined} gone={fromPlace(`${i}:${j}`)} />
                  ))}
                  {lit && !onStory && !wide ? <Satellites q={q} u={u} depth={depth} flow={flow} onLeave={onLeave} /> : null}
                  {flow ? null : <Pile pile={pile} lit={lit} tucked={tucked} apart={apart} base={base} pileRef={pileRef} held={heldRef.current} onGo={go} onStory={toStory} />}
                </div>
              </div>
            </div>
          ) : null}
          {filmed ? <div className="trv-shield" onClick={() => flightRef.current.hurry?.()} /> : null}
          {flow || noFilm ? null : <WordsIn key={state.round} name={place} beat={beat} shown={filmed} lit={lit} depth={depth} back={comesBack} still={reduced} flightRef={flightRef} onLeave={onLeave} asked={asked} onPath={onPath} onRead={(slug, to = null) => read(slug, to, true)} doored={door?.box} />}
          {flow || noFilm || STAGE.phone ? null : <Leads scene={scene} unit={onStory ? 0 : u} live={filmed && lit && !reading} flightRef={flightRef} tells onLead={follow} />}
          {!published && !flow ? (
            <div className="trv-glass" style={{ top: VIEW.top, height: VIEW.bottom - VIEW.top }}>
              {apart ? <LaidOut pile={pile} u={u} onGo={go} /> : null}
              {lit && !onStory && !wide && (door || depth >= SIGN.from) ? <Signposts key={place} signs={depth >= SIGN.from ? signs : []} door={door} onGo={go} onStory={toStory} onRead={() => read(under, null, true)} /> : null}
            </div>
          ) : null}

          {/* On the way in the stage has no controls: a name, a way past, and how to move. */}
          {flow ? null : (
            <div className={`trv-wayin${onStory ? ' shown' : ''}${STAGE.phone && onStory && beat < beatsAt(nameOf(state)) - 1 ? ' tells' : ''}${closing ? ' closing' : ''}`} inert={onStory ? undefined : ''}>
              {/* The owner's own logo: one, in the same spot at every place. It runs the story back to its beginning; there it is the door to everything there is ("clicking the neoflix logo at the start screen turns the record reflect refine home page", 2027-01-02). */}
              <button type="button" className="trv-wayin__brand" onClick={() => (s === 0 && auto.mode !== 'rewinds' ? read(CONTENTS_PAGE, null, true) : auto.back())} {...(s === 0 ? CONTENTS : TO_START)}>
                <Logo />
              </button>
              {noFilm ? null : <Moves />}
              <span className="trv-wayin__ways">
                {(onStory && s <= END) || auto.mode !== 'off' ? <Autoplay on={auto.on} rests={auto.mode === 'rests'} bare={STAGE.phone} onPress={auto.press} /> : null}
                {STAGE.phone || (s >= END && !closing) ? null : <button type="button" className="trv-wayin__skip" onClick={() => (closing ? toStory(FORK) : moveTo({ s: END }))}>
                  {closing ? 'Back to the questions' : 'Skip to the end'}
                </button>}
              </span>
              {/* The page under this place: the same thing, in full (site.js). */}
              {closing || !under ? null : (
                <button type="button" className={`trv-wayin__more${lit ? '' : ' later'}`} onClick={() => read(under, onStory ? atPart({ s }) : null, true)}>
                  <span>Read more</span>
                  {STAGE.phone ? null : (onStory && partUnder({ s })) || titleOf(under)}
                </button>
              )}
              {STAGE.phone && !closing ? <span className="trv-wayin__stops" aria-hidden="true">{STORY.slice(0, CLOSING).map((at, k) => <i key={at.id} className={k === s ? 'here' : k < s ? 'been' : undefined} style={k === s ? { '--of': beatsAt(`s:${k}`), '--n': beat + 1 } : undefined} />)}</span> : null}
              {closing && under ? (
                <button type="button" className={`trv-wayin__on first${lit ? '' : ' later'}`} onClick={() => read(under, null, true)}>
                  <span>{STORY[CLOSING].leads.label}</span>
                  <i aria-hidden="true">{isTouch() ? '↑' : '↓'}</i>
                </button>
              ) : closing ? (
                <Link className={`trv-wayin__on first${lit ? '' : ' later'}`} to={STORY[CLOSING].leads.to} onClick={onLeave}>
                  <span>{STORY[CLOSING].leads.label}</span>
                  <i aria-hidden="true">→</i>
                </Link>
              ) : (
                <button type="button" className={`trv-wayin__on${step === 0 && !beat && s !== FORK ? ' first' : ''}`} style={{ left: STAGE.upright ? '50%' : picture.x }} onClick={() => step1('along', 1, true)}>
                  <span>{step === 0 && !beat && s !== FORK ? (STAGE.phone ? 'Swipe up' : isTouch() ? 'Swipe up to walk on' : 'Scroll to walk on') : s === FORK ? (ahead == null ? 'How to start' : asked.some(Boolean) ? `Next: ${QUESTIONS[ahead].question}` : 'Or take them in order') : STORY[s]?.on || 'Go on'}</span>
                  <i aria-hidden="true">{isTouch() ? '↑' : '↓'}</i>
                </button>
              )}
            </div>
          )}

          <Console
            away={onStory && !flow}
            onLeave={onLeave}
            onSheet={flow || noFilm ? undefined : (sheet) => follow({ page: 'like-ours', sheet })}
            q={q}
            u={u}
            narrow={flow}
            films={!noFilm}
            asks={filmed}
            walked={flow || trail.length > 1}
            onStep={(d) => take('along', d, state)}
            onAll={() => (flow || noFilm ? read(CONTENTS_PAGE, null, true) : auto.back())}
            onGo={go}
            depth={depth}
            held={held || wide}
            onDepth={(d) => {
              setWideAt(null);
              dispatch({ type: 'depth', depth: d, hold: true });
            }}
            wide={wide}
            onWide={onWide}
            published={published}
            onPublished={setPublished}
          >
            <Mini q={q} u={u} depth={depth} seen={seen} trail={trail} onGo={go} />
          </Console>

          {/* What is in the picture, to read (one for the way in and for the questions: asked to stay, it goes along from place to place). */}
          {noFilm || !filmed || flow || reading ? null : <Told words={toldOf(sceneOf(s, q), u)} place={`${s}-${q}-${u}`} story={onStory} />}

          <Route q={q} u={u} asked={asked} ahead={ahead} shown={!onStory} onGo={go} onAll={() => toStory(FORK)} onNext={() => step1('along', 1, true)} />

          <div className="trv-sr" aria-live="polite">
            {/* (While one is reading a page the film says nothing: the page's own title is what is new.) */}
            {reading ? null : onStory ? (STAGE.phone && saidAt(nameOf(state)).beats[beat]) || `${STORY[s].h} ${STORY[s].turn || ''}` : `${unit.name}: ${QUESTIONS[q].question} ${answerOf(q, u).h} ${answerOf(q, u).b}`}
            {filmed && !reading ? ` In the picture: ${toldOf(sceneOf(s, q), u)}` : null}
          </div>
        </div>
      </div>
      {/* (The film of a real session, large over the story, from a card or from the screen in the room: reel/.) */}
      {reading || flow ? null : <Reel place="stage" onRead={follow} peeks={Peeks} />}
      {sheet ? (
        <Suspense fallback={null}>
          <Page {...sheet} goes={!reading} enters={!landedRef.current} />
        </Suspense>
      ) : null}
    </div>
  );
}
