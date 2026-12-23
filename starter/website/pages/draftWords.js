/**
 * draftWords.js — where each value the Studio edits goes on this site's
 * pages, for the preview (draftContent.js). One entry per file in
 * website/site.pages.js; they run in this order.
 */
import { assignInto } from '../lib/draftMerge';
import { HOME, POINTS, setTagline } from './home/content';
import { PUT_PAPERS } from './publications/draft';
import { STORIES, STORIES_PAGE, STORY_ANSWERS, STORY_SUBJECTS } from './stories/content';

export const PUT = {
  'website/pages/home/content.js': ({ TAGLINE, HOME: home, POINTS: points }) => {
    if (typeof TAGLINE === 'string') setTagline(TAGLINE);
    if (home) assignInto(HOME, home);
    if (points) assignInto(POINTS, points);
  },
  ...PUT_PAPERS,
  'website/pages/stories/content.js': ({ STORIES_PAGE: words, STORIES: v, STORY_ANSWERS: answers, STORY_SUBJECTS: subjects }) => {
    if (words) assignInto(STORIES_PAGE, words);
    if (v) assignInto(STORIES, v);
    if (answers) assignInto(STORY_ANSWERS, answers);
    if (subjects) assignInto(STORY_SUBJECTS, subjects);
  },
};
