import React from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';

/** Another page of the site ('/publications/…'): not a file, another host or the Studio. */
const isSitePage = (href) => /^\/(?!\/|studio(?:\/|$))[^.]*$/.test(href || '');

export default function DocsLink({ href, internal, external, children }) {
  const transitionNavigate = useTransitionNavigate();
  if (internal || isSitePage(href)) {
    return (
      <a
        href={href}
        data-internal="true"
        onClick={(e) => {
          e.preventDefault();
          transitionNavigate(href);
        }}
      >
        {children}
      </a>
    );
  }
  if (external || /^https?:/i.test(href || '')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return <a href={href}>{children}</a>;
}
