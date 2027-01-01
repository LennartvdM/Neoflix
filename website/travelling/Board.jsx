/**
 * Board.jsx — the pattern sheet: everything the site is made of, from one person to a scene of the film, and beside it a control for each thing one can choose. `/travelling/?look`.
 *
 * The owner, 2026-12-30: "one of those design pattern sheets that break down all the elements and allow them to be tweaked through it all like a control board … it demonstrates clear ontology."
 * The controls are the list in look.js, and nothing else; what stands beside them are the site's own parts with its own words, no copies. Pointing at a colour shows who has it: the rest steps back.
 *
 * In Framer the controls are the component's own (its properties), so there each specimen is a component by itself: `Specimen({ is, values })`, `is` one of SPECIMENS. Nothing here asks for a window while it
 * is drawn, and nothing moves by itself but the film.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import './look.css';
import './travelling.css';
import './page.css';
import './column.css';
import './layout.css';
import '../wider/figures/figures.css';
import './board.css';
import { GROUPS, LOOK, colours, lookOf } from './look.js';
import { More, Sheet } from './Page.jsx';
import Card from './peek/Card.jsx';
import { targetOf } from './peek/levels.js';
import { MORE } from '../wider/content/more.js';
import { Person } from '../wider/figures/people.jsx';
import { Child } from '../wider/figures/child.jsx';
import { Camera, Rack, Recording, Says, Screen, Sheet as Form } from '../wider/figures/props.jsx';
import Film from './film/Film.jsx';
import { forward } from './forward.js';

const nowhere = { onRead() {}, onLeave() {}, onUnit() {} };
/** A part of a page by its name, as it stands there; `less`: only the beginning of it. */
const partOf = (slug, name, less) => {
  const part = MORE[slug].find((one) => (name ? one.name === name : !one.name));
  return less ? { ...part, ...less(part) } : part;
};
const Shown = ({ slug, name, less }) => <More part={partOf(slug, name, less)} slug={slug} does={nowhere} />;

const WHO = [['doctor', 'Doctor'], ['nurse', 'Nurse'], ['other', 'Colleague'], ['guide', 'Senior'], ['parent', 'Parent'], ['partner', 'Partner']];
function People() {
  return (
    <ul className="lk-people nfg">
      {WHO.map(([as, title], n) => (
        <li key={as}><svg viewBox="-34 -80 68 86" aria-hidden="true"><Person as={as} look={n < 3 ? 0.5 : -0.5} /></svg><b>{title}</b></li>
      ))}
    </ul>
  );
}
function Colours() {
  return (
    <ul className="lk-colours">
      {LOOK.filter((it) => it.type === 'color').map((it) => (
        <li key={it.name}>
          <span>{[it.name, ...Object.keys(it.along ?? {})].map((name) => <i key={name} style={{ background: `var(--c-${name})` }} title={name} />)}</span>
          <b>{it.title}</b><small>{it.says}</small>
        </li>
      ))}
    </ul>
  );
}
function Letters() {
  return (
    <div className="lk-letters">
      <div><small>Title</small><h1>What if it captured a mistake?</h1></div>
      <div><small>Heading</small><h2>What people remember afterwards</h2></div>
      <div><small>Label</small><i className="label">To take along</i></div>
      <div><small>Text</small><p>Nobody watches for the sake of finding a mistake. You look at how it went, <mark>with the people who were there</mark>.</p></div>
      <div><small>Small</small><p className="trv-pg__small">A source, or something to bear in mind.</p></div>
    </div>
  );
}
const THINGS = [
  ['Camera', '-46 -128 92 134', <Camera x={0} y={0} runs />],
  ['Screen', '-84 -52 168 104', <Screen x={0} y={0} />],
  ['Recording', '-40 -30 80 60', <Recording x={0} y={0} on />],
  ['Child', '-40 -26 80 52', <Child x={0} y={0} k={1} />],
  ['Where it is kept', '-64 -116 128 212', <Rack x={0} y={0} />],
  ['Form', '-42 -54 84 108', <Form x={0} y={0} />],
  ['A question', '-34 -34 68 60', <Says x={0} y={100} says="ask" />],
  ['A yes', '-34 -34 68 60', <Says x={0} y={100} says="yes" />],
];
function Things() {
  return <ul className="lk-things nfg">{THINGS.map(([title, box, thing]) => <li key={title}><svg viewBox={box} className="nfg-room nfg-has" aria-hidden="true">{thing}</svg><b>{title}</b></li>)}</ul>;
}
function Leads() {
  return (
    <div className="lk-leads">
      <div><button type="button" className="trv-pg__film">Back to the film</button><small>The one thing to press</small></div>
      <div><div className="trv-pg__takes"><button type="button">Print this</button></div><small>What else one can do</small></div>
      <div><p>It’s <a href="#it">on another page</a>.</p><small>In a text</small></div>
      <div className="lk-peek"><div className="pk"><Card target={targetOf('/questions/what-is-recorded#The equipment')} level={2} /></div><small>What one sees of it by pointing at it</small></div>
    </div>
  );
}
/** One place of the film, living, as large as the box it stands in. It is made once the sheet is there. */
function Living({ place = 'yours', values }) {
  const box = useRef(null);
  const flight = useRef({ lasts: () => 0, pace: 1, hurry: null });
  const [size, setSize] = useState(null);
  const [none, setNone] = useState(false);
  const has = JSON.stringify(values ?? {});
  useEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box.current;
      if (w && h) setSize((was) => (was && was.w === w && was.h === h ? was : { w, h }));
    };
    const looks = new ResizeObserver(fit);
    looks.observe(box.current);
    return () => looks.disconnect();
  }, []);
  useEffect(() => { if (size) flight.current.looks?.(box.current); }, [has, !!size]);
  return (
    <div ref={box} className="lk-film">
      {size && !none ? (
        <Film scene={place} unit={0} begins={false} back flightRef={flight} next={null} shown still={window.matchMedia('(prefers-reduced-motion: reduce)').matches} w={size.w} h={size.h} scale={1}
          frame={{ x: size.w / 2, y: size.h / 2, tall: Math.min(size.h, size.w / 1.5) }} onNone={() => setNone(true)} onLost={() => setNone(true)} />
      ) : null}
      {none ? <p>The film needs a graphics card, and there is none here.</p> : null}
    </div>
  );
}

/** From small to large. `says`: what it is for. `wears`: the colours in it that a style cannot be asked about, for it is painted (film/tints.js). */
export const SPECIMENS = [
  { is: 'people', title: 'People', says: 'Large heads, no faces, two hands. Who works on the ward wears a cap, who comes to visit has hair. The same people walk through the film and stand on every page.', what: People },
  { is: 'colours', title: 'Colours', says: 'A colour belongs to somebody, or it has one job. The paler ones beside it go along with it.', what: Colours },
  { is: 'letters', title: 'Letters', says: 'Two letters, and few sizes: a title says what the page is about, a heading what this part is about.', what: Letters },
  { is: 'things', title: 'Things', says: 'What they work with. Each is drawn once, and means the same wherever it stands.', what: Things },
  { is: 'picture', title: 'Text with a drawing', says: 'What one reads, and beside it a drawing that shows the same or counts it. About half of the drawings stand left.', what: () => <Shown slug="we-debrief" name="Even with a stopwatch" /> },
  { is: 'steps', title: 'Steps', says: 'For what is done in an order.', what: () => <Shown slug="the-first-look" name="From the recording to the session" less={(part) => ({ kind: 'steps', name: 'Before the session', tells: null, steps: part.steps.slice(0, 3) })} /> },
  { is: 'table', title: 'Table', says: 'For what one compares. The first column has the names.', what: () => <Shown slug="the-first-look" name="Three more questions, and why" /> },
  { is: 'dialogue', title: 'What was said', says: 'Word for word, out of the film about a session in Leiden.', what: () => <Shown slug="the-first-look" name="Ruben looks back" less={(part) => ({ lines: part.lines.slice(0, 3) })} /> },
  { is: 'passage', title: 'Word for word', says: 'Out of a paper. Nothing in it is changed.', what: () => <Shown slug="the-first-look" /> },
  { is: 'sheet', title: 'To take along', says: 'To print, or to fill in. It stands on the page it belongs to.', what: () => <Sheet id="first-look" does={nowhere} /> },
  { is: 'leads', title: 'What leads somewhere', says: 'A button does something, a link goes somewhere, and by pointing at it one sees what is there.', what: Leads },
  { is: 'film', title: 'A scene', says: 'The same people, in the round. A scene goes on by itself, quietly, for as long as one stays.', what: Living, wears: ['doctor', 'nurse', 'senior'] },
];

/** One of them by itself, in the look of `values`. */
export function Specimen({ is, values }) {
  const What = SPECIMENS.find((one) => one.is === is)?.what;
  return What ? <div className="trv trv-pg lk-root" style={lookOf(values)} onClickCapture={stays}><div className="trv-pg__part lk-part"><What values={values} /></div></div> : null;
}
const stays = (event) => { if (event.target.closest('a')) event.preventDefault(); }; // (a link on the sheet is there to be looked at)

/** Who has this colour: how many places in each specimen. */
function reachOf(root, it) {
  const probe = document.createElement('i');
  root.append(probe);
  const theirs = new Set([it.name, ...Object.keys(it.along ?? {})].map((name) => {
    probe.style.color = `var(--c-${name})`;
    return getComputedStyle(probe).color;
  }));
  probe.remove();
  return Object.fromEntries([...root.querySelectorAll('[data-is-one]')].map((one) => [one.dataset.isOne, [...one.querySelectorAll('.lk-what *')].filter((el) => {
    const c = getComputedStyle(el);
    if (theirs.has(c.backgroundColor)) return true;
    if (el.namespaceURI.endsWith('svg')) return !el.firstElementChild && (theirs.has(c.fill) || theirs.has(c.stroke));
    return theirs.has(c.color) && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  }).length]));
}

function Control({ it, value, onSet, onOver }) {
  const changed = value != null && value !== it.value;
  const now = value ?? it.value;
  return (
    <div className={`lk-control ${it.type}${changed ? ' changed' : ''}`} onPointerEnter={() => onOver(it)} onPointerLeave={() => onOver(null)} onFocus={() => onOver(it)} onBlur={() => onOver(null)}>
      <label>
        {it.type === 'color' ? <input type="color" value={now} onChange={(event) => onSet(it.name, event.target.value)} /> : null}
        <b>{it.title}</b>
        {it.type === 'number' ? <><input type="range" min={it.min} max={it.max} step={it.step} value={now} onChange={(event) => onSet(it.name, Number(event.target.value))} /><i>{now}{it.unit ? ` ${it.unit}` : '×'}</i></> : null}
        {it.type === 'enum' ? <select value={now} onChange={(event) => onSet(it.name, event.target.value)}>{Object.entries(it.options).map(([title, is]) => <option key={title} value={is}>{title}</option>)}</select> : null}
        <small>{it.says}</small>
      </label>
      {changed ? <button type="button" onClick={() => onSet(it.name, null)} aria-label={`${it.title}: as it was`}>As it was</button> : null}
    </div>
  );
}

export default function Board({ onShut }) {
  const [values, setValues] = useState({});
  const [over, setOver] = useState(null);
  const [reach, setReach] = useState(null);
  const sheet = useRef(null);
  const style = useMemo(() => lookOf(values), [values]);
  const onSet = (name, value) => setValues(({ [name]: was, ...rest }) => (value == null ? rest : { ...rest, [name]: value }));
  useEffect(() => setReach(over?.type === 'color' ? reachOf(sheet.current, over) : null), [over, values]);
  useEffect(() => forward(sheet.current), []);
  const many = Object.keys(style).length ? Object.keys(values).length : 0;
  return (
    <div className="lk">
      <aside className="lk-board trv-look" aria-label="What one can choose">
        <header>
          <h1>What it is made of</h1>
          <p>{LOOK.length} things to choose, and {Object.keys(colours()).length} colours that follow.</p>
          <div>
            {onShut ? <button type="button" onClick={onShut}>Back to the site</button> : null}
            <button type="button" disabled={!many} onClick={() => setValues({})}>All as it was</button>
          </div>
        </header>
        {Object.entries(GROUPS).map(([group, says]) => (
          <section key={group}>
            <h2>{group}</h2>
            <p>{says}</p>
            {LOOK.filter((it) => it.group === group).map((it) => <Control key={it.name} it={it} value={values[it.name]} onSet={onSet} onOver={setOver} />)}
          </section>
        ))}
      </aside>
      <main ref={sheet} className={`trv trv-pg lk-root lk-sheet${reach ? ' asks' : ''}`} style={style} onClickCapture={stays}>
        {SPECIMENS.map(({ is, title, says, what: What, wears }) => (
          <section key={is} data-is-one={is} className={reach && !reach[is] && !wears?.includes(over?.name) ? 'not' : undefined}>
            <header><h2>{title}</h2><p>{says}</p>{reach?.[is] ? <em>{over.title}: {reach[is] === 1 ? 'in one place' : `in ${reach[is]} places`}</em> : null}</header>
            <div className="lk-what trv-pg__part"><What values={values} /></div>
          </section>
        ))}
      </main>
    </div>
  );
}
