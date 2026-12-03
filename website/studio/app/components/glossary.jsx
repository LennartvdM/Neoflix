/**
 * glossary.jsx — the Studio's few words of jargon, explained where they
 * appear. <Term k="merge">Merging</Term> underlines the word with a dash;
 * resting on it (or tapping it) opens a card and the spotlight blurs
 * everything else — the privacy panel's inline triggers, as a component.
 *
 * Keep the explanations short and in the client's language: what it is,
 * what it means for visitors, what to do.
 */
import React from 'react';
import { Radio, GitPullRequest, GitMerge, Eye, RefreshCw, ArrowDownToLine } from 'lucide-react';
import { HoverCard } from './overlay.jsx';
import { STUDIO } from '../config.js';

export const TERMS = {
  live: {
    icon: Radio,
    title: 'Live',
    body: (
      <>
        <p>The version of the site that visitors see at {STUDIO.siteUrl.replace(/^https?:\/\//, '')}.</p>
        <p>Edits made while you are on Live are saved the way Settings says: in a change request first, or straight onto the site.</p>
      </>
    ),
  },
  'change-request': {
    icon: GitPullRequest,
    title: 'Change request',
    body: (
      <>
        <p>A draft copy of the site that collects a set of edits. Visitors see none of it until it is merged.</p>
        <p>Switch between change requests and Live with the version button at the top right — it works like change requests in GitBook.</p>
      </>
    ),
  },
  review: {
    icon: Eye,
    title: 'Open for review',
    body: (
      <>
        <p>Makes a saved change request visible under “Change requests”, where it can be read, commented on and merged.</p>
        <p>Until then it is saved, but only you know it is there.</p>
      </>
    ),
  },
  merge: {
    icon: GitMerge,
    title: 'Merge',
    body: (
      <>
        <p>Publishes a change request: its edits become part of Live, and the change request closes.</p>
        <p>On the hosted Studio the website rebuilds itself a minute or two later.</p>
      </>
    ),
  },
  'bring-in-live': {
    icon: ArrowDownToLine,
    title: 'Bring in live changes',
    body: (
      <>
        <p>Copies everything published to Live since this change request began into it.</p>
        <p>Then what you merge is checked against the site as it is now, not as it was when you started.</p>
      </>
    ),
  },
  'gitbook-sync': {
    icon: RefreshCw,
    title: 'The GitBook sync',
    body: (
      <>
        <p>An automatic task copies the toolbox from GitBook into this website whenever GitBook changes. It replaces whole pages.</p>
        <p>
          So a page edited here and then changed in GitBook loses the edit made here. <strong>Edit each page in one place</strong> until the sync is switched off.
        </p>
      </>
    ),
  },
};

export function TermCard({ k }) {
  const t = TERMS[k];
  if (!t) return null;
  const Icon = t.icon;
  return (
    <>
      <h4>
        {Icon && <Icon size={15} aria-hidden="true" style={{ color: 'var(--st-accent)' }} />}
        {t.title}
      </h4>
      {t.body}
    </>
  );
}

/** A word with an explanation behind it. */
export function Term({ k, children }) {
  if (!TERMS[k]) return children;
  return (
    <HoverCard spotlight placement="top" content={<TermCard k={k} />} label={TERMS[k].title} width={300} className="st-term-card">
      <span className="st-term" tabIndex={0}>
        {children}
      </span>
    </HoverCard>
  );
}
