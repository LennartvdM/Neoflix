import React from 'react';
import ContributionsPage from '../contributions/ContributionsPage';
import { kindById } from '../../shared/contributions.js';
import { LESSONS, LESSONS_PAGE, LESSON_ANSWERS, LESSON_SUBJECTS } from './content';

export default function LessonsPage() {
  return <ContributionsPage kind={kindById('lessons')} words={LESSONS_PAGE} items={LESSONS} answers={LESSON_ANSWERS} subjects={LESSON_SUBJECTS} />;
}
