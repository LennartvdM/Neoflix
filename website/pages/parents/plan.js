/**
 * plan.js — what is chosen on /parents, and what the leaflet then says. No
 * React and no browser: test/parents.test.mjs runs it as it is.
 */
import { LONG, picked, planIn, str, writeSheet } from '../worksheet/file.js';

export const blankPlan = () => ({ lang: 'en', hospital: '', contact: '', chosen: {}, also: {}, days: '', both: false });

/** '28' → 28; 0, '4 weeks' and more than ten years → null. */
export const days = (v) => (/^\s*\d{1,4}\s*$/.test(v ?? '') && Number(v) > 0 && Number(v) <= 3650 ? Number(v) : null);

/**
 * The leaflet: { id, head, ask, says } per question, in the words given (one
 * language already). `says` is empty while the question is open, also when only
 * something to add was ticked: that doesn't answer it.
 */
export function leaflet(plan, questions, sentences) {
  return questions.map((q) => {
    const here = sentences.filter((s) => s.of === q.id);
    const answer = here.find((s) => !s.also && s.id === plan.chosen[q.id]);
    const n = days(plan.days);
    if (!answer || (answer.text.includes('{days}') && !n)) return { ...q, says: [] };
    return { ...q, says: [answer, ...here.filter((s) => s.also && plan.also[s.id] === true)].map((s) => s.text.replace('{days}', n)) };
  });
}

/** What has to be filled in before it can be handed out, as the page asks it. */
export const stillOpen = (plan, made, labels) => [
  ...(plan.hospital.trim() ? [] : [labels.hospital]),
  ...made.filter((q) => !q.says.length).map((q) => q.ask),
  ...(plan.contact.trim() ? [] : [labels.contact]),
];

const KIND = 'leaflet for parents';
export const writePlan = (plan) => writeSheet(KIND, plan);
export function readPlan(text) {
  const p = planIn(KIND, text);
  if (!p) return null;
  return {
    lang: p.lang === 'nl' ? 'nl' : 'en', hospital: str(p.hospital), contact: str(p.contact, LONG),
    chosen: picked(p.chosen, (v) => str(v, 40)), also: picked(p.also, (v) => v === true), days: str(p.days, 4), both: p.both === true,
  };
}

export const fileName = () => 'leaflet-for-parents.json';
