import React from 'react';
import ContributionsPage from '../contributions/ContributionsPage';
import { kindById } from '../../shared/contributions.js';
import { STORIES, STORIES_PAGE } from './content';

export default function StoriesPage() {
  return <ContributionsPage kind={kindById('stories')} words={STORIES_PAGE} items={STORIES} />;
}
