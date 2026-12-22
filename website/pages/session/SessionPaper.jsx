/**
 * What comes out of the printer: the chair's sheet, the notes from watching
 * it with the people in it (only when asked for), and the feedback form to
 * copy. It is always in the page, unseen until "See it on paper", so that
 * the browser's own Print gives the same.
 */
import React from 'react';
import { SESSION_CONSENT, SESSION_FEEDBACK, SESSION_KINDS, SESSION_LABELS, SESSION_PROGRAMME, SESSION_QUESTIONS, SESSION_RULES, SESSION_STEPS } from './content';
import { inLang, labelsIn } from '../worksheet/lang.js';
import { missingConsent, sayDate, withTimes } from './plan.js';

const ROOM = 4; // rows on the sheet to write what comes up

const Lines = ({ n }) => Array.from({ length: n }, (_, i) => <span key={i} className="worksheet-paper__line" />);

export default function SessionPaper({ plan }) {
  const { lang } = plan;
  const t = labelsIn(SESSION_LABELS, lang);
  const kinds = inLang(SESSION_KINDS, lang);
  const missing = missingConsent(plan, inLang(SESSION_CONSENT, lang));
  const facts = [
    [t.date, [sayDate(plan.date, lang), plan.start].filter(Boolean).join(', ')],
    [t.where, plan.place],
    [t.chairShort, plan.chair],
  ];
  const pieces = plan.fragments.filter((f) => f.from || f.to || f.look || f.ask);
  const again = plan.again.filter((p) => !p.closed);
  const found = plan.found.filter((p) => p.text.trim());
  const notes = inLang(SESSION_QUESTIONS, lang).filter((q) => plan.notes[q.id]?.trim());

  return (
    <>
      <section className="worksheet-paper__sheet" aria-label={t.sheet}>
        <h2>{plan.what.trim() || t.sheet}</h2>
        <dl className="worksheet-paper__facts">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value || <span className="worksheet-paper__line" />}</dd>
            </div>
          ))}
        </dl>
        {plan.goal.trim() && <p className="worksheet-paper__goal">{t.toLearn} {plan.goal.trim()}</p>}
        {missing.length > 0 && (
          <div className="worksheet-paper__stop">
            <h3>{t.stop}</h3>
            <ul>
              {missing.map((c) => (
                <li key={c.id}>{c.text}</li>
              ))}
            </ul>
          </div>
        )}
        <ol className="worksheet-paper__programme">
          {withTimes(inLang(SESSION_PROGRAMME, lang), plan.start).map((part) => (
            <li key={part.id}>
              <span>{part.time || `${part.minutes} min`}</span>
              <div>
                <h3>{part.title}</h3>
                <p>{part.text}</p>
                {part.id === 'open' && (
                  <ul>
                    {inLang(SESSION_RULES, lang).map((r) => (
                      <li key={r.id}>{r.text}</li>
                    ))}
                  </ul>
                )}
                {part.id === 'watch' && again.length > 0 && (
                  <>
                    <h4>{t.again}</h4>
                    <ul>
                      {again.map((p) => (
                        <li key={p.id}>{p.text}</li>
                      ))}
                    </ul>
                  </>
                )}
                {part.id === 'watch' && pieces.length > 0 && (
                  <table>
                    <thead>
                      <tr>
                        <th>{t.piece}</th>
                        <th>{t.look}</th>
                        <th>{t.askShort}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pieces.map((f) => (
                        <tr key={f.id}>
                          <td>{[f.from.trim(), f.to.trim()].filter(Boolean).join(' – ')}</td>
                          <td>{f.look}</td>
                          <td>{f.ask}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </li>
          ))}
        </ol>
        <h3>{inLang(SESSION_STEPS, lang).find((s) => s.id === 'found')?.title}</h3>
        <table className="worksheet-paper__found">
          <thead>
            <tr>
              <th>{t.point}</th>
              <th>{t.kindShort}</th>
              <th>{t.forShort}</th>
              <th>{t.who}</th>
              <th>{t.whenShort}</th>
            </tr>
          </thead>
          <tbody>
            {found.map((p) => (
              <tr key={p.id}>
                <td>{p.text}</td>
                <td>{kinds.find((k) => k.id === p.kind)?.title}</td>
                <td>{t[p.staff]}</td>
                <td>{p.who}</td>
                <td>{p.when}</td>
              </tr>
            ))}
            {Array.from({ length: Math.max(0, ROOM - found.length) }, (_, i) => (
              <tr key={`room${i}`} className="worksheet-paper__room">
                <td />
                <td />
                <td />
                <td />
                <td />
              </tr>
            ))}
          </tbody>
        </table>
        <p className="worksheet-paper__small">{t.kinds} {kinds.map((k) => k.title.toLowerCase()).join(', ')}.</p>
      </section>

      {plan.printNotes && notes.length > 0 && (
        <section className="worksheet-paper__sheet" aria-label={t.notes}>
          <h2>{t.notes}</h2>
          <p>{t.notesFor}</p>
          {notes.map((q) => (
            <div key={q.id} className="worksheet-paper__note">
              <h3>{q.text}</h3>
              <p>{plan.notes[q.id]}</p>
            </div>
          ))}
        </section>
      )}

      <section className="worksheet-paper__sheet" aria-label={t.form}>
        <h2>{t.form}</h2>
        <p>{t.formText}</p>
        {inLang(SESSION_FEEDBACK, lang).map((q) => (
          <div key={q.id} className="worksheet-paper__question">
            <h3>{q.text}</h3>
            {q.kind === 'role' && (
              <p className="worksheet-paper__options">
                {[t.nurse, t.doctor, t.other].map((x) => (
                  <span key={x}>
                    <i /> {x}
                  </span>
                ))}
              </p>
            )}
            {q.kind === 'scale' && (
              <p className="worksheet-paper__options">
                <small>{t.disagree}</small>
                {[1, 2, 3, 4, 5].map((x) => (
                  <span key={x}>
                    <i /> {x}
                  </span>
                ))}
                <small>{t.agree}</small>
              </p>
            )}
            {q.kind === 'open' && <Lines n={4} />}
          </div>
        ))}
        <p className="worksheet-paper__small">{t.source}</p>
      </section>
    </>
  );
}
