/**
 * Page.jsx — the page under a place of the story (ONE-SITE.md).
 *
 * The owner, 2026-12-27: "I want the entire site to seamlessly flow out of this story, not as this journey. That's not
 * functional, but the same story". So the film stays where it is, small, above; this comes up under it and is an ordinary
 * page: real letters, it scrolls, it prints.
 *
 * The film never leaves the window (the owner, the same day: the text "needs its own internal scroll (with that gradient fade to imply where
 * text is left. That way the story remains active"). Over the film the wheel walks on in the story, and the text goes along at once,
 * with a swipe to the side (`onWalk`): it is there before the scene is, and says what one is going to see. Over the text it scrolls the text.
 *
 * What it says is wider/content/places.js; where it belongs in the story is site.js. One page is built from parts, always in
 * this order: the answer; the four units side by side (for the eight questions); moments of the real session; what the place
 * has more (wider/content/more.js: a table, steps, a list, a number, a passage, what was said, a small history); what to take along, in full, not behind a
 * click; what nobody knows; where it is from; and on to the next, as the story goes.
 */
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { WORD } from '../wider/content/own-sheets.js'; // (which sheets are there to write in)
import { PAPER } from './paper.js'; // (how large a sheet is printed by itself)
import { Link } from 'react-router-dom';
import { assetUrl as media } from '../lib/utils/assetUrl';
import { SHORT, STEPS, groupOf } from '../wider/content/in-short.js';
import { isSource, journalOf, publishedIn } from '../wider/content/sources.js';
import Act, { Acts } from '../wider/Act';
import { FAQ } from '../wider/content/faq.js';
import { MORE } from '../wider/content/more.js';
import { DRAWN } from '../wider/content/what-changed';
import { DRAWN as COMIC } from '../wider/content/comic';
import { LINKS, NAMES, PHASES, PLACES, WELCOME, bare, cut, paragraphs } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';
import { TOOLS } from '../wider/content/tools.js';
import { find, inFilm } from '../wider/find.js';
import Figure, { GLANCE, MOMENT, ROUND, SHORTLY, figureAt, sheetMark } from '../wider/figures/Figure';
import { QUESTIONS, SOURCES, STORY, UNITS, answerOf, aloneOf } from './places.js';
import { SITE_URL, resolveRouteMeta } from '../shared/routeMeta.js';
import { ASK, BOARD, CONTENTS, CONTENTS_PAGE, MARKS, ORDER, RESTS_ON, atPart, homeOf, linkTo, pageAddress, pageUnder, partAddress, sameAddress, sheetAddress } from './site.js';
import { paced } from './phone.js';
import { asPhone } from './phone-pages.js';
import { STAGE } from './world.js';
import Column from './Column.jsx';
import './column.css';
import { Crosses, Stop, Strand, Threads } from './Thread.jsx';
import { ABOUT, silentBy, threadOf, through } from './threads.js';
import { WHEEL, gait, stepper } from './gesture.js';
import './layout.css';
import { assembles, clears, lifted, topOf } from './into.js';
import Logo from './Logo.jsx';
import Picture from './Picture.jsx';
import { forward } from './forward.js';
import { tells } from './tells/tells.js';
import './tells/tells.css';
import { dawns, sections } from './sections.js';
import Peeks from './peek/door.jsx';
import { FilmAt, Reel, Said, Seen as FilmSeen, endOf } from './reel/Reel.jsx';
import { SCRIPT, clock, stretchAt } from './reel/moments.js';
import { FILE, useReel } from './reel/reel.js';

const SWIPE = 36; // px: a finger on the film has gone somewhere (as in the story itself)
const TURNS = 1020; // ms: the text that goes is out of the window, and the one that comes has settled (page.css, trv-pg-goes)
/** px between the top of the text and a part that has come to its place: at least as much as fades there (page.css, .trv-pg__leaf::before). */
const airIn = (all) => Math.max(34, Math.min(84, 0.1 * all.clientHeight));
/** Brings `el` to the top of the text it is in; with the drawing that belongs to it, which on a phone stands above its name. */
const bring = (el, behavior = 'auto') => {
  const all = el.closest('.trv-pg__scroll');
  const top = el.closest('.nfg-beside') || el;
  el.dispatchEvent(new Event('brought')); // (a sheet opens for who comes for it)
  all.scrollTo({ top: all.scrollTop + top.getBoundingClientRect().top - lifted(top) - all.getBoundingClientRect().top - airIn(all), behavior });
};
const pageWith = (sheet) => ORDER.find((slug) => PLACES[slug].sheets?.includes(sheet));
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const leads = (text) => bare(paragraphs(text)[0] || '').split(/(?<=[.?!])\s/)[0];

/**
 * Somewhere to go: another page (it comes up in this one's place), a sheet (it stands on its page), the rest of this site (the
 * story's card comes along and leads back), or away.
 */
const fileAt = (file) => { try { return media(file); } catch { return journalOf(file); } };
function Go({ to, does, children, ...rest }) {
  if (to === LINKS.film) return <FilmAt at={0} {...rest}>{children}</FilmAt>;
  const [, kind, name, part] = to.match(/^\/(questions|sheets)\/([\w-]+)(?:#(.+))?$/) || []; // (`#` a section of that page, by its name)
  const slug = kind === 'sheets' ? pageWith(name) : name;
  if (kind && PLACES[slug]) {
    const onClick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      does.onRead(slug, kind === 'sheets' ? `sheet-${name}` : part ? { part } : null);
    };
    return <a href={kind === 'sheets' ? sheetAddress(slug, name) : partAddress(slug, part)} data-peek={to} onClick={onClick} {...rest}>{children}</a>;
  }
  if (to.startsWith('/papers/')) return <a href={fileAt(to)} data-peek={to} target="_blank" rel="noopener" {...rest}>{children}</a>;
  if (to.startsWith('/')) return <Link to={to} data-peek={to} onClick={does.onLeave} {...rest}>{children}</Link>;
  return <a href={to} data-peek={to} target="_blank" rel="noopener" {...rest}>{children}</a>;
}
/** Plain words, with the mail addresses in them to write to. */
const Mailed = ({ text }) => text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).map((bit, n) => (n % 2 ? <a key={bit} href={`mailto:${bit}`}>{bit}</a> : bit));
const Line = ({ text, does }) => cut(text).map((bit) => (bit.to ? <Go key={bit.to + bit.words} to={bit.to} does={does}>{bit.words}</Go> : bit));
/** (On a phone a thought or two at a time, phone.js.) */
// (`pauses`: the words have their own, phone-pages.js: a new line is a short one.)
const Prose = ({ text, does }) => {
  const pauses = STAGE.phone && /\S\n\S/.test(text);
  const all = paragraphs(text).flatMap((p) => (pauses ? p.split('\n').map((bit, n) => ({ bit, goes: n > 0 })) : (STAGE.phone ? paced(p) : [p]).map((bit) => ({ bit }))));
  return all.map(({ bit, goes }) => <p key={bit} className={pauses ? (goes ? 'goes-on' : 'begins') : undefined}><Line text={bit} does={does} /></p>);
};

/**
 * On the page of one of the eight a unit's name brings that unit on in the film, above or beside the text, and one reads on where one was. (It
 * used to shut the page.) The one that is on says so, and leads into the film itself. `Playing`: { q, u: the one that is on, has: a film in the window }.
 */
const Playing = createContext({});
function UnitName({ u, does, children = UNITS[u].name }) {
  const { q, u: on, has } = useContext(Playing);
  const plays = has && on === u;
  return (
    <button type="button" className="trv-pg__unit" aria-pressed={has ? plays : undefined} onClick={() => (has && !plays ? does.onUnit({ q, u }) : does.onShut({ q, u }))} title={has && !plays ? `Show ${UNITS[u].name} in the film` : `To ${UNITS[u].name}’s room in the film`}>
      {children}
    </button>
  );
}
/** Which unit a row of a table is about, if it is one. */
const unitOf = (cell) => UNITS.findIndex(({ name }) => cell === name || cell === `${name}, University hospital`);

/** The four units' short answers to one of the eight: what the story says in their rooms, side by side. */
function Units({ q, does }) {
  return (
    <section className="trv-pg__units" aria-label="The four units, in short">
      <h2 id="the-four-units">The four units, in short</h2>
      <div>
        {UNITS.map((unit, u) => {
          const { h, b, open } = answerOf(q, u);
          return (
            <article key={unit.slug} className={open ? 'open' : undefined}>
              <UnitName u={u} does={does} />
              {/* The film's caption opens the answer here as its first sentence, not as a headline over it: on a page, beside plain text, a row of
                  headlines read as a slicker author than the rest (two readers of the wider site's session, 2026-12-27). */}
              <p><b>{h}</b> {b}</p>
              <Figure {...GLANCE} part={{ slug: QUESTIONS[q].slug, u }} />
            </article>
          );
        })}
      </div>
      <p className="trv-pg__small">In each unit’s own voice, but paraphrased by us from its page and the papers.{UNITS.map(({ name }, u) => (answerOf(q, u).open ? ` The words for ${name} are ours.` : ''))}</p>
    </section>
  );
}

/** Moments of the real session: when, and what one sees. With a film of our own (reel/) they stand beside it, and it goes there; without one each has its picture. */
function Moments({ moments, does }) {
  const at = useReel((s) => (s.on ? moments.findLastIndex((m) => m.at <= s.t + 0.4) : -1));
  const list = (
    <ol className={FILE ? undefined : 'trv-pg__moments'}>
      {moments.map((m, n) => (
        <li key={m.at}>
          <FilmAt at={m.at} host="text" className={n === at ? 'now' : undefined}>
            {FILE ? <><b>{clock(m.at)}</b><span>{m.text}</span></> : <><img src={media(`videos/session/${m.still}.webp`)} alt="" loading="lazy" /><span><b>{clock(m.at)}</b>{m.text}</span></>}
          </FilmAt>
        </li>
      ))}
    </ol>
  );
  return FILE ? <div className="trv-pg__session"><div><FilmSeen says="The film from Leiden, seven minutes, with sound" onRead={({ page, part, sheet }) => does.onRead(page, sheet ? `sheet-${sheet}` : { part })} />{list}</div><Script /></div> : <>{list}<Script /></>;
}
/** All that is said in the film, to read, and to go to. */
function Script() {
  const now = useReel((s) => (s.on ? SCRIPT.findLastIndex((x) => x.t <= s.t + 0.2 && s.t < x.end + 0.2) : -1));
  return (
    <details className="trv-pg__script">
      <summary>Everything that’s said in it</summary>
      <ol>{SCRIPT.map(({ t, who, text }, n) => <li key={t}><FilmAt at={Math.max(0, t - 0.3)} className={[n === now && 'now', who === 'Voice-over' && 'aside'].filter(Boolean).join(' ') || undefined}><b>{clock(t)}</b><span>{who ? <i>{who}</i> : null}{text}</span></FilmAt></li>)}</ol>
    </details>
  );
}

const sourceOf = (name) => ({ to: LINKS[name] || SOURCES[name]?.to, title: NAMES[name] || `${name}: ${SOURCES[name]?.title || 'the page'}`.replace(': the page', '') });
const From = ({ name, does }) => {
  const { to, title } = sourceOf(name);
  return to ? <Go to={to} does={does}>{title}</Go> : title;
};
/** Where one part is from: a name or a few. */
const Froms = ({ names, does }) => [].concat(names || []).map((name, n) => <React.Fragment key={name}>{n ? '; ' : ''}<From name={name} does={does} /></React.Fragment>);

/** Steps that go on from the list before (`continues`) count on from it: the fourteen steps in four parts. */
const countBefore = (more, n) => (more[n].kind === 'steps' && more[n].continues && n > 0 && more[n - 1].kind === 'steps' ? countBefore(more, n - 1) + more[n - 1].steps.length : 0);

/**
 * The wider site's small living drawings (wider/Act.jsx, wider/film/): the story's people, in a small act beside what it tells.
 * A part of a page, or one step, names its own: `draw: 'changed/gloves1'` (the folder of its pictures in public/wider/, and the act).
 * On a phone it is the picture of its best moment: the film above is one moving picture already, and a second is much for it.
 */
const DRAWINGS = {
  changed: { load: () => Promise.all([import('../wider/film/small.js'), import('../wider/film/changed.js')]).then(([{ small }, acts]) => ({ small, acts })), alts: Object.fromEntries(DRAWN.map((x) => [x.id, x.alt])) },
  comic: { load: () => Promise.all([import('../wider/film/small.js'), import('../wider/film/comic.js')]).then(([{ small }, acts]) => ({ small, acts })), alts: Object.fromEntries(COMIC.map((x) => [x.id, x.alt])) },
};
const drawsOf = (more) => (more || []).flatMap((part) => [part.draw, ...(part.steps || []).map((step) => step.draw)]).filter(Boolean);
const Lives = React.createContext(false);
function Drawing({ draw }) {
  const lives = React.useContext(Lives);
  const [from, name] = draw.split('/');
  const alt = DRAWINGS[from]?.alts[name] || '';
  return (
    <div className="trv-pg__draw">
      {lives ? <Act name={name} alt={alt} /> : <img src={media(`/wider/${from}/${name}.webp`)} alt={alt} loading="lazy" width="1100" height="700" />}
    </div>
  );
}
/**
 * One clip: its picture (public/travelling/clips/<name>.webp) with a button on it. It plays once, without sound, and its picture comes back; a press holds it, another goes on.
 * (Not the browser's own bar: that lies over the lower half of it, in black.) A tall one stands on the plain ground.
 * Where the clip itself is not there (the preview leaves out the heavy ones), the picture says so.
 */
function Clip({ clip, does }) {
  const name = clip.src.split('/').pop().replace(/\.\w+$/, '');
  const src = useMemo(() => { try { return media(clip.src); } catch { return null; } }, [clip.src]);
  const poster = media(`travelling/clips/${name}.webp`);
  const ref = useRef(null);
  const [is, setIs] = useState('still'); // still, plays, held
  const plays = () => { const el = ref.current; if (el.paused) el.play().catch(() => setIs('still')); else el.pause(); };
  const passes = ({ currentTarget: el }) => el.parentNode.style.setProperty('--at', el.duration ? el.currentTime / el.duration : 0);
  const ends = ({ currentTarget: el }) => { if (document.fullscreenElement === el.parentNode) document.exitFullscreen(); setIs('still'); el.load(); el.parentNode.style.setProperty('--at', 0); };
  return (
    <figure>
      <div className={`trv-pg__clip ${is}`}>
        {src ? (
          <>
            <video ref={ref} src={src} poster={poster} muted playsInline preload="none" aria-label={clip.alt} onPlay={() => setIs('plays')} onPause={(event) => !event.currentTarget.ended && setIs('held')} onTimeUpdate={passes} onEnded={ends} />
            <button type="button" onClick={plays} aria-label={`${is === 'plays' ? 'Hold' : 'Play'}: ${clip.what}`}><i /></button>
            {is !== 'still' && document.fullscreenEnabled ? <button type="button" className="large" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : ref.current.parentNode.requestFullscreen())} aria-label="On the whole screen, or back" /> : null}
          </>
        ) : <img src={poster} alt={clip.alt} loading="lazy" />}
      </div>
      <figcaption><Line text={clip.what} does={does} />{src ? null : <small>The clip itself plays on the site.</small>}</figcaption>
    </figure>
  );
}
/** Around a page that has drawings: they play where there is room for it. */
function Drawings({ more, children }) {
  const from = drawsOf(more)[0]?.split('/')[0];
  const lives = useMemo(() => !!DRAWINGS[from] && !window.matchMedia('(max-width: 560px)').matches, [from]);
  if (!lives) return children;
  return <Lives.Provider value><Acts from={from} load={DRAWINGS[from].load}>{children}</Acts></Lives.Provider>;
}

const BESIDE = ['history', 'text', 'passage', 'dialogue'];
/**
 * On which side of the text a picture stands: about half of them left, half right (the owner, 2026-12-28: "vary where the image sits per section … it offers more grounding if about half
 * of them are to the left"). The large ones that are read along with (Walk.jsx) take turns all through the site, so one page has it left and the next one right; a small one beside a
 * few lines stands across from the picture before it. `right` in where.js: that one is drawn for its side (rings that go on under the text), and stays.
 */
const LEFT = new Set();
{
  let [walk, last] = ['left', 'left'];
  ORDER.forEach((slug) => (MORE[slug] || []).forEach((part) => {
    const figure = figureAt(slug, part);
    const large = figure?.how === 'instead' && !!part.tells;
    if (!large && figure?.how !== 'beside' && !(part.draw && !figure && BESIDE.includes(part.kind))) return;
    last = figure?.right ? 'right' : (large ? walk : last) === 'left' ? 'right' : 'left';
    if (large) walk = last;
    if (last === 'left') LEFT.add(part);
  }));
}
const side = (name, part) => `${name}${LEFT.has(part) ? ' left' : ''}`;

/** What a place has more than its answer. Every kind is material, not more prose: something to compare, to do, to check. */
export function More({ part, id, does, slug, count = 0 }) {
  // A figure of the illustration session's (wider/figures/where.js): before, after or beside the part, or in its place, with the part's own words folded under it.
  const figure = figureAt(slug, part);
  if (figure?.how === 'instead') {
    const { name, note, from, gist, ...rest } = part;
    return (
      <section className={side('nfg-part', part)}>
        {name ? <h2 id={id}>{name}</h2> : null}
        <Gist part={part} does={does} />
        <Figure {...figure} part={part} line={(text) => <Line text={text} does={does} />} />
        {figure.whole ? null : <details className="nfg-words"><summary>{figure.words}</summary><Part part={{ ...rest, label: name, draw: null }} does={does} count={count} /></details>}
        {figure.foot === false ? null : <Foot note={note} from={from} does={does} />}
      </section>
    );
  }
  if (figure?.how === 'beside') return <div className={side('nfg-beside', part)}><Told part={part} id={id} does={does} count={count} /><Figure {...figure} part={part} /></div>;
  if (figure) return <>{figure.how === 'before' ? <Figure {...figure} part={part} /> : null}<Told part={part} id={id} does={does} count={count} />{figure.how === 'after' ? <Figure {...figure} part={part} /> : null}</>;
  return <Told part={part} id={id} does={does} count={count} />;
}
function Told({ part, id, does, count }) {
  // (A drawing stands beside a few lines, and between the name and the body of a table or a list.)
  if (!part.draw || !BESIDE.includes(part.kind)) return <Part part={part} id={id} does={does} count={count} />;
  return <div className={side(`trv-pg__drawn ${part.kind}`, part)}><Part part={{ ...part, draw: null }} id={id} does={does} count={count} /><Drawing draw={part.draw} /></div>;
}
/**
 * What one is about to see and what to take from it, said before the picture or the table does (`gist` in more.js). The owner, 2027-01-02: "a lot of it visualised the papers like
 * infographics but might miss grounded guidance as to what's going on".
 */
function Gist({ part, does }) {
  return part.gist ? <p className="trv-pg__gist"><Line text={part.gist} does={does} /></p> : null;
}
/** Under a part: what to bear in mind, and where it is from. */
function Foot({ note, from, does }) {
  return note || from ? <p className="trv-pg__small">{note ? <><Line text={note} does={does} />{' '}</> : null}{from ? <span className="trv-pg__from">From: <Froms names={from} does={does} />.</span> : null}</p> : null;
}
function Part({ part, id, does, count }) {
  const asks = useContext(Playing).q != null;
  const { kind, name, note } = part;
  const head = <>{name ? <h2 id={id}>{name}</h2> : null}<Gist part={part} does={does} />{part.draw ? <Drawing draw={part.draw} /> : null}</>;
  const foot = <Foot note={note} from={part.from} does={does} />;
  if (kind === 'table') {
    return (
      <section className="trv-pg__table">
        {head}
        <div role="region" aria-label={name || part.label} tabIndex={0}>
          <table style={{ '--longest': Math.max(...part.rows.map((row) => row[0].length)) }}>
            <thead><tr>{part.heads.map((h, n) => <th key={h || n} scope="col">{h || <span className="nfg-hear">What</span>}</th>)}</tr></thead>
            <tbody>{part.rows.map((row) => <tr key={row[0]}>{row.map((cell, n) => (n ? <td key={part.heads[n]} data-head={part.heads[n]}><Line text={cell} does={does} /></td> : <th key="0" scope="row">{asks && unitOf(cell) >= 0 ? <UnitName u={unitOf(cell)} does={does}>{cell}</UnitName> : cell}</th>))}</tr>)}</tbody>
          </table>
        </div>
        {foot}
      </section>
    );
  }
  if (kind === 'steps') {
    return (
      <section className={`trv-pg__steps${part.steps.every((step) => step.draw) ? ' panels' : ''}`}>
        {head}
        <ol start={count + 1}>{part.steps.map((step, n) => <li key={step.title}>{step.draw ? <Drawing draw={step.draw} /> : null}<i aria-hidden="true">{count + n + 1}</i><b>{step.title}</b>{step.text ? <span>{STAGE.phone ? paragraphs(step.text).flatMap((p) => paced(p)).map((p) => <span key={p}><Line text={p} does={does} /></span>) : <Line text={step.text} does={does} />}</span> : null}</li>)}</ol>
        {foot}
      </section>
    );
  }
  if (part.short) {
    // Neoflix in short: each page a scene, its name and a sentence. (Who points at the scene gets there too; the name is the link for everybody else.)
    return (
      <section className="trv-pg__list trv-pg__brieflies">
        {head}
        <ul>{part.lines.map((l) => {
          const slug = cut(l)[0].to.split('/').pop();
          return <li key={slug} className={kept.came === slug ? 'was' : undefined}><div className="scene" onClick={() => does.onRead(slug, null)}><Figure {...SHORTLY} part={{ name: slug }} /></div><p><Line text={l} does={does} /></p></li>;
        })}</ul>
      </section>
    );
  }
  if (kind === 'list') return <section className="trv-pg__list">{head}<ul>{part.lines.map((l) => <li key={l}><Line text={l} does={does} /></li>)}</ul>{foot}</section>;
  if (kind === 'number') {
    return (
      <figure className="trv-pg__number">
        <b>{part.figure}</b>
        <figcaption><Line text={part.what} does={does} />{part.from ? <small><Froms names={part.from} does={does} /></small> : null}</figcaption>
      </figure>
    );
  }
  if (kind === 'passage') {
    const [who] = /^[^,(]*[^,( ]/.exec(part.who || '') || ['']; // (the name; what it says after that is about the name)
    return (
      <figure className="trv-pg__passage">
        <blockquote>{paragraphs(part.text).map((p, n, all) => <p key={p}>“{p}{n === all.length - 1 ? '”' : ''}</p>)}</blockquote>
        <figcaption>{part.who ? <><b>{who}</b>{part.who.slice(who.length)}</> : <Froms names={part.from} does={does} />}<small>Word for word.{part.who && part.from ? <> From: <Froms names={part.from} does={does} />.</> : null}</small></figcaption>
      </figure>
    );
  }
  if (kind === 'clip') {
    // Real clips out of the toolbox: people at work, as it is. Nothing of them is fetched before somebody presses play.
    const clips = part.clips || [part];
    return (
      <section className="trv-pg__clips">
        {head}
        <div>{clips.map((clip) => <Clip key={clip.src} clip={clip} does={does} />)}</div>
        {foot}
      </section>
    );
  }
  if (kind === 'dialogue') {
    return (
      <section className="trv-pg__said-there">
        {head}
        <dl>{part.lines.map((l, n) => <div key={n}><dt>{l.who}</dt><dd><Said text={l.text} to={endOf(part.lines)} /></dd></div>)}</dl>
        <p className="trv-pg__small">{FILE ? 'Press a line to hear it. ' : ''}Word for word, from the film’s subtitles{part.at != null ? <>, <FilmAt at={part.at}>from {clock(part.at)}</FilmAt></> : null}. {note ? <Line text={note} does={does} /> : null}</p>
      </section>
    );
  }
  return <section className={kind === 'history' ? 'trv-pg__history' : 'trv-pg__text'}>{head}<Prose text={part.text} does={does} />{foot}</section>;
}

/** Print one thing of a page, and nothing round it (page.css, `prints`). */
function printOnly(el) {
  const page = el.closest('.trv-pg');
  el.classList.add('prints');
  page.dataset.prints = '';
  const done = () => {
    el.classList.remove('prints');
    delete page.dataset.prints;
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}

const LITTLE = 330; // px: with less than this in it a sheet is not closed at all (closed one sees 200 of it: page.css)
/** What somebody takes along, on the page it belongs to, and printed by itself. One sees its beginning; all of it for who asks, for who comes for it (`brought`), and on paper. */
export function Sheet({ id, does }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const opens = () => setOpen(true);
    if (el.querySelector(':scope > div').scrollHeight < LITTLE) opens();
    el.addEventListener('brought', opens);
    return () => el.removeEventListener('brought', opens);
  }, []);
  const { title, use, parts, note, ticks } = SHEETS[id];
  const file = useMemo(() => { try { return WORD.includes(id) ? media(`/sheets/${id}.docx`) : null; } catch { return null; } }, [id]); // (to write in; the preview doesn't carry it)
  return (
    <section ref={ref} className={`trv-pg__sheet${open ? '' : ' closed'}`} id={`sheet-${id}`} style={{ '--alone': `${PAPER[id] ?? 13}pt` }}>
      <header>
        <span>To take along</span>
        <h2>{title}</h2>
        <p>{use}</p>
        <div className="trv-pg__takes">
          <button type="button" onClick={(event) => printOnly(event.currentTarget.closest('.trv-pg__sheet'))}>Print this</button>
          {file ? <a href={file} download aria-label={`${title}, as a Word file`}>As a Word file</a> : null}
        </div>
      </header>
      <div>
        {parts.map((part, n) => (
          <div key={part.name}>
            <Figure {...sheetMark(id, n)} part={{ sheet: id, n }} />
            <h3>{part.name}</h3>
            {part.lines ? <ul className={ticks ? 'ticks' : undefined}>{part.lines.map((l) => <li key={l}><Mailed text={l} /></li>)}</ul> : <dl>{part.fill.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
          </div>
        ))}
      </div>
      {note ? <p className="trv-pg__small">{note}</p> : null}
      {open ? null : <button type="button" className="trv-pg__all" onClick={() => setOpen(true)}>Read all of it</button>}
    </section>
  );
}

/**
 * What is on a page, by name, right under its answer: a long page (the equipment has eleven things on it) is one one can find one's way on.
 * Only what has a name of its own; a short page doesn't get one.
 */
const partId = (n) => `part-${n}`;
function outlineOf({ home, more, sheets }, least = 4) {
  const all = [
    ...(home.q != null ? [{ id: 'the-four-units', name: 'The four units, in short' }] : []),
    ...(more || []).map((part, n) => (part.name ? { id: partId(n), name: part.name } : null)).filter(Boolean),
    ...(sheets || []).map((id) => ({ id: `sheet-${id}`, name: SHEETS[id].title, sheet: true })),
  ];
  return all.length >= least ? all : null;
}
/** The text that is there (and not the one that goes). */
const textIn = (el) => el.closest('.trv-pg').querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
/** `side`: in the bar, where it says which part one is at (`now`); else a row under the answer. `onGo`: somebody went to a part. */
function Outline({ outline, side, now, onGo }) {
  const to = (event, id) => {
    event.preventDefault();
    const el = textIn(event.currentTarget).querySelector(`#${id}`);
    if (el) bring(el, calm() ? 'auto' : 'smooth');
    onGo?.();
    if (id === LOOKS_UP.id) el?.querySelector('input').focus({ preventScroll: true });
  };
  return (
    <nav className={side ? 'trv-pg__parts' : 'trv-pg__here'} aria-label="On this page">
      <h2>On this page</h2>
      <ol>{outline.map(({ id, name, sheet }) => <li key={id}><a href={`#${id}`} onClick={(event) => to(event, id)} className={sheet ? 'sheet' : undefined} aria-current={now === name ? 'true' : undefined}>{sheet ? <span>To take along</span> : null}{name}</a></li>)}</ol>
    </nav>
  );
}

/** The picture of where a page is at home: its place of the story, or its question's room in Leiden (scripts/travelling-stills.mjs). */
const pictureOf = (slug, at) => {
  const home = slug ? homeOf(slug) : at;
  const id = home.s != null ? STORY[home.s].id : QUESTIONS[home.q].slug;
  return { id, src: media(`travelling/places/${id}.webp`) };
};
const Seen = ({ slug }) => <Picture {...pictureOf(slug)} />;
/** The contents are the wall with all the little rooms: everything there is, in one picture. */
const ALL_OF_IT = { s: STORY.findIndex((one) => one.id === 'fork') };

/** Where a page is in the story: the place's name, as the route has it. */
const placeName = ({ s, q }) => (s != null ? STORY[s].tag : 'Eight questions');
/** Over a page's name. (The pages the sources lead to only borrow a picture: they are no place in the story.) */
const tagOf = (slug) => (slug === SHORT ? 'The whole site' : isSource(slug) ? 'Where it comes from' : placeName(homeOf(slug)));

/**
 * The frame of every section of a page, whatever is in it: what is inside goes by the room this frame has, never by the window (layout.css, SECTIONS.md). A new section, out of a CMS one
 * day, is laid out by being in it.
 */
const Section = ({ kind, children }) => <div className="trv-pg__part" data-kind={kind}>{children}</div>;

/** What is before and after a page: `was` and `will` the stops of the thread one follows (-1: none), `before` and `next` in the order of the site. */
function around(slug, thread) {
  const at = ORDER.indexOf(slug);
  const where = thread ? thread.stops.map((stop) => ORDER.indexOf(stop.page)) : [];
  return { was: where.findLastIndex((x) => x < at), will: where.findIndex((x) => x > at), before: ORDER[at - 1], next: ORDER[at + 1] };
}

/** Back from here, over the page's name: quiet, until one scrolls towards the top (`onward`). Pressed, it opens the page before at its beginning; scrolled to, at its end. The first page has the contents before it. */
function Before({ slug, thread, does }) {
  const { was, before } = around(slug, thread);
  const stop = was >= 0 ? thread.stops[was] : null;
  const to = thread ? stop?.page : before;
  const onClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (stop) does.onAlong(thread, was, -1);
    else does.onRead(to ?? CONTENTS_PAGE, pulled ? { end: true } : null);
  };
  return <a className="trv-pg__before" href={linkTo(to || CONTENTS_PAGE)} data-peek={to ? `/questions/${to}` : undefined} onClick={onClick}><span>Before this</span><b>{stop ? stop.says : to ? PLACES[to].title : 'Contents'}</b></a>;
}

/**
 * Over the name of a page: the way up, to its own group in Neoflix in short (in-short.js). In one of the three steps all three are there, and its own is lit; they are no three pages to go
 * to and fro between (the owner, 2027-01-02: "the page swipe is too much for flicking between record, reflect refine"), but three places on that one page.
 */
function Up({ slug, does }) {
  const group = groupOf(slug);
  if (!group) return null;
  return (
    <nav className="trv-pg__step" aria-label="Where this is in Neoflix in short">
      {(group.step ? STEPS : [group.name]).map((name) => <Go key={name} to={`/questions/${SHORT}#${name}`} does={does} aria-current={name === group.name ? 'step' : undefined} title={`${name}, in short`}>{name}</Go>)}
    </nav>
  );
}
/** And on Neoflix in short itself: back to where one was, and as far down that page as one was. */
function Down({ does }) {
  const slug = kept.came;
  if (!slug) return null;
  return <a className="trv-pg__before" href={linkTo(slug)} onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); does.onRead(slug, { back: true }); }}><span>Back to</span><b>{PLACES[slug].title}</b></a>;
}

/** On from here, at the end of a page: along the thread one follows, if there is one, and else in the order of the site. */
function On({ slug, thread, does }) {
  const { was, will, before, next } = around(slug, thread);
  const along = (n, d) => {
    const stop = thread.stops[n];
    return <Stop stop={stop} onGo={() => does.onAlong(thread, n, d)} className={d > 0 ? 'next seen' : 'seen'}><Seen slug={stop.page} /><span>{d > 0 ? 'Next' : 'Before'} · {thread.name}</span>{stop.says}</Stop>;
  };
  const contents = (says, className = '') => <a href={linkTo(CONTENTS_PAGE)} className={`${className} seen`} onClick={(event) => { event.preventDefault(); does.onRead(CONTENTS_PAGE); }}><Picture {...pictureOf(null, ALL_OF_IT)} /><span>{says}</span>Contents</a>;
  return (
    <nav className="trv-pg__on" aria-label="On from here">
      {was >= 0 ? along(was, -1) : before && !thread ? <Go to={`/questions/${before}`} does={does} className="seen"><Seen slug={before} /><span>Before this</span>{PLACES[before].title}</Go> : contents('All of it')}
      {will >= 0 ? along(will, 1) : next && !thread ? <Go to={`/questions/${next}`} does={does} className="next seen"><Seen slug={next} /><span>Next<i> · {tagOf(next)}</i></span>{PLACES[next].title}</Go> : contents(thread ? `That was the last of ${thread.name}` : 'That was the last', 'next')}
    </nav>
  );
}

/** On a phone there is one “More about this” on a page, at its end: with the last of its sections that has one. */
const last = (slug) => (MORE[slug] || []).map((part) => part.name).filter((name) => name && through(slug, name).length).pop();

function Place({ slug, does, on, along, thread, side }) {
  const { title, open, from, sheets, moments } = PLACES[slug];
  const { text, more } = useMemo(() => { const own = { text: PLACES[slug].text, more: MORE[slug] }; return STAGE.phone ? asPhone(slug, own) : own; }, [slug]);
  const home = homeOf(slug);
  // The threads through this page (threads.js), and the one that is being followed: over the section one came for, else over the first of its stops here.
  const strand = along?.n != null && !side && threadOf(along.id);
  const lies = strand ? (strand.stops[along.n].page === slug ? along.n : strand.stops.findIndex((stop) => stop.page === slug)) : -1;
  const outline = outlineOf({ home, more, sheets });
  const aside = (
    <>
      {open ? (
        <div>
          <h2>What we don’t know</h2>
          <p>{open}</p>
        </div>
      ) : null}
      <div>
        {STAGE.phone ? null : <h2>Where this is from</h2>}
        <Folds name="Where this is from" says={from.length === 1 ? 'one source' : `${from.length} sources`}>
          <ul>{from.map((name) => <li key={name}><From name={name} does={does} /></li>)}</ul>
        </Folds>
        <p className="trv-pg__small">The wording is ours, not the researchers’.</p>
      </div>
    </>
  );
  const [q, has, u] = [home.q, !!on, on?.q === home.q ? on?.u : null];
  const playing = useMemo(() => ({ q, u, has }), [q, u, has]);
  return (
    <Playing.Provider value={playing}>
      <article className={`trv-pg__read${slug === SHORT ? ' short' : ''}`}>
        {/* On paper only: where this sheet is from. */}
        <p className="trv-pg__printed">Neoflix · {SITE_URL.replace(/^https?:\/\//, '')}{pageAddress(slug)}</p>
        {slug === SHORT ? <Down does={does} /> : <Before slug={slug} thread={thread} does={does} />}
        <Up slug={slug} does={does} />
        <h1 tabIndex={-1}>{title}</h1>
        {slug === SHORT ? <div className="trv-pg__round"><Figure {...ROUND} /></div> : null}
        <div className="trv-pg__answer">
          <Prose text={text} does={does} />
        </div>
        {open || from.length ? <aside className="trv-pg__aside">{aside}</aside> : null}
        {outline ? <Outline outline={outline} /> : null}
        <div className="trv-pg__main">
          {figureAt(slug, 'top') ? <Section kind="figure"><Figure {...figureAt(slug, 'top')} line={(text_) => <Line text={text_} does={does} />} /></Section> : null}
          {home.q != null ? <Section kind="units"><Units q={home.q} does={does} /></Section> : null}
          {moments ? <Section kind="moments"><Moments moments={moments} does={does} /></Section> : null}
          <Drawings more={more}>{more?.map((part, n) => {
            const all = part.name && !side ? through(slug, part.name) : []; // (beside the film they stand in its column: `Column`)
            const here = lies >= 0 && all.find((x) => x.thread === strand && x.n === lies);
            return (
              <React.Fragment key={`${part.kind}${n}`}>
                {here ? <Strand thread={strand} n={lies} came={along.n === lies ? along.d : 0} pictureOf={pictureOf} onGo={does.onAlong} onLeave={() => does.onAlong(null)} /> : null}
                <Section kind={part.uses ? 'uses' : part.kind}><More part={part} id={partId(n)} does={does} slug={slug} count={countBefore(more, n)} /></Section>
                {all.length && !STAGE.phone ? <Crosses slug={slug} part={part.name} but={here ? strand : null} onGo={does.onAlong} /> : null}
              </React.Fragment>
            );
          })}</Drawings>
          {sheets?.map((id) => <Section key={id} kind="sheet"><Sheet id={id} does={does} /></Section>)}
        </div>
      </article>
      {STAGE.phone && !side ? <Crosses slug={slug} part={last(slug)} but={strand} onGo={does.onAlong} /> : null}
      <On slug={slug} thread={thread} does={does} />
    </Playing.Provider>
  );
}

/** Where on its page a part is: `part` is its name in more.js. (A part without a name, a quote, has no place of its own: then the page's top.) */
const anchorOf = (page, part) => {
  const named = (is) => (MORE[page] || []).findIndex((x) => x.name && is(x.name));
  const n = part ? Math.max(named((name) => name === part), named((name) => sameAddress(name, part))) : -1;
  return n >= 0 ? partId(n) : null;
};
/** A way straight to a part of a page, or to a sheet on its page. */
function To({ page, part, sheet, does, children, ...rest }) {
  const slug = sheet ? pageWith(sheet) : page;
  const anchor = sheet ? `sheet-${sheet}` : anchorOf(page, part);
  const onClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    does.onRead(slug, anchor);
  };
  return <a href={sheet ? sheetAddress(slug, sheet) : partAddress(slug, part)} data-peek={sheet ? `/sheets/${sheet}` : `/questions/${slug}${part ? `#${part}` : ''}`} onClick={onClick} {...rest}>{children}</a>;
}

/**
 * Looking something up: somebody with a question about GDPR doesn't read the story first (wider/find.js goes through all the pages and the sheets as one
 * types; nothing is fetched). What is found leads to that part of its page.
 */
const kept = { came: null, asked: '', top: 0, at: {} }; // what was asked in the contents and how far down one was: still so when one comes back from a page. And of each page, where one was on it (`at`), for the browser's Back
function Lookup({ does }) {
  const [asked, ask] = useState(kept.asked);
  const setAsked = (words) => { kept.asked = words; ask(words); };
  const words = asked.trim();
  const found = useMemo(() => (words.length >= 2 ? find(words, 8) : null), [words]);
  const said = useMemo(() => (words.length >= 2 ? inFilm(words) : []), [words]);
  return (
    <section className="trv-pg__lookup" role="search" id="look-up">
      <label htmlFor="trv-lookup">Look something up</label>
      <input id="trv-lookup" type="search" value={asked} onChange={(event) => setAsked(event.target.value)} placeholder="A word, or a whole question" autoComplete="off" spellCheck="false" enterKeyHint="search" />
      {words ? null : (
        <p className="trv-pg__ask">
          For instance
          {ASK.map(([one]) => <button key={one} type="button" onClick={() => setAsked(one)}>{one}</button>)}
        </p>
      )}
      <div aria-live="polite">
        {found && !found.length && !said.length ? <p className="trv-pg__small">Nothing on these pages about “{words}”. Everything there is stands below, in the story’s order and by the moment you need it.</p> : null}
        {found?.length ? (
          <ol className="trv-pg__found">
            {found.map((hit) => (
              <li key={`${hit.page || hit.sheet}:${hit.part || ''}`}>
                <To page={hit.page} part={hit.part} sheet={hit.sheet} does={does}>
                  <b>{hit.part || hit.title}</b>
                  {hit.sheet ? <i>To take along</i> : hit.part ? <i>{hit.title}</i> : null}
                  <span>{hit.says.map(([said, is], n) => (is ? <mark key={n}>{said}</mark> : said))}</span>
                </To>
              </li>
            ))}
          </ol>
        ) : null}
        {said.length ? (
          <>
            <h3 className="trv-pg__infilm">Said in the film of a session</h3>
            <ol className="trv-pg__found">
              {said.map((hit) => (
                <li key={hit.film}>
                  <FilmAt at={Math.max(0, hit.film - 0.3)}>
                    <b>{hit.title}</b><i>at {clock(hit.film)}</i>
                    <span>{hit.says.map(([bit, is], n) => (is ? <mark key={n}>{bit}</mark> : bit))}</span>
                  </FilmAt>
                </li>
              ))}
            </ol>
          </>
        ) : null}
      </div>
    </section>
  );
}

/** On a phone the contents open in layers: a line that says what is under it, and that opens there. In a larger window it all lies open (`head`: with this over it). */
function Folds({ name, says, head = null, open, className, children }) {
  if (!STAGE.phone) return head ? <div>{head}{children}</div> : children;
  return <details className={['trv-pg__folds', className].filter(Boolean).join(' ')} open={open || undefined}><summary><b>{name}</b><span>{says}</span></summary>{children}</details>;
}

/** What there is to use, by the moment somebody needs it (wider/content/tools.js): the toolbox, as a way into the pages. */
function Tools({ does }) {
  return (
    <section className="trv-pg__tools">
      <h2 id="to-use">What there is to use</h2>
      <p>By the moment you need it. Each leads straight to that part of its page.</p>
      <div>
        {TOOLS.map((group) => (
          <Folds key={group.name} name={group.name} says={`${group.of.length} things`} head={<><Figure {...MOMENT} part={group} /><h3>{group.name}</h3></>}>
            <ul>
              {group.of.map((tool) => (
                <li key={tool.sheet || `${tool.page}:${tool.part}`}>
                  <To {...tool} does={does} className={tool.sheet ? 'sheet' : undefined}>{tool.sheet ? SHEETS[tool.sheet].title : tool.as || tool.part}{tool.sheet ? <i>one page, to print</i> : null}</To>
                </li>
              ))}
            </ul>
          </Folds>
        ))}
      </div>
    </section>
  );
}

/** And what all of it rests on: the papers, and what the team in Leiden advises (wider/SOURCE-PAGES.md). */
function RestsOn({ does }) {
  return (
    <section className="trv-pg__tools">
      <h2 id="rests-on">Where it comes from</h2>
      <p>Under each part of a page it says what it’s from. These are the ones we’ve used most.</p>
      <div>
        {RESTS_ON.map((slug) => (
          <div key={slug}>
            <ul><li><Go to={`/questions/${slug}`} does={does}><b>{PLACES[slug].title}</b><i>{publishedIn(slug) || 'From experience'}</i></Go></li></ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** All of it: a field to look something up, the story in pictures with the pages under each place, and what there is to use by the moment. */
const LOOKS_UP = { id: 'look-up', name: 'Look something up' };
const IN_CONTENTS = [{ id: 'the-story', name: 'The story, in pictures' }, { id: 'to-use', name: 'What there is to use' }, { id: 'rests-on', name: 'Where it comes from' }];
function Contents({ does, side, thread }) {
  // With a hospital or a subject chosen: what is said about it on each page, in place of what the page is about; the rest steps back.
  const said = (slug) => (thread ? thread.stops.map((stop, n) => ({ ...stop, n })).filter((stop) => stop.page === slug) : []);
  const quiet = (...slugs) => thread && !slugs.some((slug) => said(slug).length);
  return (
    <article className="trv-pg__contents">
      <h1 tabIndex={-1}>{WELCOME.title}</h1>
      <div className="trv-pg__answer">{paragraphs(WELCOME.text).map((p) => <p key={p}>{p}</p>)}</div>
      <ol className="trv-pg__phases">
        {PHASES.map(({ name, still, text, pages }) => (
          <li key={name}>
            <Picture src={media(`travelling/places/${still}.webp`)} />
            <h2>{name}</h2>
            <p>{text}</p>
            <ul>{pages.map((slug) => <li key={slug}><Go to={`/questions/${slug}`} does={does}>{PLACES[slug].title}</Go></li>)}</ul>
          </li>
        ))}
      </ol>
      <p className="trv-pg__shortly"><Go to={`/questions/${SHORT}`} does={does}>{PLACES[SHORT].title}</Go>: every chapter in a sentence, on one page.</p>
      <Section kind="lookup"><Lookup does={does} /></Section>
      {side ? null : (
        <Folds className="trv-pg__follows" open={Boolean(thread)} name="By hospital, or by subject" says="Follow one through all the pages">
          <Threads along={thread} pictureOf={pictureOf} onFollow={does.onFollow} onGo={does.onAlong} />
        </Folds>
      )}
      <Outline outline={IN_CONTENTS} />
      <h2 id="the-story" className="trv-pg__storyhead">The story, in pictures{thread ? <button type="button" onClick={() => does.onFollow(null)} title="All pages again">{thread.name}</button> : null}</h2>
      <ol className={`trv-pg__story${thread ? ' along' : ''}`}>
        {CONTENTS.map(({ s, pages }) => (
          <li key={s} id={`place-${STORY[s].id}`} className={[pages.length > 4 && 'many', quiet(...pages) && 'quiet'].filter(Boolean).join(' ') || undefined}>
            <button type="button" className="trv-pg__beat" onClick={() => does.onShut({ s })} title="To this place in the film">
              {/* The place as the film shows it (scripts/travelling-stills.mjs): the contents is the story, in pictures. */}
              <Picture src={media(`travelling/places/${STORY[s].id}.webp`)} />
              <span>{STORY[s].tag}</span>
              <strong>{aloneOf(s)}</strong>
            </button>
            <ul>
              {pages.map((slug) => (
                <li key={slug} className={quiet(slug) ? 'quiet' : undefined}>
                  <Go to={`/questions/${slug}`} does={does}>{pages.length > 4 && !thread ? <Seen slug={slug} /> : null}<b>{PLACES[slug].title}</b>{said(slug).length ? null : <span>{leads(PLACES[slug].text)}</span>}</Go>
                  {said(slug).map((stop) => <Stop key={stop.part} className="says" stop={stop} onGo={() => does.onAlong(thread, stop.n, 1)}>{stop.says}</Stop>)}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <Section kind="tools"><Tools does={does} /></Section>
      <Section kind="tools"><RestsOn does={does} /></Section>
      <footer><p>{WELCOME.who}</p><p><Go to={`/questions/${FAQ}`} does={does}>FAQ about Neoflix</Go>: whether there’s a fee, who pays for it, what you can use.</p><p>Questions, or something to add? <a href={`mailto:${WELCOME.mail}`}>{WELCOME.mail}</a></p><p><a href={BOARD} onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); window.dispatchEvent(new Event('trv-look')); }}>What this site is made of</a>: its people, colours and letters, and a control for each.</p></footer>
      {thread ? null : <nav className="trv-pg__on" aria-label="On from here"><Go to={`/questions/${ORDER[0]}`} does={does} className="next seen"><Seen slug={ORDER[0]} /><span>From the beginning</span>{PLACES[ORDER[0]].title}</Go></nav>}
    </article>
  );
}

const SETTLES = 1500; // ms
const READS = 0.34; // of the height of the text: a section that begins above it is the one one is reading
const NAME_GOES = 40; // px under the top of the text, where it fades (page.css): there the last line of the page's name is as good as gone

const PULLS = 56; // px a finger pulls at the end of a page, or at its top, to go on or back
const READY = { on: 450, back: 600 }; // ms it has to be lit up before it goes
const PAUSE = 240; // ms the clicks of a wheel have to stop before one of them goes back: who spins to the top spins on a bit
let passed = 0; // the gesture that went to another page: when it was last heard of. (Its tail is not for the page that comes.)
let pulled = false; // while a link is pressed by the text itself: then the page before opens at its end (`Before`)
/**
 * At the end of a page (the owner, 2026-12-28): "Scrolling all the way down will first arm the 'next' pagination page and then one more tick moves the page to the next." And at its top (the same, a day later: "it flips to
 * the next chapter with no recourse … because there's no 'back' button at the top as well … scrolling towards the top arms the 'back' button"). Whoever comes to the end or the top sees the way on or back light up;
 * what is a new gesture then (gesture.js), a key pressed again, or one more pull of a finger, takes it. Back is at the end of the page before, so that it is one long text, both ways.
 * Many scroll on for a moment when they are at the top already: a turn that comes too soon there doesn't go, and the wait begins again.
 */
function onward(el) {
  const feed = stepper();
  const wheel = gait();
  let ready = { d: 0, since: 0 }; // which of the two is lit up, and since when
  let [finger, moved, last, was] = [null, false, -Infinity, el.scrollTop]; // where a finger came down at the end or the top: [y, d]; whether anybody has scrolled here; the wheel; the text
  const way = (d) => el.querySelector(d > 0 ? '.trv-pg__on a.next' : 'a.trv-pg__before');
  const isAt = (d) => (d > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop < 3 : el.scrollTop < 3);
  const arms = (d) => {
    if (d === ready.d) return;
    way(ready.d)?.classList.remove('ready');
    ready = { d, since: performance.now() };
    if (d) way(d)?.classList.add('ready');
  };
  const goes = (d, soon = false) => {
    if (ready.d !== d || !way(d)) return false;
    if (soon || performance.now() - ready.since < (d > 0 ? READY.on : READY.back)) { if (d < 0) ready.since = performance.now(); return false; }
    arms(0);
    pulled = true;
    way(d).click();
    pulled = false;
    return true;
  };
  const onScroll = () => {
    const d = Math.sign(el.scrollTop - was);
    was = el.scrollTop;
    if (moved && d) arms(isAt(d) ? d : 0);
  };
  const onWheel = (event) => {
    if (event.ctrlKey || !event.deltaY) return;
    if (event.timeStamp - passed < WHEEL.gap) { passed = event.timeStamp; event.preventDefault(); event.stopImmediatePropagation(); return; }
    moved = true;
    const by = event.deltaY * (event.deltaMode === 1 ? WHEEL.line : event.deltaMode === 2 ? el.clientHeight : 1);
    const { notch } = wheel.feed(event.timeStamp, by);
    const spins = notch && event.timeStamp - last < PAUSE;
    last = event.timeStamp;
    const due = feed(event.timeStamp, 0, by);
    if (!due || event.defaultPrevented) { if (spins && ready.d < 0) ready.since = performance.now(); return; }
    const d = Math.sign(due[1]);
    if (!isAt(d)) { if (ready.d && !isAt(ready.d)) arms(0); return; }
    if (ready.d === d) { if (goes(d, d < 0 && spins)) passed = event.timeStamp; } else arms(d); // (a page that is all in sight at once, or that one has just come to: the first says so, the second goes)
  };
  const onKey = (event) => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, button, summary, [role="button"]')) return;
    const d = event.key === ' ' ? (event.shiftKey ? -1 : 1) : { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key];
    if (!d || (event.shiftKey && event.key !== ' ')) return;
    moved = true;
    if (!isAt(d)) return;
    if (ready.d === d) { if (goes(d)) event.preventDefault(); } else arms(d);
  };
  const onDown = ({ touches }) => { moved = true; finger = touches.length === 1 ? [touches[0].clientY, isAt(1), isAt(-1)] : null; };
  const onUp = ({ changedTouches }) => {
    if (!finger) return;
    const by = finger[0] - changedTouches[0].clientY;
    const d = Math.sign(by);
    const there = finger[d > 0 ? 1 : 2];
    finger = null;
    if (Math.abs(by) < PULLS || !there) return;
    if (ready.d === d) goes(d); else arms(d);
  };
  const onGrab = () => { moved = true; }; // (the bar at the side)
  const on = [['scroll', onScroll, true], ['wheel', onWheel, false], ['keydown', onKey, false], ['touchstart', onDown, true], ['touchend', onUp, true], ['pointerdown', onGrab, true]];
  on.forEach(([name, f, passive]) => el.addEventListener(name, f, { passive }));
  return () => on.forEach(([name, f]) => el.removeEventListener(name, f));
}

/** Brings a part where it has to stand: under the bar, or as far `below` the top as it was. `end`: the end of the page. */
function stands(el, { to, below, end }) {
  if (end) { el.scrollTop = el.scrollHeight; return; }
  if (below === undefined) bring(to);
  else el.scrollTop += to.closest('.trv-pg__part').getBoundingClientRect().top - lifted(to) - el.getBoundingClientRect().top - below;
}

/** One text, with its own scroll. Where there is more of it, above or below, it fades away there. `goes`: it is on its way out, to that side. */
function Leaf({ slug, anchor, glides, comes, goes, light, from, wide, side, on, along, thread, does }) {
  const ref = useRef(null);
  const settles = useRef(null); // the part it was opened at, for as long as things above it may still find their place
  const opened = useRef(false);
  const isContents = slug === CONTENTS_PAGE;
  useEffect(() => (goes ? undefined : onward(ref.current)), [goes]);
  // Where its sections begin (sections.js). A scrollytell has its own stops; a part without a name goes with what is above it.
  useEffect(() => {
    if (goes || isContents) return undefined;
    const el = ref.current;
    const named = '.trv-pg__main > .trv-pg__part:has([id^="part-"], [id^="sheet-"])';
    const places = (which) => {
      const top = el.getBoundingClientRect().top - el.scrollTop + airIn(el);
      const at = (part) => [part, topOf(part) - top];
      const all = [...el.querySelectorAll(which)].map(at);
      const aside = el.querySelector('.trv-pg__read > .trv-pg__aside'); // (beside the answer, or at the end where there is no room for that)
      if (aside && all.length && at(aside)[1] > all.at(-1)[1]) all.push(at(aside));
      return all;
    };
    const done = [sections(el, () => places(`${named}:not(:has(.nfg-walk))`).map(([, y]) => y), () => places('.trv-pg__main > .trv-pg__part:has(.nfg-walk)').filter(([part]) => !part.matches('.trv-pg__aside')).map(([part, y]) => [y, y + part.offsetHeight])), dawns(el, () => places(named))];
    return () => done.forEach((it) => it());
  }, [goes, slug]);
  const looks = () => {
    const el = ref.current;
    if (!el || goes) return;
    if (isContents) kept.top = el.scrollTop;
    el.parentNode.classList.toggle('above', el.scrollTop > 6);
    el.parentNode.classList.toggle('below', el.scrollHeight - el.clientHeight - el.scrollTop > 6);
    // The row of parts has gone by: then they are in the bar (`Parts`).
    const row = el.querySelector('.trv-pg__here');
    const top = el.getBoundingClientRect().top;
    if (el.scrollTop > 24) does.onTucks(true); // (on a phone: the paper goes over the film, and back at the very top it comes down again)
    else if (el.scrollTop <= 0) does.onTucks(false);
    does.onPast(!!row && topOf(row) + row.offsetHeight < top);
    // The page's name is about to be gone: then it is in the film's place (`Band`), so that one never loses it.
    const name = el.querySelector('h1');
    if (name) does.onNamed(topOf(name) + name.offsetHeight < top + NAME_GOES ? slug : null);
    // Which section one is reading: the one somebody was brought to, until they scroll; else the last that has come up to where one reads.
    if (isContents) return;
    // (A quote or a drawing between two of them has no name: it goes with what is above it. Near the end of the page that line goes down as far as the last one needs, or it would never have its turn.)
    const parts = [...el.querySelectorAll('.trv-pg__main > .trv-pg__part:has([id^="part-"], [id^="sheet-"])')];
    const rest = el.scrollHeight - el.clientHeight - el.scrollTop;
    const [reads, foot] = [el.clientHeight * READS, parts.length ? topOf(parts.at(-1)) - top - rest + 40 : 0]; // (`foot`: where the last one stands at the very end)
    const line = top + reads + Math.max(0, foot - reads) * Math.max(0, 1 - rest / (el.clientHeight - reads));
    const at = settles.current?.to && settles.current.below === undefined ? settles.current.to.closest('.trv-pg__part') : parts.filter((part) => topOf(part) < line).pop();
    const sheet = at?.querySelector('[id^="sheet-"]')?.id.slice(6);
    const nr = sheet ? MORE[slug].length - 1 : Number(at?.querySelector('[id^="part-"]')?.id.slice(5) ?? NaN); // (a sheet: what stands beside it is still about the last part)
    const near = parts.filter((part) => topOf(part) < top + 80).pop();
    kept.at[slug] = near ? { id: near.querySelector('[id^="part-"], [id^="sheet-"]').id, below: topOf(near) - top } : { top: el.scrollTop };
    const said = Number.isNaN(nr) ? null : MORE[slug].slice(0, nr + 1).map((part) => part.name).filter(Boolean).pop(); // (what has no name belongs to what is above it)
    does.onReads(said ?? null, sheet ? SHEETS[sheet].title : null);
  };
  useLayoutEffect(() => {
    if (goes) return;
    const el = ref.current;
    const was = (anchor === 'back' && kept.at[slug]) || {}; // (with the browser's Back: as far from the top as it was)
    const to = anchor ? el.querySelector(`#${was.id ?? anchor}`) : null;
    const end = anchor === 'end'; // (come back by scrolling: one long text)
    // Walking on in the story, on the same page: one sees the text go there (site.js, `PARTS`).
    const seen = opened.current && glides && !calm() ? 'smooth' : null;
    opened.current = true;
    settles.current = (to || end) && !seen ? { to, end, below: was.below, until: performance.now() + SETTLES } : null;
    if (seen) { if (to) bring(to, seen); else el.scrollTo({ top: 0, behavior: seen }); } else if (to || end) stands(el, settles.current);
    else el.scrollTo({ top: isContents ? kept.top : was.top ?? 0 }); // (the contents: where one was in it)
    looks();
  }, [anchor]);
  // (It gets longer and shorter by itself: pictures that come, what is looked up, what opens.)
  useEffect(() => {
    // (Opened at a part: the column beside the text comes loose only then, and what is above that part gets shorter. So it is brought there again, unless somebody has scrolled.)
    const el = ref.current;
    const mine = () => { settles.current = null; };
    const sees = new ResizeObserver(() => {
      if (settles.current && performance.now() < settles.current.until) stands(el, settles.current);
      looks();
    });
    sees.observe(el);
    sees.observe(el.firstElementChild);
    sees.observe(el.querySelector('.trv-pg__answer') ?? el);
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((name) => el.addEventListener(name, mine, { passive: true }));
    return () => {
      sees.disconnect();
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((name) => el.removeEventListener(name, mine));
    };
  }, []);
  return (
    <div className={`trv-pg__leaf${goes ? ' goes' : comes ? ' comes' : ''}${light ? ' light' : ''}`} style={{ '--way': goes || comes || 0, '--from': `${from}px`, '--wide': `${wide}px` }} inert={goes ? '' : undefined} aria-hidden={goes ? true : undefined}>
      <div className="trv-pg__scroll" ref={ref} onScroll={looks}>
        <div>{isContents ? <Contents does={does} side={side} thread={thread} /> : <Place slug={slug} does={does} on={on} along={along} thread={thread} side={side} />}</div>
      </div>
    </div>
  );
}

/**
 * Where one is in the story, and the way to anywhere else in it (the owner, 2026-12-27, of the film beside the text: "it's mainly cosmetic and a
 * bookmark/index"). `is`: the place the film is at; `onOver(mark)`: what one points at is said where the place's own words are.
 */
function Marks({ is, along, onOver, onPlace }) {
  const now = (m) => (m.slug ? is.slug === m.slug : m.s != null ? is.s === m.s : is.s == null && is.q === m.q);
  const all = MARKS.flat();
  const at = all.findIndex(now);
  // The places a thread one follows comes to: those light up.
  const homes = new Set((along ? threadOf(along.id).stops : []).map(({ page }) => { const home = homeOf(page); return all.find((m) => (m.slug ? m.slug === page : home.q != null ? m.q === home.q : m.s === home.s)); }));
  return (
    <nav className={`trv-pg__marks${along ? ' along' : ''}`} aria-label="The story" onPointerLeave={() => onOver(null)}>
      {MARKS.map((part, n) => (
        <span key={n}>
          {part.map((m) => {
            const nr = all.indexOf(m);
            return (
              <button key={nr} type="button" className={[nr === at && 'is', nr < at && 'past', m.fork && 'fork', homes.has(m) && 'lit'].filter(Boolean).join(' ') || undefined} aria-label={`${m.tag}: ${m.h}`} aria-current={nr === at ? 'location' : undefined}
                onPointerEnter={() => onOver(m)} onFocus={() => onOver(m)} onBlur={() => onOver(null)} onClick={() => { onOver(null); onPlace(m, nr > at ? 1 : -1); }} />
            );
          })}
        </span>
      ))}
    </nav>
  );
}

/** What is on the page, in the bar that is always there: where the text has no column beside it (a phone, or the film stands there), once its row of parts has gone by. */
function Parts({ outline, now }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  // It is there for who points at it (the owner, 2027-01-02: "index menu needs to be hover and not click"), and goes a moment after one has left it and what is shown beside it (peek/). A finger and the Enter key open and shut it.
  const timer = useRef(0);
  const comes = (event) => { if (event.pointerType !== 'mouse') return; clearTimeout(timer.current); if (!open) timer.current = setTimeout(() => setOpen(true), 90); };
  const leaves = (event) => {
    if (event.pointerType !== 'mouse') return;
    const shuts = () => { if (ref.current?.matches(':hover') || ref.current?.contains(document.activeElement?.matches(':focus-visible') ? document.activeElement : null) || document.querySelector('.pk[data-in=parts]:not(.goes)')) timer.current = setTimeout(shuts, 200); else setOpen(false); };
    clearTimeout(timer.current);
    timer.current = setTimeout(shuts, open ? 260 : 0);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const pressed = useRef('');
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => !ref.current?.contains(event.target) && !event.target.closest?.('.pk') && setOpen(false); // (what is shown beside it belongs to it)
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return (
    <div className="trv-pg__drops" ref={ref} onPointerEnter={comes} onPointerLeave={leaves} onKeyDown={(event) => { if (event.key === 'Escape' && open) { event.stopPropagation(); event.nativeEvent.stopImmediatePropagation(); setOpen(false); } }}>
      <button type="button" aria-expanded={open} onPointerDown={(event) => { pressed.current = event.pointerType; }} onClick={(event) => { clearTimeout(timer.current); setOpen(event.detail && pressed.current === 'mouse' ? true : !open); }} aria-label="On this page"><span>{now || 'On this page'}</span></button>
      {open ? <Outline outline={outline} side now={now} onGo={() => setOpen(false)} /> : null}
    </div>
  );
}
const outlineFor = (slug, least) => (slug === CONTENTS_PAGE ? [LOOKS_UP, ...IN_CONTENTS] : outlineOf({ home: homeOf(slug), more: MORE[slug], sheets: PLACES[slug].sheets }, least));

/**
 * The small film is there to bring the story back (the owner, 2027-01-02: "the minimized film should only be about bringing back the full story"): nothing in it has a
 * label or leads elsewhere, as things do in the large one (Leads.jsx).
 * What the film's place takes from who is over it: a tick of the wheel or a swipe walks on, a pointer is looked at, a press goes back into it.
 * `name`: { tag, h }, the page's own; once it has scrolled away in the text (`named`) it comes up in the place of the film's words, and those duck away until one is
 * back at the top (the owner, 2026-12-28: "the user never loses sight of what page they're on. The movie caption is less important than the header").
 */
function Band({ said, name, named, is, along, does, walked, shuts, side, still, unfilmed, children }) {
  const ref = useRef(null);
  const [over, setOver] = useState(null);
  const says = over || said;
  const names = named && !over;
  // (What goes keeps its words until it is gone.)
  const last = useRef(name);
  if (named) last.current = name;
  const doesRef = useRef(does);
  doesRef.current = does;
  const clearsRef = useRef(false);
  clearsRef.current = !!shuts;
  // In a column beside the text, what is on film goes quiet with the rest of it (column.css, `--lit`); above a text, on a phone, it doesn't.
  const besideRef = useRef(false);
  besideRef.current = !!children && !shuts; // (once it is shut nothing is quiet any more, also when the pointer only then leaves it)
  useEffect(() => {
    if (shuts) return undefined; // (it has its colours again by then)
    doesRef.current.onCalm(besideRef.current ? 1 : 0);
    return () => doesRef.current.onCalm(0);
  }, [!!children, shuts]);
  useEffect(() => {
    const el = ref.current;
    const feed = stepper();
    // (React's own are passive and could not keep the wheel from scrolling something else.)
    const onWheel = (event) => {
      if (event.ctrlKey || window.visualViewport?.scale > 1.05) return;
      // Over what stands under the film it is not the story that goes on, but the list there, or else the text it is about.
      if (event.target.closest('.trv-col, .trv-reel')) {
        const list = event.target.closest('.trv-col ol');
        if (list && list.scrollHeight > list.clientHeight + 2) return;
        event.preventDefault();
        textIn(el).scrollTop += event.deltaY * (event.deltaMode === 1 ? WHEEL.line : 1);
        return;
      }
      event.preventDefault();
      const unit = event.deltaMode === 1 ? WHEEL.line : event.deltaMode === 2 ? window.innerHeight : 1;
      const sum = feed(event.timeStamp, event.deltaX * unit, event.deltaY * unit);
      if (!sum) return;
      const side = Math.abs(sum[0]) > Math.abs(sum[1]);
      doesRef.current.onWalk(side ? 'round' : 'along', sum[side ? 0 : 1] > 0 ? 1 : -1);
    };
    let finger = null;
    const onDown = ({ touches, target }) => { finger = target.closest('.trv-col, .trv-reel') ? null : touches.length === 1 ? [touches[0].clientX, touches[0].clientY] : null; };
    const onSwipe = (event) => {
      if (event.touches.length > 1 || window.visualViewport?.scale > 1.05 || event.target.closest('.trv-col, .trv-reel')) return;
      event.preventDefault();
      if (!finger) return;
      const [x, y] = [finger[0] - event.touches[0].clientX, finger[1] - event.touches[0].clientY];
      if (Math.max(Math.abs(x), Math.abs(y)) < SWIPE) return;
      finger = null;
      const side = Math.abs(x) > Math.abs(y);
      doesRef.current.onWalk(side ? 'round' : 'along', (side ? x : y) > 0 ? 1 : -1);
    };
    const onMove = (event) => {
      if (event.pointerType === 'touch' || clearsRef.current) return;
      if (event.target.closest('.trv-col, .trv-reel')) doesRef.current.onLean(null);
      else doesRef.current.onLean(event.clientX, event.clientY);
      if (besideRef.current) doesRef.current.onCalm(event.target.closest('.trv-pg__back') ? 0 : 0.85);
    };
    const onOut = () => {
      doesRef.current.onLean(null);
      doesRef.current.onCalm(besideRef.current ? 1 : 0);
    };
    const all = [['wheel', onWheel, { passive: false }], ['touchstart', onDown, { passive: true }], ['touchmove', onSwipe, { passive: false }], ['pointermove', onMove], ['pointerleave', onOut]];
    all.forEach(([name, f, how]) => el.addEventListener(name, f, how));
    return () => {
      all.forEach(([name, f, how]) => el.removeEventListener(name, f, how));
      doesRef.current.onLean(null); // (and not onOut: that mutes what is on film again, just let go of above, and in the film it stayed that way)
    };
  }, []);
  return (
    <div ref={ref} className={`trv-pg__band${walked ? ' walked' : ''}`}>
      <button type="button" className="trv-pg__back" onClick={() => does.onShut()} aria-label={unfilmed ? 'Back to the story' : 'Back to the film'} tabIndex={side ? -1 : undefined}>{still ? <Picture {...still} lazy={false} /> : null}</button>
      {says ? <span key={says.h} className={`trv-pg__said${over ? ' over' : ''}${names ? ' ducks' : ''}`} aria-hidden={names || undefined}><i>{says.tag}</i><b>{says.h}</b></span> : null}
      <span className={`trv-pg__said name${names ? '' : ' waits'}`} aria-hidden="true"><i>{last.current.tag}</i><b>{last.current.h}</b></span>
      {side ? <button type="button" className="trv-pg__film" onClick={() => does.onShut()}>{unfilmed ? 'Back to the story' : 'Back to the film'}</button> : null}
      <em className={walked ? 'gone' : undefined}>{window.matchMedia('(pointer: coarse)').matches ? 'Swipe here to walk on' : children ? 'or scroll over it' : 'Scroll here to walk on'}</em>
      <Marks is={is} along={along} onOver={setOver} onPlace={does.onPlace} />
      {children}
    </div>
  );
}

/**
 * `slug`: the page, or `contents`. `band`: how high the film stands above it, in pixels; `side`: how wide beside it (both 0: there is no film). `said`: the words
 * of the place the film is at, for beside the picture; `is` { s, q, slug }: which that is. `way`: 1 or -1, on or back, if somebody walked here; else it is the order
 * of the pages that says so. `does`: onRead(slug, anchor), onShut(place?) back to the film (at a place, or where it is), onLeave for a
 * link to elsewhere on this site, onPlace(mark, d) to a place of the story and its text, onWalk(axis, d) a step in the story, onLean(x, y) where the pointer is over the film (null: it isn't), onCalm(k) how quiet what is on film is, 0 to 1. `enters`: one comes to it out of the film; `goes`: one is back in it, and the page only clears (into.js). `anchor`: the part to open at, an id or { part: its name }.
 */
export default function Page({ slug, anchor: to, way, band, side, foot, said, is, does, unfilmed, enters, goes: shuts }) {
  const isContents = slug === CONTENTS_PAGE;
  const anchor = to?.back ? 'back' : to?.end ? 'end' : to?.thread ? 'thread' : to?.part ? anchorOf(slug, to.part) : to; // (by its name: who sends one there need not know how many come before it)
  const brings = (id) => {
    const el = paperRef.current.querySelector(`.trv-pg__leaf:not(.goes) #${id}`);
    if (el) bring(el, calm() ? 'auto' : 'smooth');
  };
  const paperRef = useRef(null);
  // The one that is there, and while they change the one that goes.
  const [leaves, setLeaves] = useState({ nr: 0, slug, comes: 0, from: 0, was: null });
  if (leaves.slug !== slug) {
    const to = way || (ORDER.indexOf(slug) > ORDER.indexOf(leaves.slug) ? 1 : -1);
    // (Who goes on before the last turn has settled goes on from where that page is now, and doesn't see it jump.)
    const there = leaves.was && paperRef.current?.querySelector('.trv-pg__leaf:not(.goes)');
    const from = there ? there.getBoundingClientRect().left - there.parentElement.getBoundingClientRect().left : 0;
    // (To Neoflix in short and back is no step to the side: it is there, and gone again.)
    const light = slug === SHORT || leaves.slug === SHORT;
    if (slug === SHORT) kept.came = leaves.slug === CONTENTS_PAGE ? null : leaves.slug;
    setLeaves({ nr: leaves.nr + 1, slug, from, light, comes: calm() ? 0 : to, was: calm() ? null : { nr: leaves.nr, slug: leaves.slug } });
  }
  useEffect(() => {
    if (!leaves.was) return undefined;
    const id = setTimeout(() => setLeaves((now) => (now.nr === leaves.nr ? { ...now, was: null } : now)), TURNS);
    return () => clearTimeout(id);
  }, [leaves.nr]);
  const [walked, setWalked] = useState(false);
  const [past, setPast] = useState(false);
  const [tucks, setTucks] = useState(false);
  const [gone, setGone] = useState(null); // the page whose name has scrolled away
  // Once the paper has gone over the film there is nothing of it to see, and it rests (Film.jsx). Before the paper comes down again it plays.
  const covers = STAGE.phone && !side && tucks && !shuts;
  useEffect(() => {
    if (!covers) return undefined;
    const { onCovers } = does;
    const id = setTimeout(() => onCovers(true), 800);
    return () => { clearTimeout(id); onCovers(false); };
  }, [covers]);
  // (Beside the film the row of parts is under the first screen, so there the bar has them from the start.)
  // (On a phone they are there once the page's name has gone, under that name: so one never loses that either.)
  const phone = STAGE.phone && !side;
  const parts = side ? outlineFor(slug, 3) : (phone ? gone === slug : past) ? outlineFor(slug) : null;
  const walks = (axis, d) => {
    setWalked(true);
    does.onWalk(axis, d);
  };
  // Along a thread: { id, n: the stop, d: from which side }. It stays while one goes on reading, until it is closed.
  const [along, setAlong] = useState(null);
  const [reads, setReads] = useState({ slug, part: null }); // the section one is reading
  // And the address says so too, for who sends it to somebody. (Not at every section one only passes.)
  useEffect(() => {
    if (isContents || reads.slug !== slug || shuts) return undefined;
    const id = setTimeout(() => atPart(slug, reads.part, reads.sheet && Object.keys(SHEETS).find((name) => SHEETS[name].title === reads.sheet)), 500);
    return () => clearTimeout(id);
  }, [slug, reads, shuts]);
  const showsStrand = () => requestAnimationFrame(() => { const el = paperRef.current.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__strand'); if (el) bring(el, calm() ? 'auto' : 'smooth'); });
  const goesAlong = (thread, n, d) => {
    if (!thread) return void setAlong(null);
    const stop = thread.stops[n];
    setAlong({ id: thread.id, n, d });
    if (d) setWalked(true);
    if (stop.page !== slug) does.onRead(stop.page, side ? { part: stop.part, u: thread.unit } : { thread: true, u: thread.unit }, false, d);
    else if (side) brings(anchorOf(slug, stop.part));
    else showsStrand();
    return undefined;
  };
  const chooses = (thread) => { setAlong(thread && { id: thread.id, n: null, d: 0 }); if (thread) showsStrand(); }; // (chosen in the contents, without a column)
  const walksRef = useRef(walks);
  walksRef.current = walks;
  const pageRef = useRef(null);
  useLayoutEffect(() => (shuts ? clears(pageRef.current) : enters ? assembles(pageRef.current, { film: !unfilmed }) : undefined), [shuts]);
  useEffect(() => forward(pageRef.current), []); // (what one points at takes a step forward)
  useEffect(() => tells(pageRef.current), []); // (and after a moment it says what is in it)
  const [stops, setStops] = useState(() => tells.stops());
  // The window is called what the page is called (the address changed without the site's router: Travelling.jsx), and the story's name again after.
  useEffect(() => {
    if (shuts) return undefined;
    const was = document.title;
    const title = resolveRouteMeta(pageAddress(slug))?.title;
    if (title) document.title = title;
    // Afterwards: only if nobody has named the window since (somebody who leaves for the toolbox gets its name from the site: lib/hooks/useDocumentMeta.js,
    // and that mustn't be undone here). Back in the story it is the story's name, also for somebody who came in by a page's own address.
    return () => {
      if (document.title !== title) return;
      const story = /^\/travelling\/?$/.test(window.location.pathname) ? resolveRouteMeta('/travelling')?.title : null;
      document.title = story || was;
    };
  }, [slug, shuts]);
  useLayoutEffect(() => {
    if (shuts) return;
    paperRef.current.querySelector('.trv-pg__leaf:not(.goes) h1')?.focus({ preventScroll: true });
  }, [leaves.nr, anchor, shuts]);
  // (Before it is painted: whoever sees the page can shut it.)
  useLayoutEffect(() => {
    if (shuts) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') does.onShut();
      // (Up and down are the text's; to the side is the story's, as the text itself goes.)
      else if ((band || side) && (event.key === 'ArrowRight' || event.key === 'ArrowLeft') && !event.metaKey && !event.ctrlKey && !event.altKey && !event.target.closest?.('input,textarea,video,[role="region"]')) {
        event.preventDefault();
        walksRef.current('along', event.key === 'ArrowRight' ? 1 : -1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [band || side, shuts]);
  const home = isContents ? null : homeOf(slug);
  const name = isContents ? { tag: 'Contents', h: WELCOME.title } : { tag: is.s != null && pageUnder({ s: is.s }) === slug ? STORY[is.s].tag : tagOf(slug), h: PLACES[slug].title }; // (where two or three places share a page: the one the film is at)
  const { nr, comes, from, was, light } = leaves;
  // How wide the paper is going to be: the text is laid out for that at once, and the paper moves over it. The one that goes keeps what it had.
  const wide = window.innerWidth - side;
  // Along a thread, where one is on it: the section one is reading; else the stop one went to, or the first on this page.
  const strand = along && threadOf(along.id);
  const about = threadOf(ABOUT[slug]);
  const part = reads.slug === slug ? reads.part : null;
  const silent = !shuts && silentBy(slug, part);
  // While the real film stands in its place the cartoon rests; and the column says what the film is about there.
  const onFilm = useReel((s) => (s.on ? stretchAt(s.t) : -1));
  const makesWay = useReel((s) => s.on && s.host === 'side') && !!foot && !shuts;
  useEffect(() => {
    if (!makesWay) return undefined;
    const id = setTimeout(() => does.onCovers(true), 500);
    return () => { clearTimeout(id); does.onCovers(false); };
  }, [makesWay]);
  useEffect(() => { does.onSilent(silent); return () => does.onSilent(false); }, [silent]);
  const here = strand ? [strand.stops.findIndex((stop) => stop.page === slug && stop.part === part), strand.stops[along.n]?.page === slug ? along.n : -1, strand.stops.findIndex((stop) => stop.page === slug)].find((n) => n >= 0) ?? null : null;
  const goes = (thread, n) => goesAlong(thread, n, here == null || strand !== thread ? (ORDER.indexOf(thread.stops[n].page) > ORDER.indexOf(slug) ? 1 : -1) : Math.sign(n - here));
  /** To a part of a page, or a sheet on it: on this one the text goes there. */
  const shows = ({ page, part: to_, sheet }) => { if (page === slug) brings(sheet ? `sheet-${sheet}` : anchorOf(slug, to_)); else does.onRead(page, sheet ? `sheet-${sheet}` : { part: to_ }); };
  const wides = useRef({});
  wides.current = { [nr]: wide, ...(was ? { [was.nr]: wides.current[was.nr] ?? wide } : {}) };
  return (
    <div ref={pageRef} inert={shuts ? '' : undefined} className={`trv-pg${shuts ? ' clears' : ''}${side ? ' beside' : ''}${phone ? ' phone' : ''}${phone && tucks ? ' tucks' : ''}${foot ? ' column' : ''}${unfilmed ? ' unfilmed' : ''}`} style={{ '--band': `${band}px`, '--side': `${side}px`, '--foot': `${foot}px` }}>
      {band || side ? <Band said={said} name={name} named={gone === slug} is={is} along={along} walked={walked} shuts={shuts} does={{ ...does, onWalk: walks }} side={side} still={foot && (!isContents || unfilmed) ? pictureOf(isContents ? null : (slug === SHORT && kept.came) || slug, is) : null} unfilmed={unfilmed}>
        {foot && !shuts ? <Reel place="column" onRead={shows} /> : null}
        {foot ? <div className="trv-col"><Column slug={slug} part={part} film={onFilm} along={strand} n={here} room={window.innerHeight - foot} contents={isContents} pictureOf={pictureOf} onFollow={(thread) => setAlong({ id: thread.id, n: null, d: 0 })} onGo={goes} onLeave={() => setAlong(null)} onRead={shows} /></div> : null}
      </Band> : null}
      <div className="trv-pg__sheet-of-paper" ref={paperRef}>
        <div className="trv-pg__ground" />
        <nav className="trv-pg__crumb" aria-label="Where you are">
          {/* (Only there for who comes by with the Tab key: what a pointer gets by pointing, they get by stopping there.) */}
          <button type="button" className="trv-pg__tells" aria-pressed={stops} onClick={() => setStops(tells.stops(!stops))}><i aria-hidden="true" />Stop at the pictures too, and read what’s in them</button>
          {/* The logo, as in the story's corner: the contents. On the contents itself it leads to the start of the story. */}
          {isContents
            ? <button type="button" className="trv-pg__home" onClick={() => does.onShut({ s: 0 })} aria-label="Neoflix: to the start of the story" title="To the start of the story"><Logo /></button>
            : <a className="trv-pg__home" href={linkTo(CONTENTS_PAGE)} onClick={(event) => { event.preventDefault(); does.onRead(CONTENTS_PAGE); }} aria-label="Neoflix: the contents" title="Contents"><Logo /></a>}
          {isContents ? null : slug === SHORT ? <b aria-current="page" className="trv-pg__brief">In short</b> : <a className="trv-pg__brief" href={partAddress(SHORT, groupOf(slug)?.name)} title="Neoflix in short: the whole site on one page" onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); does.onRead(SHORT, { part: groupOf(slug)?.name }); }}>In short</a>}
          {/* Beside the column: what the page is about, and all there is on that. Without one: where it is in the story. */}
          {foot && about ? (
            <>
              <span aria-hidden="true">›</span>
              <button type="button" className="trv-pg__about" aria-pressed={strand === about} onClick={() => setAlong(strand === about ? null : { id: about.id, n: null, d: 0 })} title={`${about.name}, on all pages`}>{about.name}</button>
            </>
          ) : null}
          {home && !foot ? (
            <>
              <span aria-hidden="true">›</span>
              <button type="button" onClick={() => does.onShut(home.s != null ? { s: home.s } : { s: STORY.findIndex((beat) => beat.id === 'fork') })} title="To this place in the film">{placeName(home)}</button>
              <span aria-hidden="true">›</span>
              <b aria-current="page">{PLACES[slug].title}</b>
            </>
          ) : null}
          {parts ? <Parts key={slug} outline={parts} now={side ? (reads.slug === slug && reads.sheet) || part : phone ? name.h : null} /> : null}
          {side ? null : <button type="button" className="trv-pg__film" onClick={() => does.onShut()} aria-label="Back to the film">{phone ? 'Film' : 'Back to the film'}</button>}
        </nav>
        <div className="trv-pg__leaves">
          {/* (The one that is there first: so the one that goes is not moved in the document, and stays where it was scrolled to.) */}
          {[{ nr, slug, anchor, comes, from, light }, was && { ...was, goes: comes, from, light }].filter(Boolean).map((leaf) => <Leaf key={leaf.nr} {...leaf} glides={way !== 0} wide={wides.current[leaf.nr]} side={side} on={band || side ? is : null} along={leaf.goes ? null : along} thread={strand} does={{ ...does, onAlong: goesAlong, onFollow: chooses, onPast: setPast, onReads: (part_, sheet) => !leaf.goes && setReads((was_) => (was_.slug === leaf.slug && was_.part === part_ && was_.sheet === sheet ? was_ : { slug: leaf.slug, part: part_, sheet })), onNamed: setGone, onTucks: setTucks }} />)}
        </div>
      </div>
      {foot || shuts ? null : <Reel place="foot" onRead={shows} />}
      {shuts || phone ? null : <Peeks page={pageRef} slug={slug} />}
    </div>
  );
}
