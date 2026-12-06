/**
 * TreePeek.jsx — rest the mouse on a page in the tree and see it, small,
 * the way the toolbox draws it. Click the small one and the page opens.
 * The site's own pages above the tree get one too: the page as it is live
 * (SitePeek.jsx).
 *
 * The same thing the toolbox's own navigation does for a reader
 * (pages/toolbox/PagePeek.jsx — the hovering, the following, the growing
 * all live there). What differs is where the page comes from: here it is
 * her working copy, drafts included, compiled on the spot by the build's
 * compiler — so the thumbnail of a page she changed a minute ago shows the
 * change. A page whose text hasn't been read yet shows its title first and
 * fills in.
 *
 * A chunk of its own (Sidebar.jsx loads it once the Studio has settled):
 * the compiler and the article's components are too much to put in front
 * of the Studio opening.
 */
import React, { useCallback, useReducer, useRef } from 'react';
import { createPortal } from 'react-dom';
import { MemoryRouter } from 'react-router-dom';
import { compilePage } from '../../../scripts/lib/compile-docs.mjs';
import PagePeek from '../../../pages/toolbox/PagePeek.jsx';
import PeekSheet from '../../../pages/toolbox/PeekSheet.jsx';
import PeekFoot from '../../../pages/toolbox/PeekFoot.jsx';
import { TransitionProvider } from '../../../shared/motion/TransitionContext.jsx';
import '../../../pages/toolbox/docs.css';
import { peekText, readText, useWs } from '../state/workspace.js';
import { usePagesIndex } from '../state/pages.js';
import { useCompileCtx } from '../lib/compileCtx.js';
import { docAbs } from '../config.js';
import { go } from '../lib/router.js';
import { releaseTip } from './overlay.jsx';
import { SiteSheet, SiteFoot, SiteFrames, SITE_PEEKS } from './SitePeek.jsx';

// Rows of the site's own pages carry `site:<which>`; the toolbox's carry their file.
const siteOf = (key) => (typeof key === 'string' && key.startsWith('site:') ? key.slice(5) : null);

// The editor's column has 48px of margin either side; the toolbox's paper
// has a little more on the left. Drawn with the editor's, a clicked peek
// grows onto the column with its title where the editor's title is.
const PAD = '40px 48px 48px';
const MARGINS = 96;
// The tree is where she works, and the pointer crosses it all day: a peek
// here waits a little longer than the reader's before it shows.
const REST_MS = 300;

function measure() {
  const main = document.querySelector('.st-main');
  if (!main) return null;
  const m = main.getBoundingClientRect();
  const view = (main.querySelector('.st-scroll') || main).getBoundingClientRect();
  const doc = main.querySelector('article.st-doc')?.getBoundingClientRect();
  // No page open (the overview, a site page): the column a page would take.
  const width = doc ? doc.width : Math.min(m.width, 856);
  const left = doc ? doc.left : m.left + (m.width - width) / 2;
  const article = Math.min(Math.max(width - MARGINS, 420), 760);
  return { article, width: article + MARGINS, pad: PAD, landing: { left, top: view.top, width, height: view.height, radius: 0 } };
}

export default function TreePeek({ zone, course }) {
  const pages = usePagesIndex((s) => s.pages);
  const ctx = useCompileCtx();
  const drafts = useWs((s) => s.drafts);
  const compiled = useRef(new Map()); // rel → { text, ctx, out }
  const asked = useRef(new Set()); // texts already sent for
  const [, redraw] = useReducer((n) => n + 1, 0);

  // Which page is showing: a site page doesn't grow into its view when
  // clicked (its view is an editor, not the page), it just opens.
  const showing = useRef(null);

  const resolve = useCallback(
    (rel) => {
      const which = siteOf(rel);
      if (which) return SITE_PEEKS[which] ? { site: which, title: SITE_PEEKS[which].title } : null;
      const path = docAbs(rel);
      const text = peekText(path);
      if (text === undefined && !asked.current.has(path)) {
        asked.current.add(path);
        readText(path).then(redraw, () => {});
      }
      let out = null;
      if (text != null) {
        const hit = compiled.current.get(rel);
        if (hit && hit.text === text && hit.ctx === ctx) out = hit.out;
        else {
          try {
            out = compilePage(text, rel, ctx);
          } catch {
            out = null; // a page that doesn't compile shows its title and nothing under it
          }
          compiled.current.set(rel, { text, ctx, out });
        }
      }
      const known = pages[path];
      return {
        number: course.get(rel)?.number || '',
        title: out?.title ?? known?.title ?? '',
        description: out?.frontmatter?.description ?? known?.description ?? null,
        ast: out?.ast ?? null,
      };
    },
    [ctx, pages, course],
  );

  const render = useCallback((page, paper) => (page.site ? <SiteSheet which={page.site} paper={paper} /> : <PeekSheet {...page} width={paper.article} />), []);
  // Under the picture: its sections and length — and whether it holds changes she hasn't saved.
  const foot = useCallback(
    (page, rel) => {
      if (page.site) return <SiteFoot which={page.site} drafts={drafts} />;
      return page.ast ? <PeekFoot ast={page.ast} note={drafts[docAbs(rel)] ? 'Unsaved changes' : null} /> : null;
    },
    [drafts],
  );
  const open = useCallback((rel) => (siteOf(rel) ? go('site', siteOf(rel)) : go('docs', rel)), []);
  const peeked = useCallback((key) => {
    showing.current = key;
    if (key != null) releaseTip();
  }, []);
  const where = useCallback(() => (siteOf(showing.current) ? null : measure()), []);

  return createPortal(
    <MemoryRouter>
      <TransitionProvider>
        {/* The row's own tooltip would only repeat the title the peek already shows. */}
        <PagePeek zone={zone} resolve={resolve} render={render} foot={foot} measure={where} onOpen={open} onPeek={peeked} rest={REST_MS} fixed />
        {/* The site's live pages, loaded once and laid over the window when theirs is in it. */}
        <SiteFrames />
      </TransitionProvider>
    </MemoryRouter>,
    document.body,
  );
}
