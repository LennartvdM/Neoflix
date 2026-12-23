/**
 * usePaper.js — what a page of docs-content/ needs wherever it is drawn:
 * in the toolbox (ToolboxPage.jsx) or on its own (pages/own/OwnPage.jsx).
 */
import { useEffect, useLayoutEffect, useMemo, useReducer, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { getPage, hasPage, loadPages, pageMeta, pagesReady, resolveSlug, toolboxVersion, watchToolbox } from './docsIndex';
import { askedFor, markChanged } from './changedWords.js';
import { SITE_HOST } from '../../site.config.js';

const onLiveSite = () => window.location.hostname.replace(/^www\./, '') === SITE_HOST;

/** The page at `raw`, as far as it is here: `known` and `meta` at once, `page` when its text has come. */
export function usePage(raw) {
  // The toolbox a visitor reads never changes under them. The editor's
  // preview tab is the exception: the Studio hands it her working version
  // as she types (docsIndex.js, showDraft), and this redraws the page.
  const version = useSyncExternalStore(watchToolbox, toolboxVersion, toolboxVersion);
  const slug = resolveSlug(raw);
  // The compiled pages arrive as one bundle, fetched once when a visitor
  // first opens one of them (see docsIndex.js). After that getPage is
  // synchronous, so moving between pages never waits on anything.
  const [, rerender] = useReducer((n) => n + 1, 0);
  const hadPages = pagesReady();
  const known = hasPage(slug);
  useEffect(() => {
    if (!known) return undefined;
    if (pagesReady()) {
      // The bundle can land between this render and this effect (it is
      // requested before the page mounts). Then the render above drew an
      // empty body and nothing else is coming to redraw it.
      if (!hadPages) rerender();
      return undefined;
    }
    let live = true;
    loadPages()
      .then(() => { if (live) rerender(); })
      .catch(() => { /* the shell still renders from the manifest */ });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as soon as there is a page to draw
  }, [known]);
  // Someone asked to read a change before it is live came by a link that says
  // which passages to mark (changedWords.js). Only in a copy of the site.
  const { search } = useLocation();
  const text = getPage(slug);
  const page = useMemo(() => {
    const changed = text && search && !onLiveSite() ? askedFor(search) : null;
    return changed ? { ...text, ast: markChanged(text.ast, changed) } : text;
  }, [text, search]);
  return { slug, page, known, meta: pageMeta[slug], version };
}

/** The scroller of a page: at the top, or at the heading the address names; and everything unfolded on paper. */
export function usePaper(scrollRef, slug, hash, hasText) {
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTo({ top: headingAt(container, hash) ?? changedAt(container) ?? 0, behavior: 'instant' });
  }, [scrollRef, slug, hash]);

  // On a visitor's first page the text comes after the page itself, so a
  // link to a heading has nothing to go to until then.
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!hasText || !container || container.scrollTop > 0) return;
    const top = headingAt(container, hash) ?? changedAt(container);
    if (top !== null) container.scrollTo({ top, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the text arrives
  }, [hasText]);

  // A printed page can't be clicked open: unfold every expandable for the
  // print and fold back the ones the reader had closed.
  useEffect(() => {
    let opened = [];
    const before = () => {
      opened = [...(scrollRef.current?.querySelectorAll('details:not([open])') || [])];
      opened.forEach((d) => { d.open = true; });
    };
    const after = () => {
      opened.forEach((d) => { d.open = false; });
      opened = [];
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, [scrollRef]);
}

/** The same for the first passage that is marked as changed, with some of what comes before it; null when it is in sight already. */
function changedAt(container) {
  const el = container.querySelector('.docs-changed, .docs-card[data-changed]');
  if (!el) return null;
  const top = el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
  return top < container.clientHeight * 0.6 ? null : top - container.clientHeight * 0.25;
}

/** How far to scroll for the heading an address names (#some-heading), or null when it isn't there. */
function headingAt(container, hash) {
  const el = hash.length > 1 ? container.querySelector(`#${CSS.escape(hash.slice(1))}`) : null;
  if (!el) return null;
  const clear = parseFloat(getComputedStyle(el).scrollMarginTop) || 0; // what the bars above cover (docs.css)
  return el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - clear;
}
