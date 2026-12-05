import React, { useMemo } from 'react';
import ArticleHead from './ArticleHead';
import DocsNode from './DocsNode';
import { ChecklistProvider } from './blocks/Checklist';
import { peekAst } from './peekAst';

/**
 * PeekSheet — the top of a page, drawn by the article's own components at
 * the article's own width, for PagePeek to show small.
 *
 * It is the real thing, not a picture of it: the same header
 * (ArticleHead), the same DocsNode, the same docs.css — which is why a
 * clicked peek can grow into the page and land on it word for word. Only
 * the top of the page is drawn (peekAst.js says what is left out, and
 * why), and it is inert: nothing in it can be focused, clicked or read
 * aloud.
 */

export default function PeekSheet({ crumbs, number, title, description, ast, width }) {
  const top = useMemo(() => peekAst(ast), [ast]);
  return (
    <article className="docs-article" style={{ width }} inert="" aria-hidden="true">
      <ArticleHead crumbs={crumbs} number={number} title={title} description={description} />
      <ChecklistProvider pageKey="peek" ast={top} persist={false}>
        <div className="docs-body">{top ? <DocsNode node={top} /> : null}</div>
      </ChecklistProvider>
    </article>
  );
}
