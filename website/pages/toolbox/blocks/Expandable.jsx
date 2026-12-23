import React from 'react';
import { say } from '../../../shared/say.js';

// GitBook's expandable block: <details><summary>…</summary>…</details>.
// The summary is GitBook's own inline HTML (bold, colour marks), so it is
// rendered as HTML; the body is ordinary compiled markdown.
export default function Expandable({ summary, open, children }) {
  return (
    <details className="docs-expandable" open={open || undefined}>
      <summary className="docs-expandable-summary">
        <span className="docs-expandable-chevron" aria-hidden="true" />
        <span dangerouslySetInnerHTML={{ __html: summary || say('Details') }} />
      </summary>
      <div className="docs-expandable-body">{children}</div>
    </details>
  );
}
