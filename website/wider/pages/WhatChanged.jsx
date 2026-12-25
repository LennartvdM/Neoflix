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
import { addressOf } from '../../travelling/world';
import Act, { Acts, Pause } from '../Act';
import '../wider.css';

const load = () => Promise.all([import('../film/small.js'), import('../film/changed.js')]).then(([{ small }, acts]) => ({ small, acts }));
const HERE = QUESTIONS.findIndex(({ slug }) => slug === 'what-changed');
const FIRST = 0;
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
const Source = ({ name, children }) => <Link to={SOURCES[name].to}>{children}</Link>;

export default function WhatChanged() {
  return (
    <Acts from="changed" load={load}>
      <div className="wd">
        <nav className="wd-crumb" aria-label="Where you are">
          <Link to="/travelling">Neoflix</Link>
          <span aria-hidden="true">›</span>
          <Link to={`/travelling${addressOf(HERE, 0)}`}>The short answer</Link>
          <span aria-hidden="true">›</span>
          <b aria-current="page">What changed</b>
          <Pause />
        </nav>

        <article className="wd-page">
          <header className="wd-head">
            <h1>{QUESTIONS[HERE].question}</h1>
          </header>
          <div className="wd-say s4">
            <p>For nine months, one neonatal unit in Leiden watched its own work together: eighteen sessions, about seventeen people each time.</p>
            <p>They wrote down 120 things that could be better. Each one went onto a pile.</p>
          </div>
          <figure className="wd-panel wd-piles s8">
            <Act name="stacks" alt="Four piles of paper. The first is much taller than the two people beside it.">
              {PILES.map(([n, , x]) => <b key={n} aria-hidden="true" style={{ left: `${x}%` }}>{n}</b>)}
            </Act>
            <figcaption>
              <ul>{PILES.map(([n, what]) => <li key={n}><b>{n}</b> {what}</li>)}</ul>
            </figcaption>
          </figure>

          <Panel className="s6" act="same" say="The same box, carried another way." alt="Two people each carry a box, one on the head and one in front. They look at each other, and swap." />
          <section className="wd-say s6">
            <h2>Seven in ten were not mistakes</h2>
            <p>They were colleagues doing the same thing in another way: how to put on a tourniquet, how to keep a baby warm, how to say out loud that the oxygen is dropping. These went round as tips, not as rules. What works best depends on the child in front of you.</p>
            <p>One of them went further than a tip. Nurses know the baby best, so they could take the lead in how much sedation it needs. On later recordings they were seen to speak up more.</p>
          </section>

          <section className="wd-say s7">
            <h2>The gloves by the sink</h2>
            <p>This one is from the pile of ten. Putting in a line has to be done sterile, and that begins with washing your hands.</p>
          </section>
          <Panel className="s5 left" act="gloves1" say="The sterile gloves lay ready, right beside the water." alt="Somebody washes their hands and shakes them. Drops land on the box of gloves beside the sink." />
          <Panel className="s7" act="gloves2" say="On film they saw it. So the protocol changed: not by the sink." alt="A colleague points at a notice: no gloves by the water. The other nods." />
          <Panel className="s5" act="gloves3" say="The next recordings." alt="The box is by the sink again, and gets wet again. The one who washes looks round at the notice." />
          <Panel className="s5" act="gloves4" say="It went round once more, in the newsletter. From then on it held." alt="The box now stands on another table. The hand still reaches for where it used to be." />
          <section className="wd-say s7">
            <p className="wd-big">The camera finds it. The next recording shows whether it helped.</p>
            <p>25 of the 120 needed more than one round. Without the next recording, nobody would have known which.</p>
          </section>

          <section className="wd-say s5">
            <h2>One word, two things</h2>
            <p>During an intubation somebody says a word, and somebody else does what they think it means. That turned out not to be the same for everyone.</p>
            <p>Now there is a short film that shows what goes with each word. In the sessions after it, it didn’t come up again.</p>
          </section>
          <Panel className="s7" act="words" say="“Lift”, for instance. Lift what, and how?" alt="One says a word, the two others each hold up something different. It is said again, and they hold up the same." />

          <Panel className="s7" act="stop" say="Wait. Who does what?" alt="Three people are about to begin with a child. One says wait. Each says what is theirs to do, and then they begin." />
          <section className="wd-say s5">
            <h2>It took three rounds</h2>
            <p>Speaking clearly to each other stayed hard. First they put good examples into the training. That wasn’t enough.</p>
            <p>So they made a checklist for a time-out: before you begin, you go through who does what and whether everything is there. They tried it out on camera, watched it back and changed it. It took up to six months.</p>
          </section>
          <From>These four: Leiden, 2021 to 2022, after <Source name="Paper 3">“Record, reflect and refine”</Source> (2024). The words are ours. What the people in the drawings hold up or carry is only to show what is meant.</From>

          <figure className="wd-film s6">
            <img src={assetUrl('/videos/session/p131.webp')} alt="Ruben, in the session, tells what he takes from it. A colleague is writing." loading="lazy" width="720" height="405" />
          </figure>
          <section className="wd-say s6">
            <blockquote>
              <p className="wd-big">“For me the key takeaway is the catheter bend. I’ll definitely do that next time, you saw how much easier it made things.”</p>
            </blockquote>
            <p>Ruben, at the end of a session about his own recording. Nobody has to change a protocol for that.</p>
            <From><a href="https://player.vimeo.com/video/1031329353?h=055dbf5101&amp;dnt=1#t=325s" target="_blank" rel="noopener">The session film, from 5:25</a>. The line is its own subtitle.</From>
          </section>

          <section className="wd-say s12 wd-units">
            <h2>And the other units?</h2>
            <dl>
              <div><dt>Vienna</dt><dd>watched together with Leiden, five times. They found nineteen differences, and seven led to something new. Vienna checks sooner with a CO₂ detector whether a breathing tube is in the right place. Leiden now cuts the cord in another way, so that the clamp stays out of the sterile field. The other twelve stayed as they were: Leiden stitches the tube in place, Vienna tapes it. <Source name="Paper 6">The paper</Source></dd></div>
              <div><dt>Melbourne</dt><dd>made a course out of it. The highlights of their recordings became a 45-minute film in the resuscitation training. In 16 days, an estimated 380 people saw it. <Link to={UNITS[3].page}>Their page</Link></dd></div>
              <div><dt>Philadelphia</dt><dd>doesn’t say on its page what changed. It does say that the sessions are very well attended, and get people from different professions talking. <Link to={UNITS[2].page}>Their page</Link></dd></div>
            </dl>
          </section>

          <section className="wd-say s12 wd-unknown">
            <h2>What nobody has measured</h2>
            <p>Whether the babies are better off. The study in Leiden counted what people saw and what they did about it, and says so itself. Whether a change is still there years later isn’t known either.</p>
          </section>
        </article>

        <nav className="wd-on" aria-label="On from here">
          <Link to={`/travelling${addressOf(HERE, 0)}`}><span>Back to</span> the short answer</Link>
          <Link to={`/travelling${addressOf(FIRST, 0)}`}><span>Another question</span> {QUESTIONS[FIRST].question}</Link>
        </nav>
      </div>
    </Acts>
  );
}
