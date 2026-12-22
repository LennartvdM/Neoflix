/** What comes out of the printer: a page for management, and one for the privacy officer. */
import React from 'react';
import { SITE_NAME } from '../../site.config.js';
import { PROPOSAL_PEOPLE, PROPOSAL_PLACES, PROPOSAL_PLAN, PROPOSAL_PRIVACY, PROPOSAL_TEXT } from './content';
import { answered, hours, open, sayHours } from './plan.js';

const HEADS = { record: 'What we want to record', learn: 'What we hope to learn', trial: 'The trial', worked: 'How we will know that it worked', equipment: 'What we need' };

export default function ProposalPaper({ plan }) {
  const { unit, lead } = plan.plan;
  const said = PROPOSAL_PLAN.filter((q) => HEADS[q.id]);
  const takes = hours(plan);
  const toDecide = open(plan.privacy, PROPOSAL_PRIVACY);
  return (
    <>
      <section className="worksheet-paper__sheet" aria-label="The proposal">
        <h2>Learning from recordings of our own care</h2>
        <dl className="worksheet-paper__facts">
          <div>
            <dt>Unit</dt>
            <dd>{unit?.trim() || <span className="worksheet-paper__line" />}</dd>
          </div>
          <div>
            <dt>Led by</dt>
            <dd>{lead?.trim() || <span className="worksheet-paper__line" />}</dd>
          </div>
        </dl>
        <p className="worksheet-paper__goal">{PROPOSAL_TEXT.about}</p>
        {said.map((q) => (
          <div key={q.id} className="worksheet-paper__note">
            <h3>{HEADS[q.id]}</h3>
            <p>{plan.plan[q.id]?.trim() || 'Still to decide.'}</p>
          </div>
        ))}
        <div className="worksheet-paper__note">
          <h3>The time it takes</h3>
          <p>{takes ? sayHours(takes) : 'Still to decide: how many sessions a month, and with how many people.'}</p>
        </div>
        <div className="worksheet-paper__note">
          <h3>What is known about it</h3>
          <p>{PROPOSAL_TEXT.evidence}</p>
          <p className="worksheet-paper__small">{PROPOSAL_TEXT.source}</p>
        </div>
        <div className="worksheet-paper__note">
          <h3>Who we ask to agree</h3>
          <table className="worksheet-paper__who">
            <thead>
              <tr>
                <th>Who</th>
                <th>Our question</th>
                <th>Agreed</th>
              </tr>
            </thead>
            <tbody>
              {PROPOSAL_PEOPLE.map((p) => (
                <tr key={p.id}>
                  <td>{p.who}</td>
                  <td>{p.ask}</td>
                  <td>{plan.yes[p.id] ? 'Yes' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="worksheet-paper__sheet" aria-label="For the privacy officer">
        <h2>For the privacy officer</h2>
        {answered(plan.privacy, PROPOSAL_PRIVACY).map((q) => (
          <div key={q.id} className="worksheet-paper__note">
            <h3>{q.ask}</h3>
            <p>{plan.privacy[q.id]}</p>
          </div>
        ))}
        {toDecide.length > 0 && (
          <div className="worksheet-paper__stop">
            <h3>To decide together before we start</h3>
            <ul>
              {toDecide.map((q) => (
                <li key={q.id}>{q.ask}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="worksheet-paper__sheet" aria-label="How others arranged it">
        <h2>How four places with experience arranged it</h2>
        <table className="worksheet-paper__others">
          <thead>
            <tr>
              <th />
              {PROPOSAL_PLACES.map((p) => (
                <th key={p.id}>{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PROPOSAL_PRIVACY.filter((q) => PROPOSAL_PLACES.some((p) => q[p.id])).map((q) => (
              <tr key={q.id}>
                <th scope="row">{q.short}</th>
                {PROPOSAL_PLACES.map((p) => (
                  <td key={p.id}>{q[p.id] || 'Not described'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="worksheet-paper__small">From the {SITE_NAME} toolbox, where these units describe their own way of working. Rules differ per country, and may have changed since.</p>
      </section>
    </>
  );
}
