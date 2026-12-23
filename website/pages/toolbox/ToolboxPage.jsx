import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, ArrowRight, Menu, Search } from 'lucide-react';
import { useLocation, useParams } from 'react-router-dom';
import { getPage, hasPage, navTitle, neighbors, pageMeta, topology } from './docsIndex';
import { PRINT_SLUG, isOwnPage, pathOf } from './address.js';
import { usePage, usePaper } from './usePaper';
import { numberOf, trailOf } from './topology';
import DocsNode from './DocsNode';
import ArticleHead from './ArticleHead';
import { checkedOn, inWords } from './checked';
import RemarkLine from './RemarkLine';
import PagePeek from './PagePeek';
import PeekSheet from './PeekSheet';
import PeekFoot from './PeekFoot';
import { ChecklistProvider, ChecklistBar, tickCount } from './blocks/Checklist';
import DocsLink from './DocsLink';
import ToolboxNav from './ToolboxNav';
import DocsTocRail from './DocsTocRail';
import useSheetTone from './useSheetTone';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { useTabletLayout } from '../../lib/hooks/useTabletLayout';
import { useBackdropTarget } from '../../shared/backdrop/useBackdrop';
import { TOOLBOX_DECK, toolboxIdxForSlug } from '../../shared/backdrop/decks';
import { SITE_HOST, SITE_NAME } from '../../site.config.js';
import { say, LOCALE } from '../../shared/say.js';
import './docs.css';

const WholeToolbox = lazy(() => import('./WholeToolbox'));

export default function DocsPage() {
  const params = useParams();
  const raw = params['*'] ?? params.slug ?? '';
  if (raw.replace(/\/$/, '') === PRINT_SLUG && !hasPage(PRINT_SLUG)) {
    return (
      <Suspense fallback={null}>
        <WholeToolbox />
      </Suspense>
    );
  }
  return <ToolboxArticle raw={raw} />;
}

function ToolboxArticle({ raw }) {
  const location = useLocation();
  const { slug, page, known, meta, version } = usePage(raw);

  const scrollRef = useRef(null);
  const transitionNavigate = useTransitionNavigate();

  // Map the current docs slug to a fixed index in the toolbox video
  // deck (slug-hash mod 6). Deterministic: same page, same video, every
  // visit — so the change-video cue reads as "you moved" and not as
  // random flicker between reloads.
  //
  // Phones skip the deck entirely: the docs layout covers the viewport
  // below 600px, so the six decoding videos behind it were pure cost.
  const { width } = useTabletLayout();
  const isPhone = width > 0 && width < 600;
  const toolboxTarget = useMemo(
    () =>
      isPhone
        ? null
        : {
            kind: 'video',
            deck: TOOLBOX_DECK,
            topIdx: toolboxIdxForSlug(slug),
          },
    [slug, isPhone]
  );
  useBackdropTarget('toolbox', toolboxTarget);

  usePaper(scrollRef, slug, location.hash, !!page);

  const handleBodyClick = useCallback((e) => {
    // A DocsLink has followed itself already; twice is two steps for the back button.
    if (e.defaultPrevented) return;
    const link = e.target.closest('a[data-internal]');
    if (!link) return;
    e.preventDefault();
    transitionNavigate(link.getAttribute('href'));
  }, [transitionNavigate]);

  const { prev, next } = useMemo(() => neighbors(slug), [slug, version]);
  const crumbs = useMemo(() => crumbsFor(slug), [slug, version]);
  // "Level 2", "6" or "6.3": counted from where the page stands (topology.js),
  // never typed into its title.
  const number = useMemo(() => numberOf(topology, slug), [slug, version]);

  // Phones get the same navigation as a sheet, opened from a bar that
  // rides at the top of the page. `sheet` is what it was opened for.
  const compact = useMedia('(max-width: 768px)');
  // The sheet is a gradient; the tab and the phone's bar take its shade where they meet it.
  useSheetTone(scrollRef, slug, compact);
  const [sheet, setSheet] = useState(null); // null | 'menu' | 'search'
  const menuButton = useRef(null);
  const sheetRef = useRef(null);
  const closeSheet = useCallback(() => {
    setSheet(null);
    menuButton.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => setSheet(null), [slug, compact]);
  useEffect(() => {
    if (!sheet) return undefined;
    // Opened for searching, the search field takes the focus (ToolboxNav);
    // opened as a menu, the sheet itself does, so reading starts inside it.
    if (sheet === 'menu') sheetRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') closeSheet();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet, closeSheet]);

  // Rest the mouse on a page in the navigation and a small copy of it
  // appears (PagePeek.jsx). The pages are in memory already, so there is
  // nothing to fetch. Laptops only: the phone's menu is a sheet you tap.
  const [side, setSide] = useState(null);
  const peekPage = useCallback(
    (s) => {
      if (!hasPage(s)) return null;
      const p = getPage(s);
      const m = pageMeta[s];
      return {
        crumbs: crumbsFor(s),
        number: numberOf(topology, s),
        title: p?.title ?? m?.title ?? '',
        description: p?.frontmatter?.description ?? m?.description ?? null,
        ast: p?.ast ?? null,
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the toolbox itself changes only in the preview tab
    [version],
  );
  // The paper as it lies when a page opens: scrolled to its top. A clicked
  // peek grows into exactly that, so its words land on the page's words.
  const peekMeasure = useCallback(() => {
    const scroller = scrollRef.current;
    const main = scroller?.querySelector('.docs-main');
    const article = main?.querySelector('.docs-article');
    if (!main || !article) return null;
    const cs = getComputedStyle(main);
    const px = (v) => parseFloat(v) || 0;
    const r = main.getBoundingClientRect();
    return {
      article: article.clientWidth,
      width: article.clientWidth + px(cs.paddingLeft) + px(cs.paddingRight),
      pad: `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
      landing: { left: r.left, top: r.top + scroller.scrollTop, width: r.width, height: px(cs.minHeight) || r.height, radius: px(cs.borderTopLeftRadius) },
    };
  }, []);
  const openPeeked = useCallback((s) => transitionNavigate(pathOf(s)), [transitionNavigate]);
  const drawPeek = useCallback((p, paper) => <PeekSheet {...p} width={paper.article} />, []);
  const peekFoot = useCallback((p, s) => (p.ast ? <PeekFoot ast={p.ast} ticks={tickCount(s, p.ast)} /> : null), []);

  if (!known || isOwnPage(slug)) return <NotFound slug={raw} />;

  // NEVER unmount while the bundle loads. The nav tree, titles,
  // descriptions and neighbours all come from the manifest, which is
  // already in memory — so the whole page renders immediately and only
  // the article body waits. Returning null here instead made the entire
  // toolbox disappear and re-appear on every click.
  const title = page?.title ?? meta?.title ?? '';
  const description = page?.frontmatter?.description ?? meta?.description ?? null;
  const checked = checkedOn(page?.frontmatter);

  return (
    <>
      <div ref={scrollRef} className="docs-scroll" inert={sheet ? '' : undefined}>
        <div className="docs-shell">
          {compact ? (
            <header className="docs-bar" data-sheet-tone="">
              <button ref={menuButton} type="button" className="docs-bar-menu" aria-haspopup="dialog" aria-expanded={sheet === 'menu'} onClick={() => setSheet('menu')}>
                <Menu size={18} aria-hidden="true" />
                <span className="docs-bar-where">
                  <span className="docs-bar-label">{crumbs.length ? crumbs[crumbs.length - 1].title : number || 'Toolbox'}</span>
                  <span className="docs-bar-here">{title}</span>
                </span>
              </button>
              <button type="button" className="docs-bar-search" aria-label={say('Search the toolbox')} onClick={() => setSheet('search')}>
                <Search size={18} aria-hidden="true" />
              </button>
            </header>
          ) : (
            <aside className="docs-side" ref={setSide}>
              <div className="docs-side-glass" data-peek-edge="" aria-hidden="true" />
              <ToolboxNav topology={topology} activeSlug={slug} variant="panel" />
            </aside>
          )}

          <div className="docs-main">
            {/* Keyed by page: each page arrives (docs.css, docs-arrive). */}
            <article className="docs-article" key={slug} data-printed-from={`${say('From the {site} toolbox', { site: SITE_NAME })} · ${SITE_HOST}/toolbox`}>
              <ArticleHead crumbs={crumbs} number={number} title={title} description={description} />

              <ChecklistProvider pageKey={slug} ast={page?.ast}>
                <div className="docs-body" onClick={handleBodyClick} aria-busy={page ? undefined : 'true'}>
                  {page ? <DocsNode node={page.ast} /> : null}
                </div>
                <ChecklistBar />
              </ChecklistProvider>

              {checked && <p className="docs-checked">{say('Last checked on {day}', { day: inWords(checked, LOCALE) })}</p>}

              {page && <RemarkLine key={slug} slug={slug} />}

              <footer className="docs-footer">
                {prev != null && (
                  <DocsLink href={pathOf(prev)} internal>
                    <span className="docs-pn docs-pn-prev">
                      <ArrowLeft size={16} aria-hidden="true" />
                      <span className="docs-pn-text">
                        <span className="docs-pn-label">{say('Previous')}</span>
                        <span className="docs-pn-title">{navTitle(prev)}</span>
                      </span>
                    </span>
                  </DocsLink>
                )}
                {next != null && (
                  <DocsLink href={pathOf(next)} internal>
                    <span className="docs-pn docs-pn-next">
                      <span className="docs-pn-text">
                        <span className="docs-pn-label">{say('Next')}</span>
                        <span className="docs-pn-title">{navTitle(next)}</span>
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </DocsLink>
                )}
              </footer>
            </article>

            {page ? <DocsTocRail ast={page.ast} scrollContainerRef={scrollRef} /> : null}
          </div>
        </div>
      </div>

      {/* The phone's menu. A sibling of the scroller inside the route slide
          (CLAUDE.md rule 11), so it rides the page transition and is
          clipped with the page. */}
      {!compact && <PagePeek zone={side} resolve={peekPage} render={drawPeek} foot={peekFoot} measure={peekMeasure} onOpen={openPeeked} />}

      {compact && sheet && (
        <div ref={sheetRef} tabIndex={-1} className="docs-sheet" role="dialog" aria-modal="true" aria-label={say('Toolbox pages')}>
          <ToolboxNav topology={topology} activeSlug={slug} variant="sheet" focusSearch={sheet === 'search'} onNavigate={() => setSheet(null)} onClose={closeSheet} />
        </div>
      )}
    </>
  );
}

/**
 * The way down to a page, without the page itself: its level, its phase,
 * the chapter it is in (topology.js). Each step links to its page when it
 * has one; a level's own page has nothing above it to show.
 */
function crumbsFor(slug) {
  return trailOf(topology, slug).map((t) => ({ title: t.title, href: t.slug != null ? pathOf(t.slug) : null }));
}
function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function NotFound({ slug }) {
  const transitionNavigate = useTransitionNavigate();
  return (
    <div className="docs-not-found">
      <h1>{say('Page not found')}</h1>
      <p>{say('“{page}” isn\'t part of the toolbox.', { page: slug })}</p>
      <a
        href="/toolbox"
        onClick={(e) => { e.preventDefault(); transitionNavigate('/toolbox'); }}
      >
        {say('Back to the toolbox')}
      </a>
    </div>
  );
}
