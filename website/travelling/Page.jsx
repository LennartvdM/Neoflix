/**
 * Page.jsx — the page under a place of the story (ONE-SITE.md).
 *
 * The owner, 2026-12-27: "I want the entire site to seamlessly flow out of this story, not as this journey. That's not
 * functional, but the same story". So the film stays where it is, small, above; this comes up under it and is an ordinary
 * page: real letters, it scrolls, it prints. It scrolls over the picture, so reading has the whole window.
 *
 * What it says is wider/content/places.js; where it belongs in the story is site.js. One page is built from parts, always in
 * this order: the answer; the four units side by side (for the eight questions); moments of the real session; what the place
 * has more (wider/content/more.js: a table, steps, a list, a number, a passage, what was said, a small history); what to take along, in full, not behind a
 * click; the old toolbox's pages on it; what nobody knows; where it is from; and on to the next, as the story goes.
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl as media } from '../lib/utils/assetUrl';
import { NOW } from '../wider/content/from-toolbox.js';
import Act, { Acts } from '../wider/Act';
import { MORE } from '../wider/content/more.js';
import { DRAWN } from '../wider/content/what-changed';
import { LINKS, NAMES, PLACES, WELCOME, bare, cut, paragraphs } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';
import { TOOLS } from '../wider/content/tools.js';
import { find } from '../wider/find.js';
import { QUESTIONS, SOURCES, STORY, UNITS, answerOf } from './places.js';
import { SITE_URL, resolveRouteMeta } from '../shared/routeMeta.js';
import { ASK, CONTENTS, CONTENTS_PAGE, ORDER, homeOf, pageAddress } from './site.js';

const ROUND = 30; // the paper's round corners (page.css): beside them one still sees the film
const pageWith = (sheet) => ORDER.find((slug) => PLACES[slug].sheets?.includes(sheet));
const leads = (text) => bare(paragraphs(text)[0] || '').split(/(?<=[.?!])\s/)[0];
/** What a toolbox page is called, from its address: …/11.3-tasks-of-the-chair is “11.3 Tasks of the chair”. */
const called = (path) => {
  const [, nr = '', name] = path.replace(/\/README$/, '').split('/').pop().match(/^([\d.]+)-(.*)$/) || [null, '', path.split('/').pop()];
  const words = name.replace(/-/g, ' ');
  return `${nr.replace(/\.$/, '')} ${words[0].toUpperCase()}${words.slice(1)}`.trim();
};

/**
 * Somewhere to go: another page (it comes up in this one's place), a sheet (it stands on its page), the rest of this site (the
 * story's card comes along and leads back), or away.
 */
function Go({ to, does, children, ...rest }) {
  const [, kind, name] = to.match(/^\/(questions|sheets)\/([\w-]+)$/) || [];
  const slug = kind === 'sheets' ? pageWith(name) : name;
  if (kind && PLACES[slug]) {
    const onClick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      does.onRead(slug, kind === 'sheets' ? `sheet-${name}` : null);
    };
    return <a href={to} onClick={onClick} {...rest}>{children}</a>;
  }
  if (to.startsWith('/')) return <Link to={to} onClick={does.onLeave} {...rest}>{children}</Link>;
  return <a href={to} target="_blank" rel="noopener" {...rest}>{children}</a>;
}
const Line = ({ text, does }) => cut(text).map((bit) => (bit.to ? <Go key={bit.to + bit.words} to={bit.to} does={does}>{bit.words}</Go> : bit));
const Prose = ({ text, does }) => paragraphs(text).map((p) => <p key={p}><Line text={p} does={does} /></p>);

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
              <button type="button" onClick={() => does.onShut({ q, u })} title={`To ${unit.name}’s room in the film`}>{unit.name}</button>
              {/* The film's caption opens the answer here as its first sentence, not as a headline over it: on a page, beside plain text, a row of
                  headlines read as a slicker author than the rest (two readers of the wider site's session, 2026-12-27). */}
              <p><b>{h}</b> {b}</p>
            </article>
          );
        })}
      </div>
      <p className="trv-pg__small">In each unit’s own voice, but paraphrased by us from its page and the papers.</p>
    </section>
  );
}

/** Moments of the real session: a still, when, and the line as the subtitles have it. */
function Moments({ moments }) {
  return (
    <ol className="trv-pg__moments">
      {moments.map(({ at, still, text }) => (
        <li key={at}>
          <a href={`${LINKS.film}#t=${at}s`} target="_blank" rel="noopener">
            <img src={media(`videos/session/${still}.webp`)} alt="" loading="lazy" />
            <span><b>{clock(at)}</b>{text}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

const sourceOf = (name) => ({ to: LINKS[name] || SOURCES[name]?.to, title: NAMES[name] || `${name}: ${SOURCES[name]?.title || 'the page'}`.replace(': the page', '') });
const From = ({ name, does }) => {
  const { to, title } = sourceOf(name);
  return to ? <Go to={to} does={does}>{title}</Go> : title;
};
/** Where one part is from: a name or a few. */
const Froms = ({ names, does }) => [].concat(names || []).map((name, n) => <React.Fragment key={name}>{n ? '; ' : ''}<From name={name} does={does} /></React.Fragment>);
const clock = (at) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}`;

/** Steps that go on from the list before (`continues`) count on from it: the fourteen steps in four parts. */
const countBefore = (more, n) => (more[n].kind === 'steps' && more[n].continues && n > 0 && more[n - 1].kind === 'steps' ? countBefore(more, n - 1) + more[n - 1].steps.length : 0);

/**
 * The wider site's small living drawings (wider/Act.jsx, wider/film/): the story's people, in a small act beside what it tells.
 * A part of a page, or one step, names its own: `draw: 'changed/gloves1'` (the folder of its pictures in public/wider/, and the act).
 * On a phone it is the picture of its best moment: the film above is one moving picture already, and a second is much for it.
 */
const DRAWINGS = {
  changed: { load: () => Promise.all([import('../wider/film/small.js'), import('../wider/film/changed.js')]).then(([{ small }, acts]) => ({ small, acts })), alts: Object.fromEntries(DRAWN.map((x) => [x.id, x.alt])) },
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
/** One clip: its picture (public/travelling/clips/<name>.webp) until it plays. Where the clip itself is not there (the preview leaves out the heavy ones), the picture says so. */
function Clip({ clip, does }) {
  const name = clip.src.split('/').pop().replace(/\.\w+$/, '');
  const src = useMemo(() => { try { return media(clip.src); } catch { return null; } }, [clip.src]);
  const poster = media(`travelling/clips/${name}.webp`);
  return (
    <figure>
      {src ? <video src={src} poster={poster} controls playsInline preload="none" aria-label={clip.alt} /> : <img src={poster} alt={clip.alt} loading="lazy" />}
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

/** What a place has more than its answer. Every kind is material, not more prose: something to compare, to do, to check. */
function More({ part, id, does, count = 0 }) {
  // (A drawing stands beside a few lines, and between the name and the body of a table or a list.)
  if (!part.draw || !BESIDE.includes(part.kind)) return <Part part={part} id={id} does={does} count={count} />;
  return <div className={`trv-pg__drawn ${part.kind}`}><Part part={{ ...part, draw: null }} id={id} does={does} count={count} /><Drawing draw={part.draw} /></div>;
}
const BESIDE = ['history', 'text', 'passage', 'dialogue'];
function Part({ part, id, does, count }) {
  const { kind, name, note } = part;
  const head = <>{name ? <h2 id={id}>{name}</h2> : null}{part.draw ? <Drawing draw={part.draw} /> : null}</>;
  const foot = note || part.from ? <p className="trv-pg__small">{note ? <><Line text={note} does={does} />{' '}</> : null}{part.from ? <span className="trv-pg__from">From: <Froms names={part.from} does={does} />.</span> : null}</p> : null;
  if (kind === 'table') {
    return (
      <section className="trv-pg__table">
        {head}
        <div role="region" aria-label={name} tabIndex={0}>
          <table>
            <thead><tr>{part.heads.map((h, n) => <th key={h || n} scope="col">{h}</th>)}</tr></thead>
            <tbody>{part.rows.map((row) => <tr key={row[0]}>{row.map((cell, n) => (n ? <td key={part.heads[n]} data-head={part.heads[n]}><Line text={cell} does={does} /></td> : <th key="0" scope="row">{cell}</th>))}</tr>)}</tbody>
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
        <ol start={count + 1}>{part.steps.map((step, n) => <li key={step.title}>{step.draw ? <Drawing draw={step.draw} /> : null}<i aria-hidden="true">{count + n + 1}</i><b>{step.title}</b>{step.text ? <span><Line text={step.text} does={does} /></span> : null}</li>)}</ol>
        {foot}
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
    return (
      <figure className="trv-pg__passage">
        <blockquote>{paragraphs(part.text).map((p) => <p key={p}>{p}</p>)}</blockquote>
        <figcaption>{part.who || <Froms names={part.from} does={does} />}<small>Word for word.{part.who && part.from ? <> From: <Froms names={part.from} does={does} />.</> : null}</small></figcaption>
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
        <dl>{part.lines.map((l, n) => <div key={n}><dt>{l.who}</dt><dd>{l.text}</dd></div>)}</dl>
        <p className="trv-pg__small">Word for word, from the film’s subtitles{part.at != null ? <>, <a href={`${LINKS.film}#t=${part.at}s`} target="_blank" rel="noopener">from {clock(part.at)}</a></> : null}. {note ? <Line text={note} does={does} /> : null}</p>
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

/** What somebody takes along, in full on the page it belongs to, and printed by itself. */
function Sheet({ id, does }) {
  const { title, use, parts, note, ticks } = SHEETS[id];
  return (
    <section className="trv-pg__sheet" id={`sheet-${id}`}>
      <header>
        <span>To take along</span>
        <h2>{title}</h2>
        <p>{use}</p>
        <button type="button" onClick={(event) => printOnly(event.currentTarget.closest('.trv-pg__sheet'))}>Print this</button>
      </header>
      <div>
        {parts.map((part) => (
          <div key={part.name}>
            <h3>{part.name}</h3>
            {part.lines ? <ul className={ticks ? 'ticks' : undefined}>{part.lines.map((l) => <li key={l}>{l}</li>)}</ul> : <dl>{part.fill.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
          </div>
        ))}
      </div>
      {note ? <p className="trv-pg__small">{note}</p> : null}
    </section>
  );
}

/**
 * What is on a page, by name, right under its answer: a long page (the equipment has eleven things on it) is one one can find one's way on.
 * Only what has a name of its own; a short page doesn't get one.
 */
const partId = (n) => `part-${n}`;
function outlineOf({ home, more, sheets }) {
  const all = [
    ...(home.q != null ? [{ id: 'the-four-units', name: 'The four units, in short' }] : []),
    ...(more || []).map((part, n) => (part.name ? { id: partId(n), name: part.name } : null)).filter(Boolean),
    ...(sheets || []).map((id) => ({ id: `sheet-${id}`, name: SHEETS[id].title, sheet: true })),
  ];
  return all.length >= 4 ? all : null;
}
function Outline({ outline }) {
  const to = (event, id) => {
    event.preventDefault();
    const page = event.currentTarget.closest('.trv-pg');
    const el = page.querySelector(`#${id}`);
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    page.scrollTo({ top: page.scrollTop + el.getBoundingClientRect().top - page.getBoundingClientRect().top - 74, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <nav className="trv-pg__here" aria-label="On this page">
      <h2>On this page</h2>
      <ol>{outline.map(({ id, name, sheet }) => <li key={id}><a href={`#${id}`} onClick={(event) => to(event, id)} className={sheet ? 'sheet' : undefined}>{sheet ? <span>To take along</span> : null}{name}</a></li>)}</ol>
    </nav>
  );
}

/** The picture of where a page is at home: its place of the story, or its question's room in Leiden (scripts/travelling-stills.mjs). */
const pictureOf = (slug) => {
  const home = homeOf(slug);
  return media(`travelling/places/${home.q != null ? QUESTIONS[home.q].slug : STORY[home.s].id}.webp`);
};
const Seen = ({ slug }) => <img src={pictureOf(slug)} alt="" loading="lazy" width="640" height="412" />;

/** Where a page is in the story: the place's name, as the route has it. */
const placeName = ({ s, q }) => (s != null ? STORY[s].tag : 'Eight questions');

function Place({ slug, does }) {
  const { title, text, open, from, sheets, moments } = PLACES[slug];
  const more = MORE[slug];
  const home = homeOf(slug);
  const old = Object.entries(NOW).filter(([path, to]) => to === slug && path);
  const n = ORDER.indexOf(slug);
  const before = ORDER[n - 1];
  const next = ORDER[n + 1];
  const outline = outlineOf({ home, more, sheets });
  return (
    <>
      <article className="trv-pg__read">
        {/* On paper only: where this sheet is from. */}
        <p className="trv-pg__printed">Neoflix · {SITE_URL.replace(/^https?:\/\//, '')}{pageAddress(slug)}</p>
        <h1 tabIndex={-1}>{title}</h1>
        <div className="trv-pg__answer"><Prose text={text} does={does} /></div>
        <aside>
          <h2>What we don’t know</h2>
          <p>{open}</p>
          <h2>Where this is from</h2>
          <ul>{from.map((name) => <li key={name}><From name={name} does={does} /></li>)}</ul>
          <p className="trv-pg__small">The wording is ours, not the researchers’.</p>
          {old.length ? (
            <details>
              <summary>In the old toolbox <i>{old.length}</i></summary>
              <ul>{old.map(([path]) => <li key={path}><Link to={`/toolbox/${path}`} onClick={does.onLeave}>{called(path)}</Link></li>)}</ul>
            </details>
          ) : null}
        </aside>
        {outline ? <Outline outline={outline} /> : null}
        <div className="trv-pg__main">
          {home.q != null ? <Units q={home.q} does={does} /> : null}
          {moments ? <Moments moments={moments} /> : null}
          <Drawings more={more}>{more?.map((part, n) => <More key={`${part.kind}${n}`} part={part} id={partId(n)} does={does} count={countBefore(more, n)} />)}</Drawings>
          {sheets?.map((id) => <Sheet key={id} id={id} does={does} />)}
        </div>
      </article>
      <nav className="trv-pg__on" aria-label="On from here">
        {before ? <Go to={`/questions/${before}`} does={does} className="seen"><Seen slug={before} /><span>Before this</span>{PLACES[before].title}</Go> : <a href="#contents" onClick={(event) => { event.preventDefault(); does.onRead(CONTENTS_PAGE); }}><span>All of it</span>Contents</a>}
        {next ? <Go to={`/questions/${next}`} does={does} className="next seen"><Seen slug={next} /><span>Next · {placeName(homeOf(next))}</span>{PLACES[next].title}</Go> : <a href="#contents" className="next" onClick={(event) => { event.preventDefault(); does.onRead(CONTENTS_PAGE); }}><span>That was the last</span>Contents</a>}
      </nav>
    </>
  );
}

/** Where on its page a part is: `part` is its name in more.js. (A part without a name, a quote, has no place of its own: then the page's top.) */
const anchorOf = (page, part) => {
  const n = part ? (MORE[page] || []).findIndex((x) => x.name === part) : -1;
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
  return <a href={pageAddress(slug)} onClick={onClick} {...rest}>{children}</a>;
}

/**
 * Looking something up: somebody with a question about GDPR doesn't read the story first (wider/find.js goes through all the pages and the sheets as one
 * types; nothing is fetched). What is found leads to that part of its page.
 */
const kept = { asked: '', top: 0 }; // what was asked in the contents and how far down one was: still so when one comes back from a page
function Lookup({ does }) {
  const [asked, ask] = useState(kept.asked);
  const setAsked = (words) => { kept.asked = words; ask(words); };
  const words = asked.trim();
  const found = useMemo(() => (words.length >= 2 ? find(words, 8) : null), [words]);
  return (
    <section className="trv-pg__lookup" role="search">
      <label htmlFor="trv-lookup">Look something up</label>
      <input id="trv-lookup" type="search" value={asked} onChange={(event) => setAsked(event.target.value)} placeholder="A word, or a whole question" autoComplete="off" spellCheck="false" enterKeyHint="search" />
      {words ? null : (
        <p className="trv-pg__ask">
          For instance
          {ASK.map(([one]) => <button key={one} type="button" onClick={() => setAsked(one)}>{one}</button>)}
        </p>
      )}
      <div aria-live="polite">
        {found && !found.length ? <p className="trv-pg__small">Nothing on these pages about “{words}”. Everything there is stands below, in the story’s order and by the moment you need it.</p> : null}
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
      </div>
    </section>
  );
}

/** What there is to use, by the moment somebody needs it (wider/content/tools.js): the toolbox, as a way into the pages. */
function Tools({ does }) {
  return (
    <section className="trv-pg__tools">
      <h2 id="to-use">What there is to use</h2>
      <p>By the moment you need it. Each leads straight to that part of its page.</p>
      <div>
        {TOOLS.map((group) => (
          <div key={group.name}>
            <h3>{group.name}</h3>
            <ul>
              {group.of.map((tool) => (
                <li key={tool.sheet || `${tool.page}:${tool.part}`}>
                  <To {...tool} does={does} className={tool.sheet ? 'sheet' : undefined}>{tool.sheet ? SHEETS[tool.sheet].title : tool.as || tool.part}{tool.sheet ? <i>one page, to print</i> : null}</To>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** All of it: a field to look something up, the story in pictures with the pages under each place, and what there is to use by the moment. */
function Contents({ does }) {
  return (
    <article className="trv-pg__contents">
      <h1 tabIndex={-1}>{WELCOME.title}</h1>
      <div className="trv-pg__answer">{paragraphs(WELCOME.text).map((p) => <p key={p}>{p}</p>)}</div>
      <Lookup does={does} />
      <Outline outline={[{ id: 'the-story', name: 'The story, in pictures' }, { id: 'to-use', name: 'What there is to use' }]} />
      <h2 id="the-story" className="trv-pg__storyhead">The story, in pictures</h2>
      <ol className="trv-pg__story">
        {CONTENTS.map(({ s, pages }) => (
          <li key={s}>
            <button type="button" className="trv-pg__beat" onClick={() => does.onShut({ s })} title="To this place in the film">
              {/* The place as the film shows it (scripts/travelling-stills.mjs): the contents is the story, in pictures. */}
              <img src={media(`travelling/places/${STORY[s].id}.webp`)} alt="" loading="lazy" width="640" height="412" />
              <span>{STORY[s].tag}</span>
              {STORY[s].h}
            </button>
            <ul>
              {pages.map((slug) => (
                <li key={slug}><Go to={`/questions/${slug}`} does={does}><b>{PLACES[slug].title}</b><span>{leads(PLACES[slug].text)}</span></Go></li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <Tools does={does} />
      <footer><p>{WELCOME.who}</p><p>Questions, or something to add? <a href={`mailto:${WELCOME.mail}`}>{WELCOME.mail}</a></p></footer>
    </article>
  );
}

/**
 * `slug`: the page, or `contents`. `band`: how high the film stands above it, in pixels (0: there is no film). `said`: the words
 * of the place the film is at, for beside the picture. `does`: onRead(slug, anchor), onShut(place?) back to the film (at a place,
 * or where it is), onLeave for a link to elsewhere on this site, onCovers(whether the paper lies over the whole film).
 */
export default function Page({ slug, anchor, band, said, does }) {
  const ref = useRef(null);
  const isContents = slug === CONTENTS_PAGE;
  // The window is called what the page is called (the address changed without the site's router: Travelling.jsx), and the story's name again after.
  useEffect(() => {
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
  }, [slug]);
  useLayoutEffect(() => {
    const el = ref.current;
    const to = anchor ? el.querySelector(`#${anchor}`) : null;
    if (to) el.scrollTo({ top: el.scrollTop + to.getBoundingClientRect().top - el.getBoundingClientRect().top - 74 });
    else el.scrollTo({ top: isContents ? kept.top : 0 }); // (the contents: where one was in it)
    el.querySelector('h1')?.focus({ preventScroll: true });
  }, [slug, anchor]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') does.onShut();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  // Read on far enough and nothing of the film is to be seen any more: then it can rest (film/Film.jsx).
  const covers = () => {
    if (isContents) kept.top = ref.current.scrollTop;
    does.onCovers(ref.current.scrollTop > band + ROUND);
  };
  useEffect(() => {
    covers();
    return () => does.onCovers(false);
  }, [band]);
  const home = isContents ? null : homeOf(slug);
  return (
    <div className="trv-pg" ref={ref} onScroll={covers} style={{ '--band': `${band}px` }}>
      <button type="button" className="trv-pg__band" onClick={() => does.onShut()} aria-label="Back to the film">
        {said ? <span className="trv-pg__said"><i>{said.tag}</i><b>{said.h}</b></span> : null}
      </button>
      <div className="trv-pg__sheet-of-paper">
        <nav className="trv-pg__crumb" aria-label="Where you are">
          <a href="#contents" onClick={(event) => { event.preventDefault(); does.onRead(CONTENTS_PAGE); }}>{isContents ? 'Neoflix' : 'Contents'}</a>
          {home ? (
            <>
              <span aria-hidden="true">›</span>
              <button type="button" onClick={() => does.onShut(home.s != null ? { s: home.s } : { s: STORY.findIndex((beat) => beat.id === 'fork') })} title="To this place in the film">{placeName(home)}</button>
              <span aria-hidden="true">›</span>
              <b aria-current="page">{PLACES[slug].title}</b>
            </>
          ) : null}
          <button type="button" className="trv-pg__film" onClick={() => does.onShut()}>Back to the film</button>
        </nav>
        {isContents ? <Contents does={does} /> : <Place key={slug} slug={slug} does={does} />}
      </div>
    </div>
  );
}
