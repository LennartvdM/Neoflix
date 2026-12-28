/** sees.jsx — who sees a recording in each unit, and after whom. Only an order the unit describes has an arrow. */
import React from 'react';
import { Dot } from './people';

const ORDER = {
  Leiden: [[['doctor', 'nurse', 'guide'], 'the people in it, with the chair'], [['doctor', 'nurse', 'doctor', 'nurse', 'nurse', 'doctor'], 'the session']],
  Vienna: [[['guide', 'guide'], 'the study team, on a computer with a password'], null, [['doctor', 'nurse', 'other', 'doctor'], 'staff, during a review']],
  'Philadelphia, University hospital': [[['doctor', 'nurse', 'doctor', 'nurse', 'other', 'nurse', 'doctor', 'nurse'], 'everybody who works on the unit, also on their own']],
  'Philadelphia, Children’s Hospital': [[['other', 'other'], 'those with permission from the audiovisual committee']],
  Melbourne: [[['doctor', 'guide'], 'whoever led it can look first, with a senior doctor'], [['doctor', 'nurse', 'doctor', 'doctor'], 'a group, unless they decide against it']],
};
export function WhoSees({ part, line }) {
  return (
    <div className="nfg-card">
      <p className="nfg-key">The heads say who, not how many.</p>
      <dl>
        {part.rows.map(([name, , asked]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd className="see">
              {ORDER[name]?.map((step, n, all) => step && (
                <React.Fragment key={step[1]}>
                  {n && all[n - 1] ? <svg className="on" viewBox="0 0 26 20" aria-label="and then"><path d="M3 10 H21 M14 3 L22 10 L14 17" fill="none" stroke="#5f76e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
                  <span><span aria-hidden="true">{step[0].map((as, k) => <Dot key={k} as={as} look={((k * 7) % 5) / 3 - 0.7} />)}</span><small>{step[1]}</small></span>
                </React.Fragment>
              ))}
            </dd>
            <dd className="asked"><b>{part.heads[2]}</b> {line(asked)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
