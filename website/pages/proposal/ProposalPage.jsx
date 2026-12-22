/**
 * /proposal — a unit that wants to start fills in here what its hospital will
 * ask, next to what other units arranged, and takes along a proposal for
 * management and one for the privacy officer. What isn't filled in is printed
 * as something to decide together. The words are content.js, what follows from
 * what is filled in plan.js, the printed pages ProposalPaper.jsx, and how a
 * worksheet works ../worksheet/.
 */
import React from 'react';
import { useContentVersion } from '../../lib/contentVersion';
import { Field, Step, Tick } from '../worksheet/parts';
import Worksheet, { useSheet } from '../worksheet/Worksheet';
import { PROPOSAL_PAGE, PROPOSAL_PEOPLE, PROPOSAL_PLACES, PROPOSAL_PLAN, PROPOSAL_PRIVACY } from './content';
import { blankPlan, fileName, hours, open, readPlan, sayHours, writePlan } from './plan.js';
import ProposalPaper from './ProposalPaper';

const SHEET = { id: 'proposal', blank: blankPlan, read: readPlan, write: writePlan, fileName };

export default function ProposalPage({ start, canKeep }) {
  useContentVersion();
  const sheet = useSheet(SHEET, { start, canKeep });
  const { plan, set, setIn } = sheet;
  const takes = hours(plan);
  const left = open(plan.privacy, PROPOSAL_PRIVACY).length;

  return (
    <Worksheet sheet={sheet} words={PROPOSAL_PAGE} paper={ProposalPaper}>
      <Step step={{ id: 'plan', title: 'Your plan' }}>
        {PROPOSAL_PLAN.map((q) => (
          <Field key={q.id} label={q.ask} hint={q.hint} long={q.long} value={plan.plan[q.id] || ''} onChange={setIn('plan', q.id)} />
        ))}
      </Step>

      <Step step={{ id: 'time', title: 'The time it takes', text: 'In the published study the chair needed about two to three hours to prepare a session of half an hour. Say so beforehand, so that the time is there.' }}>
        <div className="worksheet__row">
          <Field label="Sessions a month" inputMode="numeric" max={3} value={plan.sessions} onChange={set('sessions')} />
          <Field label="People in a session" inputMode="numeric" max={3} value={plan.people} onChange={set('people')} />
        </div>
        <p role="status">{takes ? sayHours(takes) : ''}</p>
      </Step>

      <Step step={{ id: 'privacy', title: 'What the privacy officer will ask', text: 'Under each question is what four places with experience arranged. They chose differently, so there is no single right answer.' }}>
        <ul className="worksheet__rows">
          {PROPOSAL_PRIVACY.map((q) => {
            const others = PROPOSAL_PLACES.filter((p) => q[p.id]);
            return (
              <li key={q.id}>
                <Field label={q.ask} hint={q.hint} long value={plan.privacy[q.id] || ''} onChange={setIn('privacy', q.id)} />
                {others.length > 0 && (
                  <details className="worksheet__more">
                    <summary>What others do</summary>
                    <dl className="worksheet__others">
                      {others.map((p) => (
                        <div key={p.id}>
                          <dt>{p.name}</dt>
                          <dd>{q[p.id]}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
        <p className="worksheet__state" data-ready={left === 0 || undefined} role="status">
          {left === 0 ? 'Every question has an answer.' : `${left === 1 ? 'One question is' : `${left} questions are`} still open. The proposal says so, as something to decide together.`}
        </p>
      </Step>

      <Step step={{ id: 'people', title: 'Who has to agree', text: 'Not every hospital has all of these. Go to them early, with a question instead of a finished plan. Tick who has agreed.' }}>
        <div className="worksheet__ticks">
          {PROPOSAL_PEOPLE.map((p) => (
            <Tick key={p.id} checked={plan.yes[p.id] === true} onChange={setIn('yes', p.id)}>
              {p.who}
              <small>{p.ask}</small>
            </Tick>
          ))}
        </div>
      </Step>
    </Worksheet>
  );
}
