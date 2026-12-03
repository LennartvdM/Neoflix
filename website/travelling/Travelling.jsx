import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { QUESTIONS, UNITS, TOOLBOX_TREE } from './places.js';
import {
  STAGE,
  VIEW,
  toStage,
  DASH,
  SLOTS,
  PITCH,
  DEPTHS,
  SEAMS_OPEN_AT,
  TERMINUS,
  DASH_FLOW,
  tracks,
  WHEEL,
  START,
  around,
  cellOf,
  inWorld,
  isNeighbour,
  addressOf,
  placeAt,
} from './world.js';
import Dust from './Dust.jsx';
import './travelling.css';

/**
 * The travelling interface: a grid of places (a question in a unit), of
 * which the reader only ever sees the one they are on and what stands
 * around it. A train, not a drone:
 *
 *   - Moving goes sideways. A step carries the world one place past you.
 *   - Staying goes deeper. What lies further on, what the place rests
 *     on and where it stops come up from behind it while you stay.
 *   - There is no camera. Nothing zooms; the reader stays put.
 *   - One gesture is one step.
 *
 * The rules (who stands where, at which depth) are world.js; the words
 * are places.js; this file draws them and listens.
 *
 * HOW A CARD TRAVELS. Every card on the stage is kept in `cards` with
 * the box it is drawn at and a phase. A place keeps one card (one DOM
 * element) for as long as it is on the stage, whatever its role, so the
 * CSS transitions on left/top/width/height carry it from slot to slot.
 *   enter  just added: drawn at its starting box, invisible
 *   in     drawn at its slot
 *   leave  no longer wanted: fading out, removed after the fade
 * Cards are only ever appended, never re-sorted: moving a DOM node
 * restarts its transitions.
 */

const LEAVE_MS = 520;

function startBox(item, moving, move) {
  const { slot } = item;
  // What a place rests on always slides down from under the subject.
  if (item.role === 'slip') return { ...slot, y: slot.y - 70 };
  // On a move, a new place comes in from one step away, in the
  // direction of travel.
  if (moving && item.q !== undefined) {
    return { ...slot, x: slot.x + move[1] * PITCH.x, y: slot.y + move[0] * PITCH.y };
  }
  // On staying, it comes out along its line: what lies two steps on from
  // behind the place one step on, everything else from behind the subject.
  const s = item.role === 'far' ? SLOTS.near : item.role === 'qfar' ? SLOTS.down : SLOTS.subject;
  return { ...slot, x: s.x + s.w / 2 - slot.w / 2, y: s.y + s.h / 2 - slot.h / 2 };
}

function reconcile(state, wanted, cause, now) {
  const moving = cause === 'move';
  const { move } = state;
  const byKey = new Map(wanted.map((item) => [item.key, item]));
  const live = new Set();
  let { serial, leaves } = state;

  const cards = state.cards.map((card) => {
    if (card.phase === 'leave') return card;
    const item = byKey.get(card.key);
    if (item) {
      live.add(card.key);
      // A card still on its way in keeps its starting box until it settles.
      return card.phase === 'enter' ? { ...card, item } : { ...card, item, box: item.slot };
    }
    leaves += 1;
    return {
      ...card,
      phase: 'leave',
      slide: moving,
      leftAt: now,
      // Left behind: carried three quarters of a step the other way.
      box: moving
        ? { ...card.box, x: card.box.x - move[1] * PITCH.x * 0.75, y: card.box.y - move[0] * PITCH.y * 0.75 }
        : card.box,
    };
  });

  wanted.forEach((item) => {
    if (live.has(item.key)) return;
    serial += 1;
    cards.push({
      id: `${item.key}#${serial}`,
      key: item.key,
      item,
      phase: 'enter',
      slide: moving && item.q !== undefined,
      box: startBox(item, moving, move),
    });
  });

  return { ...state, cards, serial, leaves };
}

function init(start) {
  const base = {
    q: start.q,
    u: start.u,
    depth: 1,
    held: false, // the reader set the depth by hand; staying no longer raises it
    step: 0,
    move: [0, 0],
    trail: [[start.q, start.u]],
    seen: { [`${start.q}:${start.u}`]: true },
    cards: [],
    serial: 0,
    leaves: 0,
  };
  return reconcile(base, around(start.q, start.u, 1), 'dwell', 0);
}

function reducer(state, action) {
  switch (action.type) {
    case 'go': {
      const { q, u } = action;
      if (!inWorld(q, u) || (q === state.q && u === state.u)) return state;
      const next = {
        ...state,
        q,
        u,
        depth: 1,
        held: false,
        step: state.step + 1,
        move: [Math.sign(q - state.q), Math.sign(u - state.u)],
        trail: [...state.trail, [q, u]],
        seen: { ...state.seen, [`${q}:${u}`]: true },
      };
      return reconcile(next, around(q, u, 1), 'move', action.now);
    }
    case 'depth': {
      // `only: 'raise'` is staying (never takes anything away again).
      if (action.only === 'raise' && state.depth >= action.depth) return state;
      const depth = Math.max(1, Math.min(DEPTHS.length, action.depth));
      if (depth === state.depth && !action.hold) return state;
      const next = { ...state, depth, held: state.held || !!action.hold };
      return reconcile(next, around(state.q, state.u, depth), 'dwell', action.now);
    }
    case 'arrive': {
      // Setting off from the call: the world is drawn afresh around the
      // chosen question, everything coming out from behind the subject.
      const { q } = action;
      const { u } = state;
      const first = state.step === 0;
      const next = {
        ...state,
        q,
        depth: 1,
        held: false,
        step: state.step + 1,
        move: [0, 0],
        cards: [],
        trail: first ? [[q, u]] : q === state.q ? state.trail : [...state.trail, [q, u]],
        seen: { ...(first ? {} : state.seen), [`${q}:${u}`]: true },
      };
      return reconcile(next, around(q, u, 1), 'dwell', action.now);
    }
    case 'settle':
      if (!state.cards.some((c) => c.phase === 'enter')) return state;
      return {
        ...state,
        cards: state.cards.map((c) => (c.phase === 'enter' ? { ...c, phase: 'in', slide: false, box: c.item.slot } : c)),
      };
    case 'sweep':
      return { ...state, cards: state.cards.filter((c) => !(c.phase === 'leave' && c.leftAt <= action.before)) };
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

const ARROW = { up: '↑', down: '↓' };

// The answer's size follows its length: a two-word answer fills the card.
const headlineSize = (text) => (text.length <= 12 ? 80 : text.length <= 20 ? 62 : text.length <= 27 ? 50 : 42);

function Card({ card, onGo, apart }) {
  const { item, box, phase, slide } = card;
  const leaving = phase === 'leave';
  const state = [phase !== 'in' && phase, slide && 'slide'].filter(Boolean).join(' ');
  const style = { left: box.x, top: box.y, width: box.w, height: box.h, order: item.order };
  const hidden = leaving ? { 'aria-hidden': true } : null;

  if (item.role === 'slip') {
    return (
      <div className={`trv-card slip ${state}`} style={style} {...hidden}>
        Rests on<b>{item.source[0]}</b>
        {item.source[1]}
      </div>
    );
  }
  if (item.role === 'film') {
    const { film } = item;
    return (
      <div
        className={`trv-card film ${state}`}
        style={{ ...style, backgroundImage: `url(${import.meta.env.BASE_URL}videos/session/${film.frame}.webp)` }}
        {...hidden}
      >
        <span className="trv-card__tag">On film · {film.at}</span>
        <span className="trv-card__who">{film.who}</span>
        <span className="trv-card__line">{film.line}</span>
      </div>
    );
  }
  if (item.role === 'edge') {
    return (
      <div className={`trv-card edge ${state}`} style={style} {...hidden}>
        <span className="trv-card__tag">Nobody has said</span>
        <span className="trv-card__hd">{item.text}</span>
      </div>
    );
  }

  const question = QUESTIONS[item.q];
  const unit = UNITS[item.u];
  const cell = cellOf(item.q, item.u);
  const isSubject = item.role === 'subject';
  const headline = cell ? cell.h : 'Not said.';
  const body = cell ? cell.b : `${unit.name}’s page does not say.`;
  const tag = isSubject
    ? `${unit.name} · ${unit.where}`
    : item.role === 'ques' || item.role === 'qfar'
      ? `${unit.name} · ${question.short}`
      : `In ${unit.name}`;
  const classes = ['trv-card', item.role, !cell && 'none', (item.q + item.u) % 2 && 'alt', state].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      // An answer shown in parts needs the room: its headline steps down.
      style={{ ...style, '--hs': `${cell?.parts ? Math.min(headlineSize(headline), 56) : headlineSize(headline)}px` }}
      data-arrow={item.role === 'ques' ? ARROW[item.dir] : undefined}
      tabIndex={isSubject || leaving ? -1 : 0}
      aria-current={isSubject ? 'true' : undefined}
      onClick={isSubject || leaving ? undefined : () => onGo(item.q, item.u)}
      {...hidden}
    >
      <span className="trv-card__city">{unit.name}</span>
      <span className="trv-card__src">{cell ? 'from the unit’s own page' : 'an open place'}</span>
      <span className="trv-card__tag">{tag}</span>
      <span className="trv-card__hd">{headline}</span>
      {isSubject && cell?.parts ? (
        // One surface, cut where the answer has parts. Staying opens the
        // seams; what holds for every part stays fused beneath them.
        <span className={`trv-parts${apart ? ' apart' : ''}${cell.all ? ' has-all' : ''}`}>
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
        <span className="trv-card__bd">{body}</span>
      )}
    </button>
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

// Where the subject sits in the world: the tracks are laid outward from it.
const HUB = { x: 670, y: 400 };

/**
 * The phases of a visit:
 *   call       the console is the page; the dashes are loose
 *   leaving    the console clears upward; the dashes fall into line
 *   here       travelling: the panel on top, the world, the route below
 *   returning  the world goes, the line breaks up, the panel folds back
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
  const probeRef = useRef(null);
  const { q, u, depth, held, step, trail, seen, cards, serial, leaves } = state;
  // On a narrow screen there is no call: it opens on the stack.
  const ph = flow ? 'here' : phase;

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

  const go = (nq, nu) => dispatch({ type: 'go', q: nq, u: nu, now: performance.now() });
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
      dispatch({ type: 'arrive', q: choiceRef.current, now: performance.now() });
      setPhase('here');
      setArriving(true);
    } else setPhase('call');
  };

  useEffect(() => {
    if (!arriving) return undefined;
    const timer = setTimeout(() => setArriving(false), 900);
    return () => clearTimeout(timer);
  }, [arriving]);

  /**
   * Where the tracks' dashes are, on the stage, for the dust to fall into
   * (or break up from). Measured from the same paths and dash offsets the
   * tracks are drawn with, so the hand-over is seamless.
   */
  const targetsFor = () => {
    const path = probeRef.current;
    if (!path) return [];
    const st = stateRef.current;
    const [tq, tu, td] = phaseRef.current === 'leaving' ? [choiceRef.current, st.u, 1] : [st.q, st.u, st.depth];
    const period = DASH.on + DASH.off;
    const out = [];
    for (const line of tracks(tq, tu, td)) {
      const offset = line.axis === 'row' ? tu * DASH_FLOW.row : line.axis === 'column' ? tq * DASH_FLOW.column : 0;
      path.setAttribute('d', line.d);
      const len = path.getTotalLength();
      for (let c = DASH.on / 2 - (((offset % period) + period) % period); c < len; c += period) {
        if (c < 0) continue;
        const p = path.getPointAtLength(c);
        const a = path.getPointAtLength(Math.max(0, c - 1));
        const b = path.getPointAtLength(Math.min(len, c + 1));
        const on = toStage(p.x, p.y);
        if (on.y < VIEW.top + 4 || on.y > VIEW.bottom - 4 || on.x < -10 || on.x > STAGE.w + 10) continue;
        out.push({
          x: on.x,
          y: on.y,
          a: Math.atan2(b.y - a.y, b.x - a.x),
          len: DASH.on * VIEW.scale,
          w: DASH.width * VIEW.scale,
          // Laid outward from where you stand.
          delay: Math.min(460, Math.hypot(p.x - HUB.x, p.y - HUB.y) * 0.55),
        });
      }
    }
    return out;
  };

  // New cards are painted once where they start, then sent to their slot.
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => dispatch({ type: 'settle' }));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [serial]);

  // Cards that have left are removed once their fade is over.
  useEffect(() => {
    if (!leaves) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'sweep', before: performance.now() - LEAVE_MS + 40 }), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaves]);

  // Staying goes deeper. Every move starts the clock again.
  useEffect(() => {
    if (held || published || ph !== 'here') return undefined;
    const timers = DEPTHS.map((level, i) =>
      i === 0
        ? null
        : setTimeout(() => dispatch({ type: 'depth', depth: i + 1, only: 'raise', now: performance.now() }), level.after)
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
        dispatch({ type: 'depth', depth: here.depth + 1, only: 'raise', now: performance.now() });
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
  const lines = tracks(q, u, depth);
  const world = ph === 'here' || ph === 'returning';

  return (
    <div className={`trv${flow ? ' flow' : ''}${arriving ? ' arriving' : ''}`} data-phase={ph} style={{ '--s': scale }}>
      <div className="trv-fit">
        <div className="trv-stage" ref={stageRef}>
          <svg className="trv-probe" aria-hidden="true">
            <path ref={probeRef} />
          </svg>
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
              <div
                className="trv-world"
                style={{ transform: `translate(${VIEW.x}px, ${VIEW.y - VIEW.top}px) scale(${VIEW.scale})` }}
              >
                <svg className="trv-tracks" viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} aria-hidden="true">
                  {lines.map((line) => (
                    <path
                      key={line.key}
                      d={line.d}
                      // The dashes pass with the world: a step right sends them left.
                      style={{ strokeDashoffset: line.axis === 'row' ? u * DASH_FLOW.row : line.axis === 'column' ? q * DASH_FLOW.column : 0 }}
                    />
                  ))}
                  {depth >= DEPTHS.length ? <circle cx={TERMINUS.x} cy={TERMINUS.y} r="7" /> : null}
                </svg>
                <div className="trv-field">
                  {cards.map((card) => (
                    <Card key={card.id} card={card} onGo={go} apart={depth >= SEAMS_OPEN_AT} />
                  ))}
                </div>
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
            onDepth={(d) => dispatch({ type: 'depth', depth: d, hold: true, now: performance.now() })}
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
