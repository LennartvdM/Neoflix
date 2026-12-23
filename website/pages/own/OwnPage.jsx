/**
 * OwnPage.jsx — a page of the site's own at its own address (/about-us),
 * made and written in the Studio: a file in docs-content/pages/
 * (pages/toolbox/address.js). It is what the site draws for every address
 * no other page has, so it is also what decides that there is nothing here.
 *
 * Drawn on the toolbox's paper with the toolbox's own blocks, without the
 * toolbox around it: no navigation, no previous and next.
 */
import React, { useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ownTrail } from '../toolbox/docsIndex';
import { pathOf, slugAt } from '../toolbox/address.js';
import { usePage, usePaper } from '../toolbox/usePaper';
import ArticleHead from '../toolbox/ArticleHead';
import DocsNode from '../toolbox/DocsNode';
import DocsTocRail from '../toolbox/DocsTocRail';
import { ChecklistBar, ChecklistProvider } from '../toolbox/blocks/Checklist';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { SITE_HOST, SITE_NAME } from '../../site.config.js';
import NotFoundPage from '../not-found/NotFoundPage';
import { say } from '../../shared/say.js';
import '../toolbox/docs.css';
import './own.css';

export default function OwnPage() {
  const { pathname, hash } = useLocation();
  const { slug, page, known, meta } = usePage(slugAt(pathname));
  const scrollRef = useRef(null);
  usePaper(scrollRef, slug, hash, !!page);
  const transitionNavigate = useTransitionNavigate();
  const follow = useCallback((e) => {
    // A DocsLink has followed itself already; twice is two steps for the back button.
    if (e.defaultPrevented) return;
    const link = e.target.closest('a[data-internal]');
    if (!link) return;
    e.preventDefault();
    transitionNavigate(link.getAttribute('href'));
  }, [transitionNavigate]);
  if (!known) return <NotFoundPage />;

  const crumbs = ownTrail(slug).map((s) => ({ title: s.title, href: pathOf(s.slug) }));
  return (
    <div ref={scrollRef} className="docs-scroll own-page">
      <div className="docs-shell">
        <div className="docs-main">
          <article className="docs-article" key={slug} data-printed-from={`${say('From {site}', { site: SITE_NAME })} · ${SITE_HOST}${pathOf(slug)}`}>
            <ArticleHead crumbs={crumbs} number="" title={page?.title ?? meta.title} description={meta.description} />
            <ChecklistProvider pageKey={slug} ast={page?.ast}>
              <div className="docs-body" onClick={follow} aria-busy={page ? undefined : 'true'}>
                {page ? <DocsNode node={page.ast} /> : null}
              </div>
              <ChecklistBar />
            </ChecklistProvider>
          </article>
          {page ? <DocsTocRail ast={page.ast} scrollContainerRef={scrollRef} /> : null}
        </div>
      </div>
    </div>
  );
}
