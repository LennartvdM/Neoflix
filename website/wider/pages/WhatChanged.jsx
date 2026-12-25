/**
 * "What changed because of it?": the second layer of the last question (SHAPE.md).
 *
 * The words are ours, after the sources named at the foot of each part; not the researchers' wording. Paper 3 is under a
 * publisher's licence: nothing of its text is here. The line from the film is its own subtitle, unedited.
 * Every number: paper 3 (18 sessions, 120, 84/20/10/6, 25 more than once, up to six months), paper 6 (five sessions, 19, 7),
 * Melbourne's own page (45 minutes, 16 days, 380). What the pictures show beyond that is ours (film/changed.js).
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../../lib/utils/assetUrl';
import { QUESTIONS, SOURCES, UNITS } from '../../travelling/places';
import Act, { Acts, Pause } from '../Act';
import { Crumb, On } from '../Around';
import { LINKS } from '../content/places';
import '../wider.css';

const load = () => Promise.all([import('../film/small.js'), import('../film/changed.js')]).then(([{ small }, acts]) => ({ small, acts }));
const HERE = QUESTIONS.findIndex(({ slug }) => slug === 'what-changed');
const PILES = [[84, 'the same thing, done another way', 28], [20, 'something to practise', 45.7], [10, 'a rule or a tool to change', 59.5], [6, 'a question for somebody else', 73]];

function Panel({ act, alt, say, className = '' }) {
  return (
    <figure className={`wd-panel ${className}`}>
      <figcaption>{say}</figcaption>
      <Act name={act} alt={alt} />
    </figure>
  );
}
const From = ({ children }) => <p className="wd-from">{children}</p>;
const Source = ({ name, children }) => <Link to={LINKS[name] || SOURCES[name].to}>{children}</Link>;

export default function WhatChanged() {
  return (
    <Acts from="changed" load={load}>
      <div className="wd">
        <Crumb here={QUESTIONS[HERE].short}><Pause /></Crumb>

        <article className="wd-page">
          <header className="wd-head">
            <h1>{QUESTIONS[HERE].question}</h1>
          </header>
          <div className="wd-say s4">
            <p>For nine months, the neonatal unit in Leiden held a session every other week to watch recordings of its own work.</p>
            <p>They noted 120 things that could be better, and sorted them by what to do about it.</p>
          </div>
          <figure className="wd-panel wd-piles s8">
            <Act name="stacks" alt="Four piles of paper. The first is much taller than the two people beside it.">
              {PILES.map(([n, , x]) => <b key={n} aria-hidden="true" style={{ left: `${x}%` }}>{n}</b>)}
            </Act>
            <figcaption>
              <ul>{PILES.map(([n, what]) => <li key={n}><b>{n}</b> {what}</li>)}</ul>
            </figcaption>
          </figure>

          <Panel className="s6" act="same" say="Two ways to carry a box" alt="Two people each carry a box, one on the head and one in front. They look at each other, and swap." />
          <section className="wd-say s6">
            <h2>Most of it was variation, not error</h2>
            <p>Seven in ten were colleagues doing the same thing in a different way: putting on a tourniquet, keeping a baby warm, telling the others that the oxygen is dropping. Those went round as tips. What works best depends on the child and the situation, so there was no reason to make rules of them.</p>
            <p>One of those tips was that nurses could take the lead in judging how much sedation a baby needs, since they know the baby best. On later recordings they were more assertive about it.</p>
          </section>

          <section className="wd-say s7">
            <h2>The gloves by the sink</h2>
            <p>Some things did need a rule. Putting in a line, a thin tube into a vein, has to be done sterile, and that starts with washing your hands. On the recordings, the team noticed where the gloves were.</p>
          </section>
          <Panel className="s5 left" act="gloves1" say="The sterile gloves were laid out next to the sink." alt="Somebody washes their hands and shakes them. Drops land on the box of gloves beside the sink." />
          <Panel className="s7" act="gloves2" say="The protocol was changed: no gloves by the sink. Everybody was told." alt="A colleague points at a notice: no gloves by the water. The other nods." />
          <Panel className="s5" act="gloves3" say="On the next recordings, they were still there." alt="The box is by the sink again, and gets wet again. The one who washes looks round at the notice." />
          <Panel className="s5" act="gloves4" say="It was repeated in the newsletter. After that, it held." alt="The box now stands on another table. The hand still reaches for where it used to be." />
          <section className="wd-say s7">
            <p className="wd-big">The recordings showed what to change, and later on whether the change had held.</p>
            <p>One announcement isn’t always enough. Of the 120 points, 25 came back on a later recording and needed another round.</p>
          </section>

          <figure className="wd-panel wd-wide">
            <figcaption>
              <h2>One command, two meanings</h2>
              <p>While somebody puts in a breathing tube, people act on short commands. It turned out that not everybody understood “lift” in exactly the same way. The team made a short training film that shows what each command asks for, and it didn’t come up again in later sessions.</p>
            </figcaption>
            <Act name="words" alt="One says a word, the two others each hold up something different. It is said again, and they hold up the same." />
          </figure>

          <Panel className="s7" act="stop" say="A time-out, before you begin" alt="Three people are about to begin with a child. One says wait. Each says what is theirs to do, and then they begin." />
          <section className="wd-say s5">
            <h2>Some things take longer</h2>
            <p>Communication was a theme that kept coming back. The team first added good examples to the training, and later recordings showed that this wasn’t enough.</p>
            <p>So they introduced a time-out before a procedure, to agree on who does what and check that everything is there. They tested the checklist on camera, discussed that recording as well, and adjusted it. All in all it took up to six months.</p>
          </section>
          <section className="wd-say s12">
            <h2>Some points were questions</h2>
            <p>Six of the 120 points were of that kind, and went to an expert, another unit or the research team. Such a question can turn into a study. An example from before these sessions: earlier recordings of births had shown where knowledge was lacking, and one question was whether closed vocal cords keep air out of the lungs of very premature babies. The Leiden team looked at that with ultrasound, in twenty babies. In those who weren’t breathing, the cords were closed for a median of 93 percent of the time they were being ventilated. <Source name="Paper 5">The study</Source></p>
          </section>
          <From>The 120 points: Leiden, 2021 to 2022, after <Source name="Paper 3">“Record, reflect and refine”</Source> (2024). The words are ours, and so is what the people in the drawings hold up or carry.</From>

          <figure className="wd-film s4">
            <img src={assetUrl('/videos/session/p131.webp')} alt="Ruben at the table in the session, between two colleagues." loading="lazy" width="720" height="405" />
          </figure>
          <section className="wd-say s8">
            <blockquote>
              <p className="wd-big">“For me the key takeaway is the catheter bend. I’ll definitely do that next time, you saw how much easier it made things.”</p>
            </blockquote>
            <p>Ruben, in the middle, at the end of a session about his own recording. Some of what people take away never reaches a protocol.</p>
            <From><a href="https://player.vimeo.com/video/1031329353?h=055dbf5101&amp;dnt=1#t=325s" target="_blank" rel="noopener">The session film, from 5:25</a>. The line is its own subtitle.</From>
          </section>

          <section className="wd-say s12 wd-units">
            <h2>And the other units?</h2>
            <dl>
              <div><dt>Vienna</dt><dd>watched together with Leiden, five times. Of nineteen differences, seven led to something new on one side or both. The other twelve stayed as they were: Leiden stitches a breathing tube in place, Vienna tapes it. <Source name="Paper 6">The paper</Source></dd></div>
              <div><dt>Melbourne</dt><dd>uses it for teaching. The best of their recordings became a 45-minute film in the resuscitation training, seen by an estimated 380 people. <Link to={UNITS[3].page}>Their page</Link></dd></div>
              <div><dt>Philadelphia</dt><dd>says that the sessions are very well attended, and get people from different professions talking. Their page doesn’t mention specific changes. <Link to={UNITS[2].page}>Their page</Link></dd></div>
            </dl>
          </section>

          <section className="wd-say s12 wd-unknown">
            <h2>What we don’t know</h2>
            <p>We can’t tell you that babies are better off because of this. The study in Leiden looked at what the team noticed and what it did about it, and the researchers are clear about that limit. Nor do we know which changes are still in place years later.</p>
          </section>
        </article>

        <On slug="what-changed" />
      </div>
    </Acts>
  );
}
