import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import useTransitionNavigate from '../../../lib/hooks/useTransitionNavigate';
import { navTitle, pageMeta } from '../docsIndex';

// GitBook's page link ({% content-ref %}): a card naming another page.
export default function ContentRef({ href, slug, url }) {
  const transitionNavigate = useTransitionNavigate();
  const meta = slug != null ? pageMeta[slug] : null;
  const title = (meta && navTitle(slug)) || (url || href || '').replace(/\.md$/, '').split('/').pop();
  const internal = (href || '').startsWith('/toolbox');
  const Go = internal ? ArrowRight : ArrowUpRight;
  return (
    <a
      href={href}
      className="docs-link-card docs-contentref"
      target={internal ? undefined : '_blank'}
      rel={internal ? undefined : 'noopener noreferrer'}
      onClick={(e) => {
        if (!internal || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        // The body's own click handler would navigate a second time.
        e.stopPropagation();
        transitionNavigate(href);
      }}
    >
      <span className="docs-link-card-text">
        <span className="docs-link-card-title">{title}</span>
        {meta?.description && <span className="docs-link-card-meta">{meta.description}</span>}
      </span>
      <Go size={18} aria-hidden="true" className="docs-link-card-go" />
    </a>
  );
}
