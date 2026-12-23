import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { hostOf, titleFromUrl } from './linkTitle';

// GitBook {% embed url="..." %} — in the toolbox these are references to
// journal articles. Each is a link card: its caption if the author wrote
// one, otherwise the words in the address itself, with the site named
// underneath. No preview is fetched and no player is embedded: nothing on
// the page calls a third party until the reader follows the link
// (CLAUDE.md rule 8).
export default function Embed({ url, children }) {
  const host = hostOf(url);
  const captioned = React.Children.count(children) > 0;
  const named = captioned ? null : titleFromUrl(url);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="docs-link-card docs-embed">
      <span className="docs-link-card-text" data-url={url}>
        <span className="docs-link-card-title">{captioned ? children : named || host || url}</span>
        {(captioned || named) && host && <span className="docs-link-card-meta">{host}</span>}
      </span>
      <ArrowUpRight size={18} aria-hidden="true" className="docs-link-card-go" />
    </a>
  );
}
