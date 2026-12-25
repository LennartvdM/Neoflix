/**
 * The contents, a place and a sheet, set plainly. Until a place has its drawings this is its page; the rough storyboard for
 * whoever makes them is shown with ?board behind the address, not to visitors.
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { assetUrl } from '../../lib/utils/assetUrl';
import { SOURCES } from '../../travelling/places';
import { Crumb, On } from '../Around';
import { GROUPS, LINKS, NAMES, PLACES, WELCOME, bare, cut, paragraphs } from '../content/places';
import { NOTES } from '../content/notes';
import { SHEETS } from '../content/sheets';

function Source({ name }) {
  const to = LINKS[name] || SOURCES[name].to;
  const title = NAMES[name] || `${name}: ${SOURCES[name]?.title || 'the page'}`.replace(': the page', '');
  return <Way to={to}>{title}</Way>;
}
const Way = ({ to, children }) => (to.startsWith('/') ? <Link to={to}>{children}</Link> : <a href={to} target="_blank" rel="noopener">{children}</a>);
const leads = (text) => (text.length > 0 ? text.split(/(?<=[.?!])\s/)[0] : '');

export function Contents() {
  return (
    <div className="wd wd-plain">
      <Crumb />
      <header className="wd-top">
        <h1>{WELCOME.title}</h1>
        {paragraphs(WELCOME.text).map((p) => <p key={p}>{p}</p>)}
        <ul className="wd-doors" aria-label="Where to begin">{WELCOME.doors.map(([who, to]) => <li key={to}><Link to={to}>{who}</Link></li>)}</ul>
      </header>
      {GROUPS.map((g) => (
        <section key={g.name} className="wd-group">
          <div><h2>{g.name}</h2><p>{g.intro}</p></div>
          <ul>{g.places.map((slug) => <li key={slug}><Link to={`/questions/${slug}`}><b>{PLACES[slug].title}</b><span>{leads(bare(paragraphs(PLACES[slug].text)[0] || ''))}</span></Link></li>)}</ul>
        </section>
      ))}
      <section className="wd-group">
        <div><h2>To take along</h2><p>One page each, for the moment you need it.</p></div>
        <ul>{Object.entries(SHEETS).map(([id, x]) => <li key={id}><Link to={`/sheets/${id}`}><b>{x.title}</b><span>{leads(x.use)}</span></Link></li>)}</ul>
      </section>
      <footer className="wd-who"><p>{WELCOME.who}</p><p>Questions, or something to add? <a href={`mailto:${WELCOME.mail}`}>{WELCOME.mail}</a></p></footer>
    </div>
  );
}

export function Place({ slug }) {
  const { title, text, open, from, sheets, moments } = PLACES[slug];
  const { board } = NOTES[slug] || {};
  const { search } = useLocation();
  return (
    <div className="wd wd-plain">
      <Crumb here={title} />
      <article className="wd-read">
        <h1>{title}</h1>
        <div className="wd-text">{paragraphs(text).map((p) => <p key={p}>{cut(p).map((bit) => (bit.to ? <Way key={bit.to} to={bit.to}>{bit.words}</Way> : bit))}</p>)}
          {moments ? <ol className="wd-moments">{moments.map(({ at, still, text: says }) => <li key={at}><a href={`${LINKS.film}#t=${at}s`} target="_blank" rel="noopener"><img src={assetUrl(`/videos/session/${still}.webp`)} alt="" loading="lazy" width="720" height="405" /><span><b>{Math.floor(at / 60)}:{String(at % 60).padStart(2, '0')}</b> {says}</span></a></li>)}</ol> : null}
        </div>
        <aside>
          {sheets ? <><h2>To take along</h2><ul>{sheets.map((id) => <li key={id}><Link to={`/sheets/${id}`}>{SHEETS[id].title}</Link></li>)}</ul></> : null}
          <h2>What we don’t know</h2>
          <p>{open}</p>
          <h2>Where this is from</h2>
          <ul>{from.map((n) => <li key={n}><Source name={n} /></li>)}</ul>
          <p className="wd-small">The wording is ours, not the researchers’.</p>
        </aside>
        {new URLSearchParams(search).has('board') && board ? <ol className="wd-board">{board.map((b) => <li key={b}>{b}</li>)}</ol> : null}
      </article>
      <On slug={slug} />
    </div>
  );
}

export function Sheet({ id }) {
  const { title, use, parts, note, from, ticks } = SHEETS[id];
  const back = Object.keys(PLACES).find((slug) => PLACES[slug].sheets?.includes(id));
  return (
    <div className="wd wd-plain">
      <Crumb here={title}><button type="button" className="wd-pause" onClick={() => window.print()}>Print</button></Crumb>
      <article className="wd-sheet">
        <h1>{title}</h1>
        <p>{use}</p>
        {parts.map((part) => (
          <section key={part.name}>
            <h2>{part.name}</h2>
            {part.lines ? <ul className={ticks ? 'ticks' : undefined}>{part.lines.map((l) => <li key={l}>{l}</li>)}</ul> : <dl>{part.fill.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
          </section>
        ))}
        <p className="wd-small">{note}</p>
        <p className="wd-small wd-noprint">Reworded from the toolbox: {from.map((f, i) => <React.Fragment key={f}>{i ? ', ' : ''}<Link to={`/toolbox/${f.replace(/\/README$/, '')}`}>page {i + 1}</Link></React.Fragment>)}.</p>
      </article>
      <nav className="wd-on" aria-label="On from here"><Link to={`/questions/${back}`}><span>Goes with</span> {PLACES[back].title}</Link></nav>
    </div>
  );
}
