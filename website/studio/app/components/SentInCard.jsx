/** One thing a visitor sent in, with what an editor can do with it (views/SentIn.jsx). */
import React from 'react';
import { Check, Forward, Mail, PenLine, Trash2, TriangleAlert } from 'lucide-react';
import { bylineOf, inWords, worries } from '../../../shared/contributions.js';
import { mailto } from '../../core/writeBack.js';
import { STUDIO } from '../config.js';
import { Button } from './ui.jsx';

const day = (d) => (d ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`)) : null);

/** state: 'waiting', 'here' (in the version she is looking at) or 'elsewhere' (someone put it in another change). Without `pageName` its page is switched off: it can only be answered or turned down. `about` is for an answer: the title of what it answers, or null when that is no longer on the page. `subject`: the name of the subject they chose. `passing`: for a kind that is passed on, { to, href } of the message to whoever it is for, or null without their address. */
export default function SentInCard({ kind, sent, state, pageName, about, subject, editHref, disabled, onPut, onTurnDown, passing, onPassed }) {
  const { item, email, on, taken } = sent;
  const gone = !!kind.answers && !about;
  const found = worries(kind, item);
  const byline = bylineOf(kind, item);
  const One = kind.one[0].toUpperCase() + kind.one.slice(1);
  return (
    <article className="st-card-panel st-sent-card">
      <header>
        <h2>{!kind.answers ? item[kind.title] : gone ? One : `${One} ${kind.passedOn ? 'about' : 'to'} “${about}”`}</h2>
        <p>
          {[subject && `About “${subject}”`, ...byline, `sent on ${day(on)}`].filter(Boolean).join(' · ')}
        </p>
      </header>
      {kind.fields
        .filter((f) => f.show && item[f.at])
        .map((f) => (
          <section key={f.at}>
            <h3>{f.show}</h3>
            <p>{item[f.at]}</p>
          </section>
        ))}
      {found.length > 0 && state !== 'here' && (
        <p className="st-sent-worry">
          <TriangleAlert size={15} /> There is {inWords(found)} in the text. Check that it can’t point to a patient or a colleague.
        </p>
      )}
      <footer>
        {state === 'here' && pageName ? (
          <>
            <span className="st-sent-state">
              <Check size={15} /> On {pageName}, in this change. Not live yet.
            </span>
            <a className="st-btn" href={editHref}>
              <PenLine size={14} /> Read it over on {pageName}
            </a>
          </>
        ) : (
          <>
            {state === 'elsewhere' && <span className="st-sent-state">{taken.by || 'Someone'} put this in another change{taken.on && ` on ${day(taken.on)}`}.</span>}
            {!pageName && <span className="st-sent-state">{kind.answers && !kind.passedOn ? 'Answers are' : 'Its page is'} switched off{!kind.passedOn && ', so it can’t go on the site'}.</span>}
            {pageName && gone && <span className="st-sent-state">What it answers is no longer on {pageName}.</span>}
            {kind.passedOn && !gone && !passing && <span className="st-sent-state">There is no address any more of who it is for.</span>}
            {passing && (
              <>
                <a className="st-btn" data-variant="primary" href={passing.href} title={passing.to}>
                  <Forward size={14} /> Pass it on
                </a>
                <Button icon={Check} onClick={onPassed}>
                  I’ve passed it on
                </Button>
              </>
            )}
            {pageName && !gone && !kind.passedOn && <Button variant={state === 'waiting' ? 'primary' : undefined} icon={Check} disabled={disabled} onClick={onPut}>
              Put it on {pageName}
            </Button>}
            {email && (
              <a className="st-btn" href={mailto(email, { subject: `Your ${kind.one} for ${STUDIO.siteName}` })} title={email}>
                <Mail size={14} /> Write to them
              </a>
            )}
            <Button variant="ghost" icon={Trash2} onClick={onTurnDown}>
              Turn down
            </Button>
          </>
        )}
      </footer>
    </article>
  );
}
