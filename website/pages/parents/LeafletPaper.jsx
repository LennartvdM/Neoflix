/** The leaflet, a page per language. While something is open it says that it is a draft. */
import React from 'react';
import { inLang, labelsIn } from '../worksheet/lang.js';
import { LEAFLET_QUESTIONS, LEAFLET_SENTENCES, LEAFLET_TEXT, PARENTS_LABELS } from './content';
import { leaflet, stillOpen } from './plan.js';

export default function LeafletPaper({ plan }) {
  const langs = plan.both ? [plan.lang, plan.lang === 'nl' ? 'en' : 'nl'] : [plan.lang];
  return langs.map((lang) => {
    const t = labelsIn(PARENTS_LABELS, lang);
    const words = inLang(LEAFLET_TEXT, lang);
    const made = leaflet(plan, inLang(LEAFLET_QUESTIONS, lang), inLang(LEAFLET_SENTENCES, lang));
    const open = stillOpen(plan, made, t);
    return (
      <section key={lang} lang={lang} className="worksheet-paper__sheet worksheet-paper__leaflet" aria-label={words.heading}>
        {open.length > 0 && (
          <div className="worksheet-paper__stop">
            <h3>{t.draft}</h3>
            <ul>
              {open.map((what) => (
                <li key={what}>{what}</li>
              ))}
            </ul>
          </div>
        )}
        {plan.hospital.trim() && <p className="worksheet-paper__from">{plan.hospital.trim()}</p>}
        <h2>{words.heading}</h2>
        <p>{words.intro}</p>
        {made
          .filter((q) => q.says.length)
          .map((q) => (
            <div key={q.id} className="worksheet-paper__note">
              <h3>{q.head}</h3>
              <p>{q.says.join(' ')}</p>
            </div>
          ))}
        <div className="worksheet-paper__contact">
          <p>{words.questions}</p>
          <p>{plan.contact.trim() || <span className="worksheet-paper__line" />}</p>
        </div>
      </section>
    );
  });
}
