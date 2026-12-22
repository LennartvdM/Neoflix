/**
 * plan.js — what is filled in on /proposal, and what follows from it. No
 * React and no browser: test/proposal.test.mjs runs it as it is.
 */
import { LONG, picked, planIn, str, writeSheet } from '../worksheet/file.js';

/** From the study: the chair of a session needed about two to three hours; a session took half an hour. */
export const PREPARE = [2, 3];
export const SESSION_HOURS = 0.5;

export const blankPlan = () => ({ plan: {}, privacy: {}, sessions: '', people: '', yes: {} });

const count = (v, max) => {
  const n = /^\s*\d{1,3}\s*$/.test(v ?? '') ? Number(v) : 0;
  return n > 0 && n <= max ? n : null;
};

/** What it takes in hours a month: { chair: [from, to], group }, or null until both are numbers. */
export function hours(p) {
  const [sessions, people] = [count(p.sessions, 31), count(p.people, 200)];
  if (!sessions || !people) return null;
  return { chair: PREPARE.map((h) => h * sessions), group: Math.round(sessions * people * SESSION_HOURS * 10) / 10 };
}

export const sayHours = (h) => `About ${h.chair[0]} to ${h.chair[1]} hours a month to prepare, for whoever chairs, and ${h.group} hours a month in the sessions, for everyone together.`;

export const answered = (answers, questions) => questions.filter((q) => answers[q.id]?.trim());
export const open = (answers, questions) => questions.filter((q) => !answers[q.id]?.trim());

const KIND = 'permission to start';
export const writePlan = (plan) => writeSheet(KIND, plan);
export function readPlan(text) {
  const p = planIn(KIND, text);
  if (!p) return null;
  const long = (v) => str(v, LONG);
  return { plan: picked(p.plan, long), privacy: picked(p.privacy, long), sessions: str(p.sessions, 3), people: str(p.people, 3), yes: picked(p.yes, (v) => v === true) };
}

export const fileName = () => 'proposal.json';
