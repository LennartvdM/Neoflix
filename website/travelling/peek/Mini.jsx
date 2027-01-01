/**
 * Mini.jsx — a thing on this site, small: what is its own when it is no larger than a stamp. Drawn from the thing itself (its data, or its own drawing), so it can't get out of date and nobody has to make one.
 *
 * All are 248 wide and as high as what holds them; a stamp is the same one, shrunk, with its words as bars (`stamp`, peek.css).
 */
import React, { useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import { bare, paragraphs } from '../../wider/content/places.js';
import { SHEETS } from '../../wider/content/sheets.js';
import { figureAt } from '../../wider/figures/where.js';
import { Begins } from '../../wider/figures/where-it-begins.js';
import { assetUrl as media } from '../../lib/utils/assetUrl';
import { UNITS, answerOf } from '../places.js';
import { looksLike } from './levels.js';

const plain = (text) => bare(text || '').replace(/\{[\w-]+: ([^}]+)\}/g, '$1');
const file = (path) => { try { return media(path); } catch { return null; } }; // (the preview doesn't carry them all)

let drawn = null;
let coming = null;
/** The figures are in a chunk of their own, that the pages ask for as well (wider/figures/Figure.jsx). */
function useDrawn() {
  const [, again] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    if (drawn) return undefined;
    let there = true;
    coming ??= import('../../wider/figures/all.jsx').then((all) => { drawn = all.default; });
    coming.then(() => there && again(), () => {});
    return () => { there = false; };
  }, []);
  return drawn;
}

const HIGH = 138; // px: a drawing is shrunk until it is no higher than this
/** The drawing itself: as it stands on its page, shrunk. A scrollytell is its picture, at the stop that says most (`shows` in where.js) or else halfway: at its first there is little to see yet. What is more than a drawing (a table of them, a strip of scenes) is laid out as wide as on a page and shrunk whole. */
function Drawing({ page, part, wide, otherwise }) {
  const { figure, shows } = figureAt(page, part);
  const all = useDrawn();
  const It = all?.[figure];
  const ref = useRef(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!It || !box) return;
    box.classList.toggle('wide', wide || (!!part.tells && !box.querySelector('.nfg-walk')));
    const own = box.firstElementChild;
    own.style.removeProperty('scale');
    if (!box.classList.contains('wide') && own.offsetHeight > HIGH) own.style.scale = `${HIGH / own.offsetHeight}`;
  }, [It, figure, part]);
  if (all && !It) return otherwise; // (named, but not drawn yet: then as if it had none)
  return <div ref={ref} className="pk-drawing">{It ? <div className={`nfg nfg-${figure} in`}><Begins.Provider value={part.tells ? shows ?? Math.floor(part.tells.length / 2) : 0}><It part={part} line={plain} /></Begins.Provider></div> : null}</div>;
}

const Table = ({ part }) => {
  const heads = part.heads.slice(0, 4);
  const rows = part.rows.slice(0, 5);
  return (
    <div className="pk-table" style={{ '--n': heads.length - 1 }}>
      <p>{heads.map((h, n) => <b key={n}>{h}</b>)}</p>
      {rows.map((row) => <p key={row[0]}><b>{plain(row[0])}</b>{row.slice(1, 4).map((cell, n) => <i key={n} style={{ '--long': Math.min(1, 0.25 + plain(cell).length / 90) }} />)}</p>)}
    </div>
  );
};
const Lines = ({ lines, numbered }) => <ol className={`pk-lines${numbered ? ' numbered' : ''}`}>{lines.slice(0, 5).map((l, n) => <li key={n}><i>{numbered ? n + 1 : null}</i><span>{l}</span></li>)}</ol>;
const Words = ({ children, quote, who }) => <div className={`pk-words${quote ? ' quote' : ''}`}><p>{children}{quote ? '”' : null}</p>{who ? <b>{who}</b> : null}</div>;

function Section({ page, part }) {
  const look = looksLike(page, part);
  if (look === 'drawing' || look === 'figure') return <Drawing page={page} part={part} wide={look === 'figure'} otherwise={<Plain part={part} />} />;
  if (look === 'act') { const src = file(`/wider/${part.draw || part.steps.find((step) => step.draw).draw}.webp`); if (src) return <img className="pk-picture" src={src} alt="" />; }
  if (look === 'clip') { const srcs = (part.clips || [part]).slice(0, 2).map((clip) => file(`travelling/clips/${clip.src.split('/').pop().replace(/\.\w+$/, '')}.webp`)).filter(Boolean); return <div className="pk-clips">{srcs.map((src) => <img key={src} src={src} alt="" />)}</div>; }
  return <Plain part={part} />;
}
/** By its kind, from its data. */
function Plain({ part }) {
  if (part.kind === 'table') return <Table part={part} />;
  if (part.kind === 'steps') return <Lines numbered lines={part.steps.map((step) => step.title)} />;
  if (part.kind === 'list') return <Lines lines={part.lines.map(plain)} />;
  if (part.kind === 'number') return <div className="pk-number"><b>{part.figure}</b><p>{plain(part.what)}</p></div>;
  if (part.kind === 'passage') return <Words quote who={part.who}>{plain(part.text)}</Words>;
  if (part.kind === 'dialogue') return <div className="pk-talk">{part.lines.slice(0, 3).map((l, n) => <p key={n}><b>{l.who}</b>“{l.text}”</p>)}</div>;
  // (Whatever else there will be: its first words.)
  return <Words>{plain(paragraphs(part.text || part.what || part.lines?.[0]?.text || part.lines?.[0] || part.name || '')[0])}</Words>;
}

/** A sheet to print: the paper itself, with what its parts are called. */
function Sheet({ id }) {
  const { title, parts, ticks } = SHEETS[id];
  return (
    <div className="pk-sheet"><div>
      <h6>{title}</h6>
      <div>{parts.slice(0, 6).map((part) => <section key={part.name}><b>{part.name}</b>{(part.lines || part.fill.map((f) => f.join(' '))).slice(0, 3).map((l, n) => <i key={n} className={ticks ? 'tick' : undefined} style={{ '--long': Math.min(1, 0.35 + l.length / 160) }} />)}</section>)}</div>
    </div></div>
  );
}

const Units = ({ q }) => <div className="pk-units">{UNITS.map((unit, u) => <p key={unit.slug}><b>{unit.name}</b>{answerOf(q, u).h}</p>)}</div>;

export default function Mini({ target, stamp }) {
  const { is } = target;
  return (
    <div className={`pk-mini${stamp ? ' stamp' : ''}`}><div>
      {is === 'section' ? <Section {...target} /> : is === 'sheet' ? <Sheet id={target.id} /> : is === 'units' ? <Units q={target.q} /> : is === 'source' ? <div className="pk-paper"><i /><i /><i /><i /><i /><i /></div> : null}
    </div></div>
  );
}
