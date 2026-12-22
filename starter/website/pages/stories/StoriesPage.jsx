import React from 'react';
import ContributionsPage from '../contributions/ContributionsPage';
import { kindById } from '../../shared/contributions.js';
import { STORIES, STORIES_PAGE, STORY_ANSWERS, STORY_SUBJECTS } from './content';

export default function StoriesPage() {
  return <ContributionsPage kind={kindById('stories')} words={STORIES_PAGE} items={STORIES} answers={STORY_ANSWERS} subjects={STORY_SUBJECTS} />;
}
