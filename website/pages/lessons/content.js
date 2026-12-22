/**
 * lessons/content.js — the words of /lessons, and the lessons on it. The
 * lessons were sent in by visitors and put here by an editor
 * (site.contributions.js); both are edited in the Studio.
 */
export const LESSONS_PAGE = {
  heading: 'Lessons from other units',
  lede: 'What teams found out when they started recording and reviewing their own care, in their own words.',
  button: 'Share a lesson',
  empty: 'There are no lessons here yet. Yours can be the first.',
  formHeading: 'Share a lesson',
  formLede: 'A few paragraphs are enough. We read every lesson before it appears here, and write to you if something is unclear.',
  thanks: 'Thank you. We’ll read it, and put it on this page if it fits.',
  answerButton: 'We tried this too',
  answerLede: 'Tell what happened with you. That it went differently is worth just as much.',
  answerThanks: 'Thank you. We’ll read it, and put it under this lesson if it fits.',
  subjectAsk: 'What is it about?',
  allSubjects: 'All lessons',
  subjectEmpty: 'Nobody has written about this yet. Yours can be the first.',
  working: 'Working on this now',
  workingAsk: 'We’re working on this too',
};

/**
 * What a lesson can be about. `working`: who is busy with it now, a line per
 * hospital, added when they ask for it. A lesson keeps the id in `about`.
 */
export const LESSON_SUBJECTS = [
  { id: 'getting-started', name: 'Getting the team on board', about: 'How to begin, and how to keep people coming to the sessions.', working: [] },
  { id: 'first-minutes', name: 'The first minutes after birth', about: 'Helping a baby start breathing: who does what, and how the team talks while it happens.', working: [] },
  { id: 'breathing-tube', name: 'Placing a breathing tube', about: 'Preparing for it, doing it, and learning to do it.', working: [] },
  { id: 'consent', name: 'Permission and privacy', about: 'Asking parents and colleagues, and what happens to a recording afterwards.', working: [] },
  { id: 'parents', name: 'Parents', about: 'Telling them, watching together, and what they noticed that we didn’t.', working: [] },
];

/** Newest first. */
export const LESSONS = [];

/** Answers to them, oldest first; `to` is the id of the lesson. */
export const LESSON_ANSWERS = [];
