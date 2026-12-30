/** studies.jsx — “Does it work?”: what was measured, before and after, in two groups: how people work, and how patients do. Nothing joins the two. Under them the studies without a percentage, in the same rows. */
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
/**
 * Measured without a percentage: what came out (`up` is better, whatever was counted; `same`; `down`; `open`: hardly any evidence), and what speaks against it. A sign for each outcome and not for each study, since
 * in one study one thing may improve and another go down.
 */
const OTHERS = [
  { what: 'Resuscitation of newborns', where: 'Nadler', out: [['up', 'Teamwork, though only one point of it clearly'], ['same', 'Following the guideline'], ['down', 'The score for intubation']], but: 'The first half of nine months against the second' },
  { what: 'Trauma care', where: 'Scherer', out: [['up', 'Following the guideline, within a month']], but: 'Feedback without a recording had changed nothing, but the teams weren’t the same ones' },
  { what: 'A new trauma team', where: 'Murray', out: [['up', 'Communication and leadership']], but: 'It’s what they thought of it themselves' },
  { what: 'Cardiac arrest', where: 'Brooks', out: [['up', 'Shorter interruptions for checking the pulse']], but: 'In the same period, which doesn’t show that it was because of the review' },
  { what: 'Doctors in training', where: 'Robbrecht, eleven studies', out: [['up', 'Knowledge, skills or behaviour, in most of them']], but: 'Most had no group to compare with' },
  { what: 'Practising in Uganda', where: 'Odongkara', out: [['up', 'The score, somewhat, in the half year after a training']], but: 'Who looked at recordings was decided by lot. On a mannequin, not at real births' },
  { what: 'New doctors in Sydney', where: 'Wyer', out: [['same', 'Putting on protective clothing']], but: 'Compared with only talking it over: both groups improved somewhat. A small study' },
  { what: 'Trauma teams', where: 'Othman, 28 studies', out: [['up', 'Working together, and keeping to the protocol'], ['open', 'Whether it lasts, and whether patients are better off']], but: 'Little evidence for the last two' },
];
const SIGNS = {
  up: ['better', <path key="s" d="M8 12.4 V4 M4.2 7.6 L8 3.8 L11.8 7.6" />],
  same: ['no better', <path key="s" d="M4 6.2 H12 M4 9.8 H12" />],
  down: ['worse', <path key="s" d="M8 3.6 V12 M4.2 8.4 L8 12.2 L11.8 8.4" />],
  open: ['not known', <path key="s" d="M5.8 6 q0.3 -2.4 2.4 -2.4 q2.2 0 2.2 2 q0 1.5 -2.3 2.5 v0.7 M8.05 12 v0.1" />],
};
const Sign = ({ is }) => <svg viewBox="0 0 16 16" className={`nfg-sign ${is}`} aria-hidden="true"><rect x="0.8" y="0.8" width="14.4" height="14.4" rx="4.4" />{SIGNS[is][1]}</svg>;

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
        <p className="nfg-key" aria-hidden="true">{Object.keys(SIGNS).map((is) => <span key={is}><Sign is={is} /> {SIGNS[is][0]}</span>)}</p>
        <dl className="signs">
          {OTHERS.map(({ what, where, out, but }) => (
            <div key={where}>
              <dt>{what}<small>{where}</small></dt>
              <dd><ul>{out.map(([is, says]) => <li key={says}><Sign is={is} /><span><span className="nfg-hear">{SIGNS[is][0]}: </span>{says}</span></li>)}</ul></dd>
              <dd className="but">{but}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
