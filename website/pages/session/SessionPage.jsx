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
import { SESSION_CONSENT, SESSION_KINDS, SESSION_LABELS, SESSION_PAGE, SESSION_PROGRAMME, SESSION_QUESTIONS, SESSION_STEPS } from './content';
import {
  VIDEO_MAX, addFragment, addPoint, asMinutes, blankPlan, fileName, inLang, invitationText, labelsIn, missingConsent, newsText, nextPlan, readPlan, timesFault, videoLength, withTimes, writePlan,
} from './plan.js';
import SessionPaper from './SessionPaper';

/** /session?lang=nl opens in Dutch: for a link or a QR code on the ward. */
const blank = () => ({ ...blankPlan(), lang: new URLSearchParams(window.location.search).get('lang') === 'nl' ? 'nl' : 'en' });
const SHEET = { id: 'session', blank, read: readPlan, write: writePlan, fileName };
const LANGS = { en: 'English', nl: 'Nederlands' };

export default function SessionPage({ start, canKeep }) {
  useContentVersion();
  const sheet = useSheet(SHEET, { start, canKeep });
  const { plan, set, setIn, setRow, add, remove } = sheet;
  const { lang } = plan;
  const t = labelsIn(SESSION_LABELS, lang);
  const page = inLang(SESSION_PAGE, lang);
  const kinds = inLang(SESSION_KINDS, lang);
  const step = (id) => inLang(SESSION_STEPS, lang).find((s) => s.id === id);
  const missing = missingConsent(plan, SESSION_CONSENT);
  const length = videoLength(plan.fragments);
  const news = newsText(plan, kinds, t);
  const next = () => {
    const made = nextPlan(plan);
    sheet.replace(made, [t.isNext, made.again.length > 0 && t.isNextOpen].filter(Boolean).join(' '));
  };

  return (
    <Worksheet sheet={sheet} words={page} langs={LANGS} paper={SessionPaper}>
      <Step step={step('session')}>
        <Field label={t.what} hint={t.whatHint} value={plan.what} onChange={set('what')} watch />
        <div className="worksheet__row">
          <Field label={t.date} type="date" value={plan.date} onChange={set('date')} />
          <Field label={t.start} type="time" value={plan.start} onChange={set('start')} />
        </div>
        <div className="worksheet__row">
          <Field label={t.place} value={plan.place} onChange={set('place')} />
          <Field label={t.chair} value={plan.chair} onChange={set('chair')} />
        </div>
        <Field label={t.goal} hint={t.goalHint} long value={plan.goal} onChange={set('goal')} watch />
        <details className="worksheet__more">
          <summary>{t.invite}</summary>
          <ToCopy label={t.invite} text={invitationText(page.invitation, plan)} />
        </details>
      </Step>

      {plan.again.length > 0 && (
        <section className="worksheet__step" aria-labelledby="step-again">
          <h2 id="step-again">{t.again}</h2>
          <p className="worksheet__lede">{t.againText}</p>
          <ul className="worksheet__again">
            {plan.again.map((p) => (
              <li key={p.id}>
                <Tick checked={!!p.closed} onChange={setRow('again', p.id, 'closed')}>
                  {p.text}
                  <small>{[kinds.find((k) => k.id === p.kind)?.title, p.who].filter(Boolean).join(' · ')}</small>
                </Tick>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Step step={step('consent')}>
        <div className="worksheet__ticks">
          {inLang(SESSION_CONSENT, lang).map((c) => (
            <Tick key={c.id} checked={plan.agreed[c.id] === true} onChange={setIn('agreed', c.id)}>
              {c.text}
            </Tick>
          ))}
        </div>
        <p className="worksheet__state" data-ready={missing.length === 0 || undefined} role="status">
          {missing.length === 0 ? t.canShow : t.cantShow}
        </p>
      </Step>

      <Step step={step('preview')}>
        {inLang(SESSION_QUESTIONS, lang).map((q) => (
          <Field key={q.id} label={q.text} long value={plan.notes[q.id] || ''} onChange={setIn('notes', q.id)} watch />
        ))}
        <Tick checked={plan.printNotes} onChange={set('printNotes')}>
          {t.printNotes}
        </Tick>
      </Step>

      <Step step={step('fragments')}>
        <ol className="worksheet__rows" data-rows="fragments">
          {plan.fragments.map((f, i) => (
            <li key={f.id}>
              <div className="worksheet__row worksheet__row--times">
                <Field label={t.from} value={f.from} max={12} onChange={setRow('fragments', f.id, 'from')} />
                <Field label={t.to} value={f.to} max={12} onChange={setRow('fragments', f.id, 'to')} />
                <Field label={t.look} value={f.look} onChange={setRow('fragments', f.id, 'look')} watch />
              </div>
              {timesFault(f) && <p className="worksheet__fault">{t[timesFault(f)]}</p>}
              <Field label={t.ask} value={f.ask} onChange={setRow('fragments', f.id, 'ask')} />
              <button type="button" className="worksheet__remove" onClick={remove('fragments', f.id)} aria-label={`${t.remove}: ${t.piece.toLowerCase()} ${i + 1}`}>
                {t.remove}
              </button>
            </li>
          ))}
        </ol>
        <div className="worksheet__under">
          <button type="button" className="worksheet__button worksheet__button--quiet" data-add="fragments" onClick={add('fragments', addFragment)}>
            {t.addPiece}
          </button>
          {length > 0 && (
            <p role="status" data-long={length > VIDEO_MAX || undefined}>
              {t.ofVideo.replace('{time}', asMinutes(length))}
              {length > VIDEO_MAX && `. ${t.tooLong}`}
            </p>
          )}
        </div>
      </Step>

      <Step step={step('programme')}>
        <ol className="worksheet__programme">
          {withTimes(inLang(SESSION_PROGRAMME, lang), plan.start).map((part) => (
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
              <Field label={t.noticed} long value={p.text} onChange={setRow('found', p.id, 'text')} watch />
              <div className="worksheet__row">
                <Choice label={t.kind} value={p.kind} onChange={setRow('found', p.id, 'kind')}>
                  <option value="">{t.choose}</option>
                  {kinds.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.title}
                    </option>
                  ))}
                </Choice>
                <Choice label={t.forWhom} value={p.staff} onChange={setRow('found', p.id, 'staff')}>
                  <option value="both">{t.both}</option>
                  <option value="nursing">{t.nursing}</option>
                  <option value="medical">{t.medical}</option>
                </Choice>
              </div>
              {p.kind && <p className="worksheet__what-next">{kinds.find((k) => k.id === p.kind)?.text}</p>}
              <div className="worksheet__row">
                <Field label={t.who} value={p.who} onChange={setRow('found', p.id, 'who')} />
                <Field label={t.when} value={p.when} onChange={setRow('found', p.id, 'when')} />
              </div>
              <button type="button" className="worksheet__remove" onClick={remove('found', p.id)} aria-label={`${t.remove}: ${t.point.toLowerCase()} ${i + 1}`}>
                {t.remove}
              </button>
            </li>
          ))}
        </ol>
        <div className="worksheet__under">
          <button type="button" className="worksheet__button worksheet__button--quiet" data-add="found" onClick={add('found', addPoint)}>
            {t.addPoint}
          </button>
        </div>
        {news && (
          <details className="worksheet__more">
            <summary>{t.news}</summary>
            <ToCopy label={t.news} text={news} />
          </details>
        )}
        {(news || plan.again.length > 0) && (
          <div className="worksheet__next">
            <p>{t.nextText}</p>
            <button type="button" className="worksheet__button" onClick={next}>
              {t.next}
            </button>
          </div>
        )}
      </Step>
    </Worksheet>
  );
}
