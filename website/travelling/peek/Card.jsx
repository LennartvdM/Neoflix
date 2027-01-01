/**
 * Card.jsx — what is in a peek, by its level (levels.js): 1 a tag, 2 a glimpse, 3 what is on a page. `said`: the words of the link itself and of the card it is in; what stands there already is left out here, and so is the name of the page one is on (`here`).
 */
import React from 'react';
import { PLACES } from '../../wider/content/places.js';
import { SHEETS } from '../../wider/content/sheets.js';
import { publishedIn } from '../../wider/content/sources.js';
import { publicationRecords, publicationSlugs } from '../../pages/publications/records.js';
import { assetUrl as media } from '../../lib/utils/assetUrl';
import { QUESTIONS, STORY } from '../places.js';
import { ORDER, homeOf } from '../site.js';
import Picture from '../Picture.jsx';
import Mini from './Mini.jsx';
import { chosen, onPage } from './levels.js';

const flat = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
const KIND = { table: 'A table', steps: 'Step by step', list: 'A list', number: 'A number', passage: 'Word for word', dialogue: 'What was said', clip: 'Clips' };
const things = (n) => (n === 1 ? 'one part' : `${n} parts`);

/** What a source is, and where it opens. */
function sourceSays({ name, to }) {
  const [, own] = to.match(/^\/publications\/([\w-]+)/) || [];
  const record = own && publicationRecords[Object.keys(publicationSlugs).find((id) => publicationSlugs[id] === own)];
  if (record) return `${record.journal}, ${record.year}`;
  if (name === 'film') return 'Opens in a new window';
  if (to.startsWith('/toolbox')) return 'In the old toolbox';
  return /^\/|^mailto/.test(to) ? null : 'On another site, in a new window';
}
/** [its name, what it is], for a tag and under a glimpse. */
function says(target) {
  const { is, page } = target;
  if (is === 'section') return [target.part.name || target.part.label || KIND[target.part.kind], PLACES[page].title];
  if (is === 'units') return ['The four units, in short', PLACES[page].title];
  if (is === 'page') return [PLACES[page].title, publishedIn(page) ? `The paper, ${publishedIn(page)}` : onPage(page).length ? `A page, in ${things(onPage(page).length)}` : 'A page'];
  if (is === 'sheet') return [SHEETS[target.id].title, 'One page, to print'];
  if (is === 'thread') return [target.thread.name, null];
  return [target.title, sourceSays(target)];
}
function Place({ page }) {
  const home = homeOf(page);
  const id = home.s != null ? STORY[home.s].id : QUESTIONS[home.q].slug;
  return <Picture id={id} src={media(`travelling/places/${id}.webp`)} lazy={false} />;
}

/** Is there anything here that the link doesn't say by itself? (A source that is called what it is called, on another site: no.) */
export function worth(target, level, said) {
  if (level < 1) return false;
  if (target.is !== 'source') return true;
  const [name, what] = says(target);
  return !flat(said).includes(flat(name)) || (!!what && target.to.startsWith('/publications'));
}

/** A thread: on which pages of the site it comes, and where it begins. */
function Thread({ thread }) {
  const pages = new Set(thread.stops.map((stop) => stop.page));
  return (
    <div className="pk-thread">
      <div>{ORDER.map((page) => <i key={page} className={pages.has(page) ? 'on' : undefined} />)}</div>
      <ol>{thread.stops.slice(0, 3).map((stop) => <li key={stop.page + stop.part}>{stop.says}</li>)}</ol>
      <p>{thread.stops.length > 3 ? `and ${thread.stops.length - 3} more, on ${pages.size} pages` : `on ${pages.size} pages`}</p>
    </div>
  );
}

export default function Card({ target, level, said = '', here }) {
  const [name, what] = says(target).map((x, n) => (n && here && target.page === here ? null : x)).map((x) => (x && flat(said).includes(flat(x)) ? null : x));
  if (level === 1) {
    return (
      <div className="pk-card tag">
        {target.is === 'page' ? <div className="pk-mini stamp"><Place page={target.page} /></div> : <Mini target={target} stamp />}
        <p>{name ? <b>{name}</b> : null}{what ? <span>{what}</span> : null}</p>
      </div>
    );
  }
  if (target.is === 'thread') return <div className="pk-card glimpse"><Thread thread={target.thread} /></div>;
  if (level === 2) {
    return (
      <div className={`pk-card glimpse of-${target.is}`}>
        {target.is === 'page' ? <Place page={target.page} /> : <Mini target={target} />}
        {name || what ? <p>{name ? <b>{name}</b> : null}{what ? <span>{what}</span> : null}</p> : null}
      </div>
    );
  }
  const { shown, more, named } = chosen(target.page);
  return (
    <div className="pk-card page">
      {name ? <h6>{name}</h6> : null}
      {named ? <ol>{shown.map((x) => <li key={x.name}>{x.name}</li>)}</ol> : <ul>{shown.map((x) => <li key={x.name}><Mini target={x} stamp /><span>{x.name}</span></li>)}</ul>}
      {more > 0 ? <p>and {more} more</p> : null}
    </div>
  );
}
