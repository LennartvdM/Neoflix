/**
 * /session — the chair of a video review session prepares it here: consents,
 * what the people in the recording said, which pieces to show, the programme
 * by the clock, and afterwards what came up and who takes it further. One
 * tree for every width; the words are content.js, what follows from what is
 * filled in is plan.js, what comes out of the printer SessionPaper.jsx, and
 * how a worksheet works ../worksheet/.
 */
import React from 'react';
import { useContentVersion } from '../../lib/contentVersion';
import { Choice, Field, Step, Tick, ToCopy } from '../worksheet/parts';
import Worksheet, { useSheet } from '../worksheet/Worksheet';
import { SESSION_CONSENT, SESSION_KINDS, SESSION_PAGE, SESSION_PROGRAMME, SESSION_QUESTIONS, SESSION_STEPS } from './content';
import {
  VIDEO_MAX, addFragment, addPoint, asMinutes, blankPlan, fileName, invitationText, missingConsent, newsText, nextPlan, readPlan, timesFault, videoLength, withTimes, writePlan,
} from './plan.js';
import SessionPaper from './SessionPaper';

const SHEET = { id: 'session', blank: blankPlan, read: readPlan, write: writePlan, fileName };
const step = (id) => SESSION_STEPS.find((s) => s.id === id);

export default function SessionPage({ start, canKeep }) {
  useContentVersion();
  const sheet = useSheet(SHEET, { start, canKeep });
  const { plan, set, setIn, setRow, add, remove } = sheet;
  const missing = missingConsent(plan, SESSION_CONSENT);
  const length = videoLength(plan.fragments);
  const news = newsText(plan, SESSION_KINDS);
  const next = () => {
    const made = nextPlan(plan);
    sheet.replace(made, made.again.length ? 'This is the next session. What was still open is under “Still open from last time”.' : 'This is the next session.');
  };

  return (
    <Worksheet sheet={sheet} words={SESSION_PAGE} paper={SessionPaper}>
      <Step step={step('session')}>
        <Field label="What will you watch?" hint="The procedure, not the patient: “intubation in the delivery room”." value={plan.what} onChange={set('what')} watch />
        <div className="worksheet__row">
          <Field label="Date" type="date" value={plan.date} onChange={set('date')} />
          <Field label="Starts at" type="time" value={plan.start} onChange={set('start')} />
        </div>
        <div className="worksheet__row">
          <Field label="Where, or the link" value={plan.place} onChange={set('place')} />
          <Field label="Who chairs it" value={plan.chair} onChange={set('chair')} />
        </div>
        <Field label="What do you want to learn from it?" hint="Leave it empty for an open discussion." long value={plan.goal} onChange={set('goal')} watch />
        <details className="worksheet__more">
          <summary>Invitation to send round</summary>
          <ToCopy label="Invitation" text={invitationText(SESSION_PAGE.invitation, plan)} />
        </details>
      </Step>

      {plan.again.length > 0 && (
        <section className="worksheet__step" aria-labelledby="step-again">
          <h2 id="step-again">Still open from last time</h2>
          <p className="worksheet__lede">Look at these again when you watch. Tick what is done; the rest goes along to the next session.</p>
          <ul className="worksheet__again">
            {plan.again.map((p) => (
              <li key={p.id}>
                <Tick checked={!!p.closed} onChange={setRow('again', p.id, 'closed')}>
                  {p.text}
                  <small>{[SESSION_KINDS.find((k) => k.id === p.kind)?.title, p.who].filter(Boolean).join(' · ')}</small>
                </Tick>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Step step={step('consent')}>
        <div className="worksheet__ticks">
          {SESSION_CONSENT.map((c) => (
            <Tick key={c.id} checked={plan.agreed[c.id] === true} onChange={setIn('agreed', c.id)}>
              {c.text}
            </Tick>
          ))}
        </div>
        <p className="worksheet__state" data-ready={missing.length === 0 || undefined} role="status">
          {missing.length === 0 ? 'This recording can be shown.' : 'This recording can’t be shown yet. The printed sheet says so too.'}
        </p>
      </Step>

      <Step step={step('preview')}>
        {SESSION_QUESTIONS.map((q) => (
          <Field key={q.id} label={q.text} long value={plan.notes[q.id] || ''} onChange={setIn('notes', q.id)} watch />
        ))}
        <Tick checked={plan.printNotes} onChange={set('printNotes')}>
          Print these notes too, on a page of their own
        </Tick>
      </Step>

      <Step step={step('fragments')}>
        <ol className="worksheet__rows" data-rows="fragments">
          {plan.fragments.map((f, i) => (
            <li key={f.id}>
              <div className="worksheet__row worksheet__row--times">
                <Field label="From" value={f.from} max={12} onChange={setRow('fragments', f.id, 'from')} />
                <Field label="To" value={f.to} max={12} onChange={setRow('fragments', f.id, 'to')} />
                <Field label="What you see" value={f.look} onChange={setRow('fragments', f.id, 'look')} watch />
              </div>
              {timesFault(f) && <p className="worksheet__fault">{timesFault(f)}</p>}
              <Field label="What you’ll ask the group" value={f.ask} onChange={setRow('fragments', f.id, 'ask')} />
              <button type="button" className="worksheet__remove" onClick={remove('fragments', f.id)} aria-label={`Remove piece ${i + 1}`}>
                Remove
              </button>
            </li>
          ))}
        </ol>
        <div className="worksheet__under">
          <button type="button" className="worksheet__button worksheet__button--quiet" data-add="fragments" onClick={add('fragments', addFragment)}>
            Add a piece
          </button>
          {length > 0 && (
            <p role="status" data-long={length > VIDEO_MAX || undefined}>
              {asMinutes(length)} of video
              {length > VIDEO_MAX && `. That is more than ${VIDEO_MAX / 60} minutes, so little time is left to talk.`}
            </p>
          )}
        </div>
      </Step>

      <Step step={step('programme')}>
        <ol className="worksheet__programme">
          {withTimes(SESSION_PROGRAMME, plan.start).map((part) => (
            <li key={part.id}>
              <span>{part.time || `${part.minutes} min`}</span>
              <div>
                <h3>{part.title}</h3>
                <p>{part.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Step>

      <Step step={step('found')}>
        <ol className="worksheet__rows" data-rows="found">
          {plan.found.map((p, i) => (
            <li key={p.id}>
              <Field label="What someone noticed or suggested" long value={p.text} onChange={setRow('found', p.id, 'text')} watch />
              <div className="worksheet__row">
                <Choice label="What kind of point is it?" value={p.kind} onChange={setRow('found', p.id, 'kind')}>
                  <option value="">Choose</option>
                  {SESSION_KINDS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.title}
                    </option>
                  ))}
                </Choice>
                <Choice label="Who is it for?" value={p.staff} onChange={setRow('found', p.id, 'staff')}>
                  <option value="both">Nurses and doctors</option>
                  <option value="nursing">Nurses</option>
                  <option value="medical">Doctors</option>
                </Choice>
              </div>
              {p.kind && <p className="worksheet__what-next">{SESSION_KINDS.find((k) => k.id === p.kind)?.text}</p>}
              <div className="worksheet__row">
                <Field label="Who takes it further" value={p.who} onChange={setRow('found', p.id, 'who')} />
                <Field label="When you look at it again" value={p.when} onChange={setRow('found', p.id, 'when')} />
              </div>
              <button type="button" className="worksheet__remove" onClick={remove('found', p.id)} aria-label={`Remove point ${i + 1}`}>
                Remove
              </button>
            </li>
          ))}
        </ol>
        <div className="worksheet__under">
          <button type="button" className="worksheet__button worksheet__button--quiet" data-add="found" onClick={add('found', addPoint)}>
            Add a point
          </button>
        </div>
        {news && (
          <details className="worksheet__more">
            <summary>Message for the whole team</summary>
            <ToCopy label="Message for the whole team" text={news} />
          </details>
        )}
        {(news || plan.again.length > 0) && (
          <div className="worksheet__next">
            <p>What is still open goes along to the next session, so you can see whether it changed.</p>
            <button type="button" className="worksheet__button" onClick={next}>
              Start the next session
            </button>
          </div>
        )}
      </Step>
    </Worksheet>
  );
}
