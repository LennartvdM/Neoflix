import React from 'react';
import ContributionsPage from '../contributions/ContributionsPage';
import { kindById } from '../../shared/contributions.js';
import { OPEN_SESSIONS, WATCH_PAGE } from './content';

export default function WatchTogetherPage() {
  return <ContributionsPage kind={kindById('openSessions')} words={WATCH_PAGE} items={OPEN_SESSIONS} />;
}
