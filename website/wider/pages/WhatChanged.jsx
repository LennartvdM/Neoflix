/**
 * "What changed because of it?": the second layer of the last question (SHAPE.md). Its words are in content/what-changed.js; what the
 * pictures show beyond them is ours (film/changed.js). The line from the film is its own subtitle, unedited, and stays here.
 */
import React from 'react';
import { assetUrl } from '../../lib/utils/assetUrl';
import { QUESTIONS } from '../../travelling/places';
import Act, { Acts, Pause } from '../Act';
import { Crumb, Line, On, Prose } from '../Around';
import { CHANGED, DRAWN, OTHERS, PILES } from '../content/what-changed';
import '../wider.css';

const load = () => Promise.all([import('../film/small.js'), import('../film/changed.js')]).then(([{ small }, acts]) => ({ small, acts }));
const HERE = QUESTIONS.findIndex(({ slug }) => slug === 'what-changed');
const by = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
const [SAY, DRAW] = [by(CHANGED), by(DRAWN)];
const X = [28, 45.7, 59.5, 73]; // where the piles stand in the drawing

function Panel({ act, className = '' }) {
  return (
    <figure className={`wd-panel ${className}`}>
      <figcaption>{DRAW[act].say}</figcaption>
      <Act name={act} alt={DRAW[act].alt} />
    </figure>
  );
}
const Part = ({ id }) => <>{SAY[id].title ? <h2>{SAY[id].title}</h2> : null}<Prose text={SAY[id].text} /></>;

export default function WhatChanged() {
  return (
    <Acts from="changed" load={load}>
      <div className="wd">
        <Crumb here={QUESTIONS[HERE].short}><Pause /></Crumb>

        <article className="wd-page">
          <header className="wd-head">
            <h1>{QUESTIONS[HERE].question}</h1>
          </header>
          <div className="wd-say s4"><Part id="opening" /></div>
          <figure className="wd-panel wd-piles s8">
            <Act name="stacks" alt={DRAW.stacks.alt}>
              {PILES.map(({ id }, i) => <b key={id} aria-hidden="true" style={{ left: `${X[i]}%` }}>{id}</b>)}
            </Act>
            <figcaption>
              <ul>{PILES.map(({ id, text }) => <li key={id}><b>{id}</b> {text}</li>)}</ul>
            </figcaption>
          </figure>

          <Panel className="s6" act="same" />
          <section className="wd-say s6"><Part id="variation" /></section>

          <section className="wd-say s7"><Part id="gloves" /></section>
          <Panel className="s5 left" act="gloves1" />
          <Panel className="s7" act="gloves2" />
          <Panel className="s5" act="gloves3" />
          <Panel className="s5" act="gloves4" />
          <section className="wd-say s7">
            <p className="wd-big">{SAY.held.title}</p>
            <Prose text={SAY.held.text} />
          </section>

          <figure className="wd-panel wd-wide">
            <figcaption><Part id="command" /></figcaption>
            <Act name="words" alt={DRAW.words.alt} />
          </figure>

          <Panel className="s7" act="stop" />
          <section className="wd-say s5"><Part id="longer" /></section>
          <section className="wd-say s12"><Part id="questions" /></section>
          <p className="wd-from"><Line text={SAY.source.text} /></p>

          <figure className="wd-film s4">
            <img src={assetUrl('/videos/session/p131.webp')} alt="Ruben at the table in the session, between two colleagues." loading="lazy" width="720" height="405" />
          </figure>
          <section className="wd-say s8">
            <blockquote>
              <p className="wd-big">“For me the key takeaway is the catheter bend. I’ll definitely do that next time, you saw how much easier it made things.”</p>
            </blockquote>
            <Part id="film" />
            <p className="wd-from"><a href="https://player.vimeo.com/video/1031329353?h=055dbf5101&amp;dnt=1#t=325s" target="_blank" rel="noopener">The session film, from 5:25</a>. The line is its own subtitle.</p>
          </section>

          <section className="wd-say s12 wd-units">
            <h2>{OTHERS.title}</h2>
            <dl>{OTHERS.units.map(({ id, name, text }) => <div key={id}><dt>{name}</dt><dd><Line text={text} /></dd></div>)}</dl>
          </section>

          <section className="wd-say s12 wd-unknown"><Part id="unknown" /></section>
        </article>

        <On slug="what-changed" />
      </div>
    </Acts>
  );
}
