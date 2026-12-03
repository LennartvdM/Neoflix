import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { QUESTIONS, UNITS, TOOLBOX_TREE } from './places.js';
import {
  STAGE,
  STATION,
  SPAN,
  MAP,
  VIEW,
  CAMERA,
  DASH,
  DEPTHS,
  SEAMS_OPEN_AT,
  WHEEL,
  START,
  stationAt,
  centreOf,
  cameraAt,
  hopTop,
  lens,
  onStage,
  tracks,
  satellites,
  stepsBetween,
  cellOf,
  inWorld,
  isNeighbour,
  addressOf,
  placeAt,
} from './world.js';
import Dust from './Dust.jsx';
import './travelling.css';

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
 *
 * The rules (where stations stand, how the camera hops, what comes up
 * when) are world.js; the words are places.js; this file draws them and
 * listens. The camera is driven per frame, outside React: a hop is a
 * transform on one element, the map itself never re-renders for it.
 */

function init(start) {
  return {
    q: start.q,
    u: start.u,
    depth: 1,
    held: false, // the reader set the depth by hand; staying no longer raises it
    step: 0,
    trail: [[start.q, start.u]],
    seen: { [`${start.q}:${start.u}`]: true },
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'go': {
      const { q, u } = action;
      if (!inWorld(q, u) || (q === state.q && u === state.u)) return state;
      return {
        ...state,
        q,
        u,
        depth: 1,
        held: false,
        step: state.step + 1,
        trail: [...state.trail, [q, u]],
        seen: { ...state.seen, [`${q}:${u}`]: true },
      };
    }
    case 'depth': {
      // `only: 'raise'` is staying (never takes anything away again).
      if (action.only === 'raise' && state.depth >= action.depth) return state;
      const depth = Math.max(1, Math.min(DEPTHS.length, action.depth));
      if (depth === state.depth && !action.hold) return state;
      return { ...state, depth, held: state.held || !!action.hold };
    }
    case 'arrive': {
      // Setting off from the call, on the chosen question.
      const { q } = action;
      const { u } = state;
      const first = state.step === 0;
      return {
        ...state,
        q,
        depth: 1,
        held: false,
        step: state.step + 1,
        trail: first ? [[q, u]] : q === state.q ? state.trail : [...state.trail, [q, u]],
        seen: { ...(first ? {} : state.seen), [`${q}:${u}`]: true },
      };
    }
    default:
      return state;
  }
}

/** The stage is drawn at 1440×900 and scaled to the window as one piece. */
function useFit() {
  const [fit, setFit] = useState({ scale: 1, flow: false });
  useLayoutEffect(() => {
    const measure = () => {
      const w = window.innerWidth - 32;
      const h = window.innerHeight - 24;
      const flow = w < 900;
      setFit({ flow, scale: flow ? 1 : Math.min(w / STAGE.w, Math.max(h, 520) / STAGE.h) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return fit;
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The camera. Rests on the station (q, u); when that changes it hops:
 * the zoom dips (in log space, so the pull-out feels even) while the
 * point it looks at crosses over, eased so most of the crossing happens
 * high up. A new step during a hop starts the next hop from wherever the
 * camera is. `camRef` always holds where it is now.
 */
function useCamera(worldRef, q, u, active, reduced, onLand) {
  const landRef = useRef(onLand);
  landRef.current = onLand;
  const camRef = useRef(cameraAt(q, u));
  const rafRef = useRef(0);
  const wasActive = useRef(false);
  useLayoutEffect(() => {
    const el = worldRef.current;
    const to = cameraAt(q, u);
    // Arriving on the map is not a hop: the camera is simply there.
    const arriving = !wasActive.current;
    wasActive.current = active && !!el;
    cancelAnimationFrame(rafRef.current);
    if (!el) {
      camRef.current = to;
      return undefined;
    }
    const from = { ...camRef.current };
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    if (!active || arriving || reduced || far < 1) {
      camRef.current = to;
      el.style.transform = lens(to);
      el.classList.remove('is-hopping');
      landRef.current({ q, u });
      return undefined;
    }
    const top = hopTop(from, to);
    const dip = Math.log(Math.min(from.s, to.s) / top);
    const ms = Math.min(CAMERA.maxMs, CAMERA.ms * (0.8 + 0.2 * Math.sqrt(far / SPAN.x)));
    const t0 = performance.now();
    el.classList.add('is-hopping');
    // Taking off: no station is lit until the camera comes down.
    landRef.current(null);
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = easeInOut(t);
      const ls = Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e - dip * Math.sin(Math.PI * t);
      const cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, s: Math.exp(ls) };
      camRef.current = cam;
      el.style.transform = lens(cam);
      if (t < 1) rafRef.current = requestAnimationFrame(frame);
      else {
        el.classList.remove('is-hopping');
        landRef.current({ q, u });
      }
    };
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [q, u, active, reduced]);
  return camRef;
}

// The answer's size follows its length: a two-word answer fills the card.
const headlineSize = (text) => (text.length <= 12 ? 80 : text.length <= 20 ? 62 : text.length <= 27 ? 50 : 42);

/**
 * One station: one place on the map. The one you are on is the one dark
 * object; the ways on (a step away) are white and can be taken; further
 * off they fade with the distance, until you stay or hop, when the map
 * is legible everywhere.
 */
function Station({ i, j, q, u, lit, depth, onGo }) {
  const question = QUESTIONS[i];
  const unit = UNITS[j];
  const cell = cellOf(i, j);
  const here = i === q && j === u;
  const d = stepsBetween(i, j, q, u);
  const at = stationAt(i, j);
  const headline = cell ? cell.h : 'Not said.';
  const body = cell ? cell.b : `${unit.name}’s page does not say.`;
  // The one you are on turns dark when the camera has come down on it.
  const reach = here && lit ? 'here' : here ? 'landing' : d === 1 ? 'next' : d === 2 ? (depth >= 2 ? 'soon' : 'off') : 'far';
  const classes = ['trv-st', reach, !cell && 'none'].filter(Boolean).join(' ');
  return (
    <button
      type="button"
      className={classes}
      style={{
        left: at.x,
        top: at.y,
        width: STATION.w,
        height: STATION.h,
        // An answer shown in parts needs the room: its headline steps down.
        '--hs': `${cell?.parts ? Math.min(headlineSize(headline), 56) : headlineSize(headline)}px`,
        '--d': `${Math.min(d, 6) * 70}ms`,
      }}
      tabIndex={reach === 'next' ? 0 : -1}
      aria-current={here ? 'true' : undefined}
      aria-label={here ? undefined : `${question.short}, ${unit.name}: ${headline}`}
      onClick={here ? undefined : () => onGo(i, j)}
    >
      <span className="trv-st__city">{unit.name}</span>
      <span className="trv-st__src">{cell ? 'from the unit’s own page' : 'an open place'}</span>
      <span className="trv-st__tag">
        {here ? `${unit.name} · ${unit.where}` : `${unit.name} · ${question.short}`}
      </span>
      <span className="trv-st__hd">{headline}</span>
      {here && lit && cell?.parts ? (
        // One surface, cut where the answer has parts. Staying opens the
        // seams; what holds for every part stays fused beneath them.
        <span className={`trv-parts${depth >= SEAMS_OPEN_AT ? ' apart' : ''}${cell.all ? ' has-all' : ''}`}>
          <span className="trv-parts__row">
            {cell.parts.map((part) => (
              <span key={part} className="trv-part">
                {part}
              </span>
            ))}
          </span>
          {cell.all ? <span className="trv-parts__all">{cell.all}</span> : null}
        </span>
      ) : (
        <span className="trv-st__bd">{body}</span>
      )}
    </button>
  );
}

/** What comes up around the station you are on while you stay. */
function Satellites({ q, u, depth }) {
  if (depth < 3) return null;
  const question = QUESTIONS[q];
  const cell = cellOf(q, u);
  const at = satellites(q, u);
  const box = (b) => ({ left: b.x, top: b.y, width: b.w, height: b.h });
  return (
    <>
      {question.under.slice(0, at.slips.length).map((source, i) => (
        <div key={`s${q}:${u}:${i}`} className="trv-sat slip" style={{ ...box(at.slips[i]), '--d': `${i * 90}ms` }}>
          Rests on<b>{source[0]}</b>
          {source[1]}
        </div>
      ))}
      {cell?.film ? (
        <div
          key={`f${q}:${u}`}
          className="trv-sat film"
          style={{ ...box(at.film), backgroundImage: `url(${import.meta.env.BASE_URL}videos/session/${cell.film.frame}.webp)` }}
        >
          <span className="trv-st__tag">On film · {cell.film.at}</span>
          <span className="trv-sat__who">{cell.film.who}</span>
          <span className="trv-sat__line">{cell.film.line}</span>
        </div>
      ) : null}
      {depth >= 4 ? (
        <div key={`e${q}:${u}`} className="trv-sat edge" style={{ left: at.edge.x, top: at.edge.y, width: at.edge.w }}>
          <span className="trv-st__tag">Nobody has said</span>
          <span className="trv-st__hd">{question.edge}</span>
        </div>
      ) : null}
    </>
  );
}

/**
 * The tracks, and on them the way you came: every step you took drawn
 * again in blue (a jump goes along the row, then down the column).
 */
function Tracks({ q, u, depth, trail }) {
  const walked = [];
  for (let k = 1; k < trail.length; k += 1) {
    const [aq, au] = trail[k - 1];
    const [bq, bu] = trail[k];
    const a = centreOf(aq, au);
    const m = centreOf(aq, bu);
    const b = centreOf(bq, bu);
    walked.push(`M${a.x} ${a.y} L${m.x} ${m.y} L${b.x} ${b.y}`);
  }
  const at = satellites(q, u);
  return (
    <svg className="trv-tracks" width={MAP.w} height={MAP.h} aria-hidden="true">
      {tracks().map((t) => (
        <line key={t.key} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />
      ))}
      <path className="walked" d={walked.join(' ')} />
      {depth >= 4 ? (
        <g key={`spur${q}:${u}`} className="spur">
          <path d={at.spur} />
          <circle cx={at.end.x} cy={at.end.y} r="10" />
        </g>
      ) : null}
    </svg>
  );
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
    <div className="trv-mini panel-only" style={{ '--d': '0.5s' }} role="group" aria-label="Every place">
      <svg width={UNITS.length * CW} height={QUESTIONS.length * CH} aria-hidden="true">
        <polyline points={points} />
      </svg>
      {QUESTIONS.map((question, i) =>
        UNITS.map((unit, j) => {
          const here = i === q && j === u;
          const classes = [
            'trv-mini__cell',
            !question.cells[j] && 'none',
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
 * The console. On arrival it is the whole page: a name, one sentence, one
 * question in a field and one button (after the owner's look at Google's
 * Antigravity sign-in, 2026-12: a page that opens with a simple call to
 * action and a function). When you set off it clears out of the way,
 * upward, and unfolds into the control panel. The question itself
 * travels: the same element goes from the field to the panel's first
 * line. Everything else either belongs to the call and folds away, or
 * belongs to the panel and unfolds, a beat after the move.
 */
function Console({ panel, q, u, onStep, onSetOff, onHome, onGo, depth, held, onDepth, published, onPublished, children }) {
  const question = QUESTIONS[q];
  return (
    <section className={`trv-console${panel ? ' is-panel' : ''}`} aria-label={panel ? 'Controls' : 'Start'}>
      <h1 className="trv-console__brand">
        <button type="button" onClick={panel ? onHome : undefined} tabIndex={panel ? 0 : -1} title={panel ? 'Back to the start' : undefined}>
          <svg className="trv-console__mark" viewBox="0 0 44 8" aria-hidden="true">
            {[4, 16, 28, 40].map((cx, i) => (
              <circle key={cx} cx={cx} cy="4" r="3.4" opacity={1 - i * 0.18} />
            ))}
          </svg>
          Neoflix
        </button>
      </h1>
      <p className="trv-console__lede call-only">
        Four neonatal units film their care and review it together. Ask all four the same question.
      </p>
      <div className="trv-console__field call-only" aria-hidden="true" />
      <div className="trv-console__ask">
        <b>{number(q)}</b>
        <h2>{question.question}</h2>
        <span className="trv-console__steps">
          <button type="button" aria-label="Previous question" disabled={q === 0} onClick={() => onStep(-1)}>
            ↑
          </button>
          <button type="button" aria-label="Next question" disabled={q === QUESTIONS.length - 1} onClick={() => onStep(1)}>
            ↓
          </button>
        </span>
      </div>
      <button type="button" className="trv-console__go call-only" onClick={onSetOff} tabIndex={panel ? -1 : 0}>
        Ask the four units
      </button>
      <p className="trv-console__hint call-only">or scroll down · arrows and a trackpad work all the way</p>

      <p className="trv-console__note panel-only" style={{ '--d': '0.3s' }}>
        A design study. Answers are shortened from each unit’s own page; film lines are its subtitles.
      </p>
      <div className="trv-console__units panel-only" style={{ '--d': '0.36s' }} role="group" aria-label="Unit">
        {UNITS.map((unit, j) => (
          <button
            key={unit.id}
            type="button"
            className={question.cells[j] ? undefined : 'none'}
            aria-pressed={j === u}
            tabIndex={panel ? 0 : -1}
            onClick={() => onGo(q, j)}
          >
            {unit.name}
          </button>
        ))}
      </div>
      <div className="trv-console__switch panel-only" style={{ '--d': '0.42s' }} role="group" aria-label="View">
        <button type="button" aria-pressed={!published} tabIndex={panel ? 0 : -1} onClick={() => onPublished(false)}>
          Travelling
        </button>
        <button type="button" aria-pressed={published} tabIndex={panel ? 0 : -1} onClick={() => onPublished(true)}>
          As published
        </button>
      </div>
      <div className="trv-console__depth panel-only" style={{ '--d': '0.48s' }} role="group" aria-label="Depth">
        <i>{depth < DEPTHS.length && !held && !published ? 'stay …' : ''}</i>
        {DEPTHS.map((level, i) => (
          <button
            key={level.name}
            type="button"
            className={i + 1 <= depth ? 'on' : undefined}
            aria-pressed={i + 1 <= depth}
            tabIndex={panel ? 0 : -1}
            onClick={() => onDepth(i + 1)}
          >
            {level.name}
          </button>
        ))}
      </div>
      {children}
    </section>
  );
}

/**
 * The route: the eight questions in the order a unit meets them, as a
 * line along the bottom. The story is walked along it: going down a
 * question is a stop further on, and the dark marker (with the unit you
 * are in) travels the line. What you have walked is drawn in blue.
 */
function Route({ q, u, seen, shown, onGo }) {
  const at = (i) => `${(i / (QUESTIONS.length - 1)) * 100}%`;
  return (
    <nav className={`trv-route${shown ? ' shown' : ''}`} aria-label="The questions, in the order a unit meets them">
      <span className="trv-route__line" />
      <span className="trv-route__walked" style={{ width: at(q) }} />
      {QUESTIONS.map((question, i) => {
        const been = UNITS.some((unit, j) => seen[`${i}:${j}`]);
        return (
          <button
            key={question.slug}
            type="button"
            className={`trv-route__stop${i === q ? ' on' : ''}${been ? ' been' : ''}`}
            style={{ left: at(i) }}
            aria-current={i === q ? 'step' : undefined}
            tabIndex={shown ? 0 : -1}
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
    </nav>
  );
}

/**
 * The control: the same question in the toolbox's own tree, with the
 * pages a reader has to open today to piece the answer together.
 */
function AsPublished({ question }) {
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
            <div key={entry.id} className={`trv-docs__it${entry.sub ? ' sub' : ''}${hit.has(entry.id) ? ' hit' : ''}`}>
              {entry.label}
            </div>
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
              {entry.label}
              {entry.id.startsWith('u-') ? <small>one unit’s answer</small> : null}
            </li>
          ))}
        </ol>
        <p className="trv-docs__back">Switch back: the same pieces, arriving around the one you are on.</p>
      </div>
    </div>
  );
}

function useReducedMotion() {
  const [reduced] = useState(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  return reduced;
}

/**
 * The phases of a visit:
 *   call       the console is the page; the dashes are loose
 *   leaving    the console clears upward; the dashes fall into line
 *   here       travelling: the panel on top, the map, the route below
 *   returning  the map goes, the line breaks up, the panel folds back
 * A link to a place (?q=…&unit=…) arrives straight in `here`.
 */
export default function Travelling() {
  const [linked] = useState(() => placeAt(window.location.search));
  const [state, dispatch] = useReducer(reducer, null, () => init(linked || START));
  const [phase, setPhase] = useState(linked ? 'here' : 'call');
  const [choice, setChoice] = useState((linked || START).q);
  const [arriving, setArriving] = useState(false);
  const [published, setPublished] = useState(false);
  const { scale, flow } = useFit();
  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const worldRef = useRef(null);
  const { q, u, depth, held, step, trail, seen } = state;
  // On a narrow screen there is no call: it opens on the stack.
  const ph = flow ? 'here' : phase;
  const world = ph === 'here' || ph === 'returning';
  const [lit, setLit] = useState(true);
  const camRef = useCamera(worldRef, q, u, world && !flow, reduced, (at) => setLit(!!at));

  const stateRef = useRef(state);
  stateRef.current = state;
  const phaseRef = useRef(ph);
  phaseRef.current = ph;
  const choiceRef = useRef(choice);
  choiceRef.current = choice;
  const flowRef = useRef(flow);
  flowRef.current = flow;
  const idleRef = useRef(published || flow);
  idleRef.current = published || flow;

  const go = (nq, nu) => dispatch({ type: 'go', q: nq, u: nu });
  const setOff = () => {
    if (phaseRef.current === 'call') setPhase('leaving');
  };
  const toCall = () => {
    if (phaseRef.current !== 'here' || flowRef.current) return;
    setChoice(stateRef.current.q);
    setPublished(false);
    setPhase('returning');
  };
  const onDustDone = (inLine) => {
    if (inLine) {
      dispatch({ type: 'arrive', q: choiceRef.current });
      setPhase('here');
      setArriving(true);
    } else setPhase('call');
  };

  useEffect(() => {
    if (!arriving) return undefined;
    const timer = setTimeout(() => setArriving(false), 1200);
    return () => clearTimeout(timer);
  }, [arriving]);

  /**
   * Where the tracks' dashes are, on the stage, for the dust to fall into
   * (or break up from): the same lines and dash pattern the tracks are
   * drawn with, seen through the camera that will (or did) rest there.
   */
  const targetsFor = () => {
    const st = stateRef.current;
    const cam = phaseRef.current === 'leaving' ? cameraAt(choiceRef.current, st.u) : camRef.current;
    const mid = onStage(cam, cam.x, cam.y);
    const period = DASH.on + DASH.off;
    const out = [];
    for (const t of tracks()) {
      const len = Math.hypot(t.x2 - t.x1, t.y2 - t.y1);
      const a = Math.atan2(t.y2 - t.y1, t.x2 - t.x1);
      for (let c = DASH.on / 2; c < len; c += period) {
        const on = onStage(cam, t.x1 + Math.cos(a) * c, t.y1 + Math.sin(a) * c);
        if (on.y < VIEW.top + 4 || on.y > VIEW.bottom - 4 || on.x < -10 || on.x > STAGE.w + 10) continue;
        out.push({
          x: on.x,
          y: on.y,
          a,
          len: DASH.on * cam.s,
          w: DASH.width * cam.s,
          // Laid outward from where you stand.
          delay: Math.min(460, Math.hypot(on.x - mid.x, on.y - mid.y) * 0.6),
        });
      }
    }
    return out;
  };

  // Staying goes deeper. Every move starts the clock again.
  useEffect(() => {
    if (held || published || ph !== 'here') return undefined;
    const timers = DEPTHS.map((level, i) =>
      i === 0
        ? null
        : setTimeout(() => dispatch({ type: 'depth', depth: i + 1, only: 'raise' }), level.after + (step ? 0 : 400))
    );
    return () => timers.forEach(clearTimeout);
  }, [step, held, published, ph]);

  // A place has an address. It follows the reader without filling the
  // history: Back leaves the interface, the trail is the way back in it.
  useEffect(() => {
    if (step === 0 || ph !== 'here') return;
    try {
      window.history.replaceState(window.history.state, '', window.location.pathname + addressOf(q, u));
    } catch {
      // A sandboxed frame may refuse; the address is a convenience.
    }
  }, [step, q, u, ph]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('textarea,input') || event.metaKey || event.ctrlKey || event.altKey) return;
      const here = stateRef.current;
      const onButton = !!event.target.closest?.('button');
      const now = phaseRef.current;
      if (now === 'call') {
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || ((event.key === 'Enter' || event.key === ' ') && !onButton)) setOff();
        else return;
      } else if (now !== 'here') {
        // Mid-move: keys wait.
        if (!event.key.startsWith('Arrow')) return;
      } else if (event.key === 'ArrowRight') go(here.q, here.u + 1);
      else if (event.key === 'ArrowLeft') go(here.q, here.u - 1);
      else if (event.key === 'ArrowDown') go(here.q + 1, here.u);
      else if (event.key === 'ArrowUp') {
        // Up from the first question is back to the start.
        if (here.q === 0) toCall();
        else go(here.q - 1, here.u);
      } else if (event.key === ' ' && !onButton) {
        // Space brings the next depth now.
        dispatch({ type: 'depth', depth: here.depth + 1, only: 'raise' });
      } else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // One gesture, one step (see WHEEL in world.js). A native listener:
  // React's wheel events are passive and could not stop the page.
  useEffect(() => {
    const stage = stageRef.current;
    let sum = [0, 0];
    let last = 0;
    let spent = false;
    const onWheel = (event) => {
      if (idleRef.current) return;
      event.preventDefault();
      const now = Date.now();
      if (now - last > WHEEL.gap) {
        spent = false;
        sum = [0, 0];
      }
      last = now;
      if (spent) return;
      const at = phaseRef.current;
      if (at === 'leaving' || at === 'returning') return;
      sum[0] += event.deltaX;
      sum[1] += event.deltaY;
      const ax = Math.abs(sum[0]);
      const ay = Math.abs(sum[1]);
      if (Math.max(ax, ay) < WHEEL.threshold) return;
      spent = true;
      const here = stateRef.current;
      if (at === 'call') {
        // Scrolling on is setting off.
        if (ay >= ax && sum[1] > 0) setOff();
        return;
      }
      if (ax > ay) go(here.q, here.u + (sum[0] > 0 ? 1 : -1));
      else if (sum[1] < 0 && here.q === 0) toCall();
      else go(here.q + (sum[1] > 0 ? 1 : -1), here.u);
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  const panel = ph === 'leaving' || ph === 'here';
  const shownQ = ph === 'call' || ph === 'leaving' ? choice : q;
  const question = QUESTIONS[q];
  const unit = UNITS[u];
  const cell = cellOf(q, u);
  // On a narrow screen only the place and its ways on, as a stack.
  const stations = [];
  QUESTIONS.forEach((_, i) =>
    UNITS.forEach((__, j) => {
      if (!flow || stepsBetween(i, j, q, u) <= 1) stations.push([i, j]);
    })
  );
  if (flow) stations.sort((a, b) => stepsBetween(...a, q, u) - stepsBetween(...b, q, u));

  return (
    <div className={`trv${flow ? ' flow' : ''}${arriving ? ' arriving' : ''}`} data-phase={ph} style={{ '--s': scale }}>
      <div className="trv-fit">
        <div className="trv-stage" ref={stageRef}>
          {flow ? null : (
            <Dust
              className={`trv-dust${ph === 'here' ? ' is-done' : ''}`}
              gathered={ph === 'leaving' || ph === 'here'}
              targetsFor={targetsFor}
              onDone={onDustDone}
              scale={scale}
              reduced={reduced}
            />
          )}

          {world && published ? <AsPublished question={question} /> : null}
          {world && !published ? (
            <div
              className={`trv-view${ph === 'returning' ? ' is-going' : ''}`}
              style={{ top: VIEW.top, height: VIEW.bottom - VIEW.top }}
            >
              <div className="trv-world" ref={worldRef} style={{ width: MAP.w, height: MAP.h, transform: lens(camRef.current) }}>
                {flow ? null : <Tracks q={q} u={u} depth={depth} trail={trail} />}
                {stations.map(([i, j]) => (
                  <Station key={`${i}:${j}`} i={i} j={j} q={q} u={u} lit={lit} depth={depth} onGo={go} />
                ))}
                {lit ? <Satellites q={q} u={u} depth={depth} /> : null}
              </div>
            </div>
          ) : null}

          <Console
            panel={panel}
            q={shownQ}
            u={u}
            onStep={(d) => (ph === 'here' ? go(q + d, u) : setChoice((c) => Math.max(0, Math.min(QUESTIONS.length - 1, c + d))))}
            onSetOff={setOff}
            onHome={toCall}
            onGo={go}
            depth={depth}
            held={held}
            onDepth={(d) => dispatch({ type: 'depth', depth: d, hold: true })}
            published={published}
            onPublished={setPublished}
          >
            <Mini q={q} u={u} depth={depth} seen={seen} trail={trail} onGo={go} />
          </Console>

          <Route q={q} u={u} seen={seen} shown={ph === 'here'} onGo={go} />

          <div className="trv-sr" aria-live="polite">
            {ph === 'here' ? `${unit.name}: ${cell ? `${cell.h} ${cell.b}` : 'Not said.'}` : ''}
          </div>
        </div>
      </div>
    </div>
  );
}
