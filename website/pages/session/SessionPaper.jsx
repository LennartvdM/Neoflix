/**
 * What comes out of the printer: the chair's sheet, the notes from watching
 * it with the people in it (only when asked for), and the feedback form to
 * copy. It is always in the page, unseen until "See it on paper", so that
 * the browser's own Print gives the same.
 */
import React from 'react';
import { SITE_NAME } from '../../site.config.js';
import { SESSION_CONSENT, SESSION_FEEDBACK, SESSION_KINDS, SESSION_PROGRAMME, SESSION_QUESTIONS, SESSION_RULES } from './content';
import { missingConsent, sayDate, withTimes } from './plan.js';

const STAFF = { both: 'Nurses and doctors', nursing: 'Nurses', medical: 'Doctors' };
const ROOM = 4; // rows on the sheet to write what comes up

const Lines = ({ n }) => Array.from({ length: n }, (_, i) => <span key={i} className="worksheet-paper__line" />);

export default function SessionPaper({ plan }) {
  const missing = missingConsent(plan, SESSION_CONSENT);
  const facts = [
    ['Date', [sayDate(plan.date), plan.start].filter(Boolean).join(', ')],
    ['Where', plan.place],
    ['Chair', plan.chair],
  ];
  const pieces = plan.fragments.filter((f) => f.from || f.to || f.look || f.ask);
  const again = plan.again.filter((p) => !p.closed);
  const found = plan.found.filter((p) => p.text.trim());
  const notes = SESSION_QUESTIONS.filter((q) => plan.notes[q.id]?.trim());

  return (
    <>
      <section className="worksheet-paper__sheet" aria-label="The chair’s sheet">
        <h2>{plan.what.trim() || 'Video review session'}</h2>
        <dl className="worksheet-paper__facts">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value || <span className="worksheet-paper__line" />}</dd>
            </div>
          ))}
        </dl>
        {plan.goal.trim() && <p className="worksheet-paper__goal">What we want to learn: {plan.goal.trim()}</p>}
        {missing.length > 0 && (
          <div className="worksheet-paper__stop">
            <h3>Don’t show the recording before this is ticked</h3>
            <ul>
              {missing.map((c) => (
                <li key={c.id}>{c.text}</li>
              ))}
            </ul>
          </div>
        )}
        <ol className="worksheet-paper__programme">
          {withTimes(SESSION_PROGRAMME, plan.start).map((part) => (
            <li key={part.id}>
              <span>{part.time || `${part.minutes} min`}</span>
              <div>
                <h3>{part.title}</h3>
                <p>{part.text}</p>
                {part.id === 'open' && (
                  <ul>
                    {SESSION_RULES.map((r) => (
                      <li key={r.id}>{r.text}</li>
                    ))}
                  </ul>
                )}
                {part.id === 'watch' && again.length > 0 && (
                  <>
                    <h4>Still open from last time</h4>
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
                        <th>Piece</th>
                        <th>What you see</th>
                        <th>Ask the group</th>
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
        <h3>What came up</h3>
        <table className="worksheet-paper__found">
          <thead>
            <tr>
              <th>Point</th>
              <th>Kind</th>
              <th>For</th>
              <th>Who takes it further</th>
              <th>Look again</th>
            </tr>
          </thead>
          <tbody>
            {found.map((p) => (
              <tr key={p.id}>
                <td>{p.text}</td>
                <td>{SESSION_KINDS.find((k) => k.id === p.kind)?.title}</td>
                <td>{STAFF[p.staff]}</td>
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
        <p className="worksheet-paper__small">Kinds: {SESSION_KINDS.map((k) => k.title.toLowerCase()).join(', ')}.</p>
      </section>

      {plan.printNotes && notes.length > 0 && (
        <section className="worksheet-paper__sheet" aria-label="Notes from watching it first">
          <h2>Notes from watching it first</h2>
          <p>For the chair only.</p>
          {notes.map((q) => (
            <div key={q.id} className="worksheet-paper__note">
              <h3>{q.text}</h3>
              <p>{plan.notes[q.id]}</p>
            </div>
          ))}
        </section>
      )}

      <section className="worksheet-paper__sheet" aria-label="The feedback form">
        <h2>How was this session?</h2>
        <p>You don’t have to put your name on this. Hand it in before you leave.</p>
        {SESSION_FEEDBACK.map((q) => (
          <div key={q.id} className="worksheet-paper__question">
            <h3>{q.text}</h3>
            {q.kind === 'role' && (
              <p className="worksheet-paper__options">
                {['Nurse', 'Doctor', 'Other'].map((x) => (
                  <span key={x}>
                    <i /> {x}
                  </span>
                ))}
              </p>
            )}
            {q.kind === 'scale' && (
              <p className="worksheet-paper__options">
                <small>Disagree</small>
                {[1, 2, 3, 4, 5].map((x) => (
                  <span key={x}>
                    <i /> {x}
                  </span>
                ))}
                <small>Agree</small>
              </p>
            )}
            {q.kind === 'open' && <Lines n={4} />}
          </div>
        ))}
        <p className="worksheet-paper__small">From the {SITE_NAME} toolbox.</p>
      </section>
    </>
  );
}
