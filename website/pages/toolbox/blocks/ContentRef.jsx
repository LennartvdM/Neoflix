import React from 'react';
import DocsLink from '../DocsLink';
import { pageMeta } from '../docsIndex';

// GitBook's page link ({% content-ref %}): a card naming another page.
export default function ContentRef({ href, slug, url }) {
  const meta = slug != null ? pageMeta[slug] : null;
  const title = meta?.title || (url || href || '').replace(/\.md$/, '').split('/').pop();
  const internal = (href || '').startsWith('/toolbox');
  return (
    <div className="docs-contentref">
      <DocsLink href={href} internal={internal} external={!internal}>
        <span className="docs-contentref-icon" aria-hidden="true">→</span>
        <span className="docs-contentref-text">
          <span className="docs-contentref-title">{title}</span>
          {meta?.description && <span className="docs-contentref-desc">{meta.description}</span>}
        </span>
      </DocsLink>
    </div>
  );
}
