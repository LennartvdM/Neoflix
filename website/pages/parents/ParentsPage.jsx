/**
 * /parents — a unit makes its leaflet for parents: it chooses the sentences
 * that are true there, and prints them. The words are content.js, what follows
 * from the choices plan.js, the leaflet LeafletPaper.jsx, and how a worksheet
 * works ../worksheet/.
 */
import React from 'react';
import { useContentVersion } from '../../lib/contentVersion';
import { LANGS, inLang, labelsIn, langAsked } from '../worksheet/lang.js';
import { Field, OneOf, Step, Tick } from '../worksheet/parts';
import Worksheet, { useSheet } from '../worksheet/Worksheet';
import { LEAFLET_QUESTIONS, LEAFLET_SENTENCES, PARENTS_LABELS, PARENTS_PAGE } from './content';
import { blankPlan, fileName, leaflet, readPlan, stillOpen, writePlan } from './plan.js';
import LeafletPaper from './LeafletPaper';

const SHEET = { id: 'parents', blank: () => ({ ...blankPlan(), lang: langAsked() }), read: readPlan, write: writePlan, fileName };

export default function ParentsPage({ start, canKeep }) {
  useContentVersion();
  const sheet = useSheet(SHEET, { start, canKeep });
  const { plan, set, setIn } = sheet;
  const t = labelsIn(PARENTS_LABELS, plan.lang);
  const sentences = inLang(LEAFLET_SENTENCES, plan.lang);
  const made = leaflet(plan, inLang(LEAFLET_QUESTIONS, plan.lang), sentences);
  const ready = stillOpen(plan, made, t).length === 0;

  return (
    <Worksheet sheet={sheet} words={inLang(PARENTS_PAGE, plan.lang)} langs={LANGS} paper={LeafletPaper}>
      <Step step={{ id: 'who', title: t.who }}>
        <Field label={t.hospital} value={plan.hospital} onChange={set('hospital')} />
        <Field label={t.contact} hint={t.contactHint} long value={plan.contact} onChange={set('contact')} />
      </Step>

      <Step step={{ id: 'choose', title: t.choose, text: t.chooseText }}>
        {made.map((q) => {
          const here = sentences.filter((s) => s.of === q.id);
          const also = here.filter((s) => s.also);
          const answer = here.find((s) => s.id === plan.chosen[q.id]);
          return (
            <div key={q.id} className="worksheet__choice">
              <OneOf label={q.ask} value={plan.chosen[q.id]} options={here.filter((s) => !s.also).map((s) => [s.id, s.text.replace('{days}', '…')])} onChange={setIn('chosen', q.id)} />
              {answer?.text.includes('{days}') && (
                <div className="worksheet__short">
                  <Field label={t.days} inputMode="numeric" max={4} value={plan.days} onChange={set('days')} />
                </div>
              )}
              {also.length > 0 && (
                <div className="worksheet__ticks">
                  <p>{t.also}</p>
                  {also.map((s) => (
                    <Tick key={s.id} checked={plan.also[s.id] === true} onChange={setIn('also', s.id)}>
                      {s.text}
                    </Tick>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </Step>

      <Step step={{ id: 'paper', title: t.bothTitle }}>
        <Tick checked={plan.both} onChange={set('both')}>
          {t.both}
        </Tick>
        <p className="worksheet__state" data-ready={ready || undefined} role="status">
          {ready ? t.ready : t.notReady}
        </p>
      </Step>
    </Worksheet>
  );
}
