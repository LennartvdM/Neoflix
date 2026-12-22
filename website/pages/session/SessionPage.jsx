/**
 * /session — the chair of a video review session prepares it here: consents,
 * what the people in the recording said, which pieces to show, the programme
 * by the clock, and afterwards what came up and who takes it further. One
 * tree for every width; the words are content.js, what follows from what is
 * filled in is plan.js, and what comes out of the printer SessionPaper.jsx.
 *
 * What is filled in stays in the tab: no server, no browser storage (hospital
 * computers are shared). `kept` only lets it survive a look at another page
 * of the site. Someone who wants to keep it saves a file.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { useContentVersion } from '../../lib/contentVersion';
import { inWords, worries } from '../../shared/contributions.js';
import { SESSION_CONSENT, SESSION_KINDS, SESSION_PAGE, SESSION_PROGRAMME, SESSION_QUESTIONS, SESSION_STEPS } from './content';
import {
  VIDEO_MAX, addFragment, addPoint, asMinutes, blankPlan, fileName, invitationText, missingConsent, newsText, nextPlan, readPlan, timesFault, videoLength, withTimes, writePlan,
} from './plan.js';
import SessionPaper from './SessionPaper';
import './session.css';

let kept = null; // { plan, saved }: what was filled in, while the tab is open

const FREE = { fields: [{ at: 'text' }] }; // worries() reads fields

/** One question: its label, what it needs, and what might point to a patient. */
function Field({ label, hint, value, onChange, long, type = 'text', max = 200, watch, fault, className = '' }) {
  const id = useId();
  const doubt = watch ? worries(FREE, { text: value }) : [];
  const said = [hint && `${id}-h`, doubt.length && `${id}-d`, fault && `${id}-f`].filter(Boolean).join(' ') || undefined;
  const Box = long ? 'textarea' : 'input';
  return (
    <div className={`session__field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}-h`}>{hint}</p>}
      <Box id={id} {...(long ? { rows: 2 } : { type })} value={value} maxLength={type === 'text' ? (long ? 3000 : max) : undefined} autoComplete="off" aria-describedby={said} aria-invalid={fault ? true : undefined} onChange={(e) => onChange(e.target.value)} />
      {fault && <p id={`${id}-f`} className="session__fault">{fault}</p>}
      {doubt.length > 0 && <p id={`${id}-d`} className="session__doubt">There is {inWords(doubt)} in this. Could it point to a patient?</p>}
    </div>
  );
}

function Tick({ checked, onChange, children }) {
  return (
    <label className="session__tick">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

function Choice({ label, value, onChange, children }) {
  const id = useId();
  return (
    <div className="session__field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}

/** A text to take along: it can be changed after it is pasted, not here. */
function ToCopy({ label, text }) {
  const [said, setSaid] = useState('');
  const box = useRef(null);
  useEffect(() => setSaid(''), [text]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Copied');
    } catch {
      box.current?.select();
      setSaid('Selected. Copy it with Ctrl or ⌘ and C.');
    }
  };
  return (
    <div className="session__copy">
      <textarea ref={box} readOnly value={text} aria-label={label} rows={text.split('\n').length + 2} />
      <p>
        <button type="button" className="session__button session__button--quiet" onClick={copy}>
          Copy the text
        </button>
        <span role="status">{said}</span>
      </p>
    </div>
  );
}

function Step({ id, children }) {
  const step = SESSION_STEPS.find((s) => s.id === id);
  return (
    <section className="session__step" aria-labelledby={`session-${id}`}>
      <h2 id={`session-${id}`}>{step?.title}</h2>
      {step?.text && <p className="session__lede">{step.text}</p>}
      {children}
    </section>
  );
}

/** `start` and `canKeep` are for a page that shows how it works where nothing can be printed or saved. */
export default function SessionPage({ start, canKeep = true }) {
  useContentVersion();
  const [plan, setPlan] = useState(() => start || kept?.plan || blankPlan());
  const [saved, setSaved] = useState(() => (start ? start : kept ? kept.saved : plan)); // the plan as it is in a file, or as it began
  const [paper, setPaper] = useState(false);
  const [said, setSaid] = useState('');
  const page = useRef(null);
  const picker = useRef(null);
  const fresh = useRef(null); // the list that just got a row: its first field gets the cursor
  const changed = plan !== saved;

  useEffect(() => {
    if (!start) kept = { plan, saved };
  }, [plan, saved, start]);

  useEffect(() => {
    if (!changed || !canKeep) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [changed, canKeep]);

  useEffect(() => {
    if (!fresh.current) return;
    page.current?.querySelector(`[data-rows="${fresh.current}"] > li:last-child :is(input, textarea)`)?.focus();
    fresh.current = null;
  }, [plan]);

  const set = (at) => (value) => setPlan((p) => ({ ...p, [at]: value }));
  const setIn = (at, key) => (value) => setPlan((p) => ({ ...p, [at]: { ...p[at], [key]: value } }));
  const setRow = (at, id, key) => (value) => setPlan((p) => ({ ...p, [at]: p[at].map((r) => (r.id === id ? { ...r, [key]: value } : r)) }));
  const add = (at, make) => () => {
    fresh.current = at;
    setPlan(make);
  };
  const remove = (at, id) => () => {
    setPlan((p) => ({ ...p, [at]: p[at].filter((r) => r.id !== id) }));
    page.current?.querySelector(`[data-add="${at}"]`)?.focus();
  };

  const missing = missingConsent(plan, SESSION_CONSENT);
  const length = videoLength(plan.fragments);
  const news = newsText(plan, SESSION_KINDS);
  const top = () => page.current?.scrollTo({ top: 0 });

  const see = (on) => {
    setPaper(on);
    requestAnimationFrame(() => {
      top();
      page.current?.querySelector('h1, h2')?.focus({ preventScroll: true });
    });
  };
  const save = () => {
    const url = URL.createObjectURL(new Blob([writePlan(plan)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: fileName(plan) });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setSaved(plan);
    setSaid(`Saved as ${fileName(plan)}, where your browser puts downloads.`);
  };
  const sure = () => !changed || window.confirm('What you filled in isn’t saved to a file. Replace it?');
  const open = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const read = file.size < 500_000 ? readPlan(await file.text()) : null;
    if (!read) return setSaid('That isn’t a file that was saved here.');
    if (!sure()) return undefined;
    setPlan(read);
    setSaved(read);
    return setSaid(`Opened ${file.name}.`);
  };
  const next = () => {
    if (canKeep && !sure()) return;
    const made = nextPlan(plan);
    setPlan(made);
    setSaved(made);
    setSaid(made.again.length ? 'This is the next session. What was still open is under “Still open from last time”.' : 'This is the next session.');
    requestAnimationFrame(top);
  };

  const buttons = (
    <div className="session__buttons">
      <button type="button" className="session__button" onClick={() => see(!paper)}>
        {paper ? 'Back to filling in' : 'See it on paper'}
      </button>
      {canKeep && (
        <>
          <button type="button" className="session__button session__button--quiet" onClick={() => window.print()}>
            Print
          </button>
          <button type="button" className="session__button session__button--quiet" onClick={save}>
            Save to a file
          </button>
          {!paper && (
            <button type="button" className="session__button session__button--quiet" onClick={() => picker.current?.click()}>
              Open a file
            </button>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="session" ref={page} data-paper={paper || undefined}>
      <div className="session__inner">
        <header className="session__head">
          <h1 tabIndex={-1}>{SESSION_PAGE.heading}</h1>
          {!paper && <p>{SESSION_PAGE.lede}</p>}
          {!paper && <p className="session__private">{SESSION_PAGE.private}</p>}
          {buttons}
          <p className="session__said" role="status">
            {said}
          </p>
          <input ref={picker} type="file" accept=".json,application/json" hidden onChange={open} />
        </header>

        {!paper && (
          <div className="session__form">
            <Step id="session">
              <Field label="What will you watch?" hint="The procedure, not the patient: “intubation in the delivery room”." value={plan.what} onChange={set('what')} watch />
              <div className="session__row">
                <Field label="Date" type="date" value={plan.date} onChange={set('date')} />
                <Field label="Starts at" type="time" value={plan.start} onChange={set('start')} />
              </div>
              <div className="session__row">
                <Field label="Where, or the link" value={plan.place} onChange={set('place')} />
                <Field label="Who chairs it" value={plan.chair} onChange={set('chair')} />
              </div>
              <Field label="What do you want to learn from it?" hint="Leave it empty for an open discussion." long value={plan.goal} onChange={set('goal')} watch />
              <details className="session__more">
                <summary>Invitation to send round</summary>
                <ToCopy label="Invitation" text={invitationText(SESSION_PAGE.invitation, plan)} />
              </details>
            </Step>

            {plan.again.length > 0 && (
              <section className="session__step" aria-labelledby="session-again">
                <h2 id="session-again">Still open from last time</h2>
                <p className="session__lede">Look at these again when you watch. Tick what is done; the rest goes along to the next session.</p>
                <ul className="session__again">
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

            <Step id="consent">
              <div className="session__ticks">
                {SESSION_CONSENT.map((c) => (
                  <Tick key={c.id} checked={plan.agreed[c.id] === true} onChange={setIn('agreed', c.id)}>
                    {c.text}
                  </Tick>
                ))}
              </div>
              <p className="session__state" data-ready={missing.length === 0 || undefined} role="status">
                {missing.length === 0 ? 'This recording can be shown.' : 'This recording can’t be shown yet. The printed sheet says so too.'}
              </p>
            </Step>

            <Step id="preview">
              {SESSION_QUESTIONS.map((q) => (
                <Field key={q.id} label={q.text} long value={plan.notes[q.id] || ''} onChange={setIn('notes', q.id)} watch />
              ))}
              <Tick checked={plan.printNotes} onChange={set('printNotes')}>
                Print these notes too, on a page of their own
              </Tick>
            </Step>

            <Step id="fragments">
              <ol className="session__rows" data-rows="fragments">
                {plan.fragments.map((f, i) => (
                  <li key={f.id}>
                    <div className="session__row session__row--times">
                      <Field label="From" value={f.from} max={12} onChange={setRow('fragments', f.id, 'from')} />
                      <Field label="To" value={f.to} max={12} onChange={setRow('fragments', f.id, 'to')} />
                      <Field label="What you see" value={f.look} onChange={setRow('fragments', f.id, 'look')} watch />
                    </div>
                    {timesFault(f) && <p className="session__fault">{timesFault(f)}</p>}
                    <Field label="What you’ll ask the group" value={f.ask} onChange={setRow('fragments', f.id, 'ask')} />
                    <button type="button" className="session__remove" onClick={remove('fragments', f.id)} aria-label={`Remove piece ${i + 1}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ol>
              <div className="session__under">
                <button type="button" className="session__button session__button--quiet" data-add="fragments" onClick={add('fragments', addFragment)}>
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

            <Step id="programme">
              <ol className="session__programme">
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

            <Step id="found">
              <ol className="session__rows" data-rows="found">
                {plan.found.map((p, i) => (
                  <li key={p.id}>
                    <Field label="What someone noticed or suggested" long value={p.text} onChange={setRow('found', p.id, 'text')} watch />
                    <div className="session__row">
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
                    {p.kind && <p className="session__what-next">{SESSION_KINDS.find((k) => k.id === p.kind)?.text}</p>}
                    <div className="session__row">
                      <Field label="Who takes it further" value={p.who} onChange={setRow('found', p.id, 'who')} />
                      <Field label="When you look at it again" value={p.when} onChange={setRow('found', p.id, 'when')} />
                    </div>
                    <button type="button" className="session__remove" onClick={remove('found', p.id)} aria-label={`Remove point ${i + 1}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ol>
              <div className="session__under">
                <button type="button" className="session__button session__button--quiet" data-add="found" onClick={add('found', addPoint)}>
                  Add a point
                </button>
              </div>
              {news && (
                <details className="session__more">
                  <summary>Message for the whole team</summary>
                  <ToCopy label="Message for the whole team" text={news} />
                </details>
              )}
              {(news || plan.again.length > 0) && (
                <div className="session__next">
                  <p>What is still open goes along to the next session, so you can see whether it changed.</p>
                  <button type="button" className="session__button" onClick={next}>
                    Start the next session
                  </button>
                </div>
              )}
            </Step>
          </div>
        )}
        <SessionPaper plan={plan} />
      </div>
    </div>
  );
}
