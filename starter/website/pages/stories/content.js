/**
 * The words of /stories, and the stories on it: sent in by visitors and put
 * here by an editor (site.contributions.js). Both are edited in the Studio.
 * The page is only there while it is switched on (site.parts.js).
 */
export const STORIES_PAGE = {
  heading: 'Stories',
  lede: 'What people who visit this site went through, in their own words.',
  button: 'Share your story',
  empty: 'There are no stories here yet. Yours can be the first.',
  formHeading: 'Share your story',
  formLede: 'We read every story before it appears here, and write to you if something is unclear.',
  thanks: 'Thank you. We’ll read it, and put it on this page if it fits.',
  answerButton: 'Answer',
  answerLede: 'We read every answer before it appears under the story.',
  answerThanks: 'Thank you. We’ll read it, and put it under this story if it fits.',
  subjectAsk: 'What is it about?',
  allSubjects: 'All stories',
  subjectEmpty: 'Nobody has written about this yet. Yours can be the first.',
  working: 'Working on this now',
  workingAsk: 'We’re working on this too',
};

/** What a story can be about: { id, name, about, working }. Empty, the page has no subjects. */
export const STORY_SUBJECTS = [];

/** Newest first. */
export const STORIES = [];

/** Answers to them, oldest first; `to` is the id of the story. */
export const STORY_ANSWERS = [];
