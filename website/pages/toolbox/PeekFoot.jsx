import React from 'react';
import { List, ListChecks } from 'lucide-react';
import { pageOutline } from './peekAst';
import { say } from '../../shared/say.js';

/**
 * PeekFoot — the line under a page's thumbnail (PagePeek.jsx): what the
 * navigation doesn't already say about the page. Its sections, how long
 * it takes to read, and — where its owner knows — how far the reader is
 * through its checklist (`ticks`: { done, total }) or a word about its
 * state (`note`: the Studio's "Unsaved changes").
 *
 * Nothing at all for a page whose text isn't there yet.
 */
export default function PeekFoot({ ast, ticks = null, note = null }) {
  const { sections, words } = pageOutline(ast);
  if (!words) return null;
  return (
    <>
      <span className="docs-peek-foot-main">
        {sections.length > 0 && (
          <>
            <List size={12} aria-hidden="true" />
            {sections.join(' · ')}
          </>
        )}
      </span>
      <span className="docs-peek-foot-meta">
        {note && <span className="docs-peek-foot-note">{note}</span>}
        {ticks && (
          <span className="docs-peek-foot-ticks">
            <ListChecks size={12} aria-hidden="true" />
            {say('{done} of {total}', ticks)}
          </span>
        )}
        <span>{say('{n} min read', { n: Math.max(1, Math.round(words / 220)) })}</span>
      </span>
    </>
  );
}
