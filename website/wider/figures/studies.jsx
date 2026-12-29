/** studies.jsx — “Does it work?”: what was measured, before and after, in two groups: how people work, and how patients do. Nothing joins the two. */
import React from 'react';

/** `at`: [before, after] in percent, on one scale from 0 to 100. `says`: measured, but not in a percentage. `faint`: could be chance. */
export const GROUPS = [
  { name: 'How people work', rows: [
    { what: 'Followed the guideline', where: 'Births in Leiden (Root)', at: [63, 77], but: '42 births against 170 later, and the equipment had changed' },
    { what: 'Correct documentation', where: 'Births in Leiden (Root)', at: [39, 65], but: 'The same study' },
    { what: 'Followed the guideline', where: 'Newborns in Norway (Skåre)', at: [77, 89], but: 'Training began at the same time. One of two hospitals' },
    { what: 'Did the time-out', where: 'Endoscopy (Raphael)', at: [70, 95], but: 'Other things were changed as well. Audited from a distance' },
  ] },
  { name: 'How patients do', rows: [
    { what: 'Time until breathing well', where: 'Newborns in Norway (Skåre)', says: 'From 196 to 144 seconds', but: 'Training began at the same time' },
    { what: 'Went to intensive care', where: 'Newborns in Norway (Skåre)', says: 'No clear difference' },
    { what: 'Circulation returned', where: 'Cardiac arrest (Rolston)', at: [26, 41], but: 'Other things were introduced as well' },
    { what: 'Survived', where: 'Cardiac arrest (Rolston)', at: [3, 7], faint: true, but: 'Small enough to be chance' },
  ] },
];
/** Each with what speaks against it in the same breath, as in the table. */
const OTHERS = [
  ['Resuscitation of newborns (Nadler)', 'From the first to the second half of nine months, teamwork improved, though only one point of it clearly. The guideline was followed hardly any better, and for intubation the score went down.'],
  ['Trauma care (Scherer)', 'The guideline was followed better within a month, where feedback without a recording had changed nothing. The teams weren’t the same ones.'],
  ['A new trauma team (Murray)', 'People rated communication and leadership higher. It’s what they thought of it themselves.'],
  ['Cardiac arrest (Brooks)', 'Shorter interruptions for checking the pulse, in the same period. That doesn’t show it was because of the review.'],
  ['Doctors in training (Robbrecht)', 'Something improved in most of eleven studies. Most had no group to compare with.'],
  ['Practising in Uganda (Odongkara)', 'In the half year after a training, those who had looked at recordings of their practice scored somewhat higher. Who did so was decided by lot. It was on a mannequin, not at real births.'],
  ['New doctors in Sydney (Wyer)', 'Learning to put on protective clothing, those who looked at recordings did no better than those who only talked it over. It was a small group.'],
  ['Trauma teams, 28 studies (Othman)', 'Teams worked together better and kept to the protocol more. Little evidence that it lasts, or that patients are better off.'],
];

export function Studies() {
  return (
    <div className="nfg-card nfg-ba">
      <p className="nfg-key" aria-hidden="true"><span><i className="before" /> before</span><span><i className="after" /> after</span><span>in percent, from 0 to 100</span></p>
      {GROUPS.map(({ name, rows }) => (
        <section key={name}>
          <h3>{name}</h3>
          <dl>
            {rows.map(({ what, where, at, says, but, faint }, n) => (
              <div key={what + where} style={{ '--n': n }}>
                <dt>{what}<small>{where}</small></dt>
                <dd>
                  {at ? (
                    <span className={`nfg-track${faint ? ' faint' : ''}`} style={{ '--a': at[0], '--b': at[1] }}>
                      <i className="line" /><i className="before" /><i className="after" />
                      <b className="a" aria-hidden="true">{at[0]}</b><b className="b" aria-hidden="true">{at[1]}</b><span className="nfg-hear">before {at[0]} percent, after {at[1]} percent</span>
                    </span>
                  ) : <em>{says}</em>}
                </dd>
                <dd className="but">{but}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <section>
        <h3>Eight more, without a percentage</h3>
        <ul>{OTHERS.map(([name, what]) => <li key={name}><b>{name}</b> {what}</li>)}</ul>
      </section>
    </div>
  );
}
