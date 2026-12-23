import React from 'react';
import { ChevronRight } from 'lucide-react';
import DocsLink from './DocsLink';
import { say } from '../../shared/say.js';

/**
 * The top of a toolbox article: the way down to it, its number, its title
 * and the line under it. One component, because two things draw it — the
 * page itself (ToolboxPage) and the small copy of a page that appears when
 * the mouse rests on it in a navigation (PagePeek) — and a click on the
 * small one grows it into the real one: they have to line up.
 *
 * `number` is "Level 2", "6" or "6.3", counted from where the page stands
 * (topology.js). `crumbs` are `{ title, href }`, href null for a step with
 * no page of its own.
 */
export default function ArticleHead({ crumbs = [], number = '', title, description }) {
  const counted = /^\d/.test(number || '');
  return (
    <>
      {crumbs.length > 0 && (
        <nav className="docs-crumbs" aria-label={say('You are here')}>
          {crumbs.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && <ChevronRight size={12} aria-hidden="true" />}
              {c.href ? <DocsLink href={c.href} internal>{c.title}</DocsLink> : <span>{c.title}</span>}
            </React.Fragment>
          ))}
        </nav>
      )}
      {!counted && number && <p className="docs-crumbs">{number}</p>}
      <h1 className="docs-title">
        {counted && <span className="docs-title-num">{number}</span>}
        {title}
      </h1>
      {description && <p className="docs-description">{description}</p>}
    </>
  );
}
