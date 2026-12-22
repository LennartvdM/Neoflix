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
};

/** Newest first. */
export const LESSONS = [];

/** Answers to them, oldest first; `to` is the id of the lesson. */
export const LESSON_ANSWERS = [];
