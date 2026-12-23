import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { BookOpen, ChevronRight, Compass, Search, X } from 'lucide-react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { getPage, loadPages, navTitle, orderedSlugs, pageMeta, pagesReady, toolboxVersion, watchToolbox } from './docsIndex';
import { PRINT_SLUG, pathOf } from './address.js';
import { buildIndex, highlight, search } from './searchIndex';
import { blockLabel, locate, openFor, trailOf } from './topology';
import { say, sayCount } from '../../shared/say.js';

/**
 * ToolboxNav — the toolbox's navigation: a search field over the course.
 *
 * One component, two homes: the glass panel beside the article on a
 * laptop (`variant="panel"`) and the sheet a phone opens from its top bar
 * (`variant="sheet"`). Same tree, same search, same behaviour.
 *
 * The tree draws the toolbox as what it is (topology.js reads that out of
 * the table of contents):
 *   - BLOCKS — the welcome and the three levels. Each has a tile (its
 *     number), its name, and what it holds. One is open at a time: the
 *     one you are in, or the one you opened to look.
 *   - A RAIL hangs from the open block's tile. Level 2's three PHASES
 *     (Record, Reflect, Refine) are stations on it; the stretch you are
 *     on is lit.
 *   - CHAPTERS and their pages stand beside the rail, numbers in a column
 *     of their own so the titles line up. A chapter with pages under it
 *     folds; it opens when you are in it, and the others close.
 *   - The page you are on is marked by THE TAB: one slab of the article's
 *     own paper, that reaches across the gap and joins the
 *     article's edge — and glides to the next row when you move. It is a
 *     single element positioned from the active row's offset inside the
 *     tree (never viewport coordinates: CLAUDE.md rule 11), so it scrolls
 *     with the tree, follows a fold as it opens, and needs no portal.
 */


// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

/** Titles at once (they ship with the page); full text when the pages arrive. */
function useSearchIndex(topology) {
  const pages = useCallback(
    (withText) =>
      orderedSlugs.map((slug) => ({
        slug,
        title: navTitle(slug),
        description: pageMeta[slug]?.description || '',
        trail: trailOf(topology, slug)
          .map((t) => t.title)
          .join(' › '),
        ast: withText ? getPage(slug)?.ast : null,
      })),
    [topology],
  );
  // Changes only in the editor's preview tab, when the Studio sends her
  // working version (docsIndex.js): then the index is rebuilt from it.
  const version = useSyncExternalStore(watchToolbox, toolboxVersion, toolboxVersion);
  const [built, setBuilt] = useState(() => ({ version, full: pagesReady(), index: buildIndex(pages(pagesReady())) }));
  useEffect(() => {
    if (built.version === version && built.full) return undefined;
    if (pagesReady()) {
      setBuilt({ version, full: true, index: buildIndex(pages(true)) });
      return undefined;
    }
    let live = true;
    loadPages()
      .then(() => {
        if (live) setBuilt({ version, full: true, index: buildIndex(pages(true)) });
      })
      .catch(() => {
        /* titles still search */
      });
    return () => {
      live = false;
    };
  }, [built, version, pages]);
  return built.index;
}

function Marked({ text, query }) {
  return highlight(text, query).map((part, i) => (part.hit ? <mark key={i}>{part.text}</mark> : <React.Fragment key={i}>{part.text}</React.Fragment>));
}

// ---------------------------------------------------------------------------

export default function ToolboxNav({ topology, activeSlug, variant = 'panel', onNavigate, onClose, focusSearch = false }) {
  const transitionNavigate = useTransitionNavigate();
  const at = useMemo(() => locate(topology, activeSlug), [topology, activeSlug]);
  const way = useMemo(() => openFor(topology, activeSlug), [topology, activeSlug]);
  const blockKeys = useMemo(() => topology.map((b) => b.key), [topology]);

  // What is open: blocks (by key) and folding chapters (by slug), in one
  // set. Arriving on a page opens the way down to it and nothing else —
  // the tree looks the same however you got there.
  const [open, setOpen] = useState(() => new Set(way));
  useEffect(() => setOpen(new Set(way)), [way]);

  // Opening one closes its rivals: the other blocks, or the other chapters
  // of the block.
  const toggle = useCallback((key, rivals) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else {
        for (const r of rivals) next.delete(r);
        next.add(key);
      }
      return next;
    });
  }, []);

  const go = useCallback(
    (href) => {
      transitionNavigate(href);
      onNavigate?.();
    },
    [transitionNavigate, onNavigate],
  );

  // --- search ---------------------------------------------------------------
  const index = useSearchIndex(topology);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const results = useMemo(() => (query.trim() ? search(index, query, 10) : []), [index, query]);
  const searching = query.trim().length > 0;
  const inputRef = useRef(null);
  useEffect(() => setCursor(0), [query]);
  useEffect(() => {
    if (focusSearch) inputRef.current?.focus();
  }, [focusSearch]);

  // "/" and Ctrl/⌘+K reach the search from anywhere on the page.
  useEffect(() => {
    const onKey = (e) => {
      const el = inputRef.current;
      if (!el || el.offsetParent === null) return; // this copy isn't on screen
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        el.focus();
        el.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openResult = (r) => {
    setQuery('');
    go(`${pathOf(r.slug)}${r.id ? `#${r.id}` : ''}`);
  };
  const onSearchKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === 'Enter') {
      if (results[cursor]) {
        e.preventDefault();
        openResult(results[cursor]);
      }
    } else if (e.key === 'Escape') {
      if (query) {
        e.stopPropagation();
        setQuery('');
      } else if (onClose) onClose();
      else e.currentTarget.blur();
    }
  };

  // --- the tab ---------------------------------------------------------------
  const scrollRef = useRef(null);
  const treeRef = useRef(null);
  const tabRef = useRef(null);
  const placed = useRef(false);
  const glideUntil = useRef(0);
  const lastSlug = useRef(activeSlug);
  useLayoutEffect(() => {
    const host = treeRef.current;
    const tab = tabRef.current;
    if (!host || !tab) {
      placed.current = false;
      return undefined;
    }
    // The tab glides when you move to another page, and for the moment the
    // folds take to settle after it. Any later change of layout (a fold
    // you opened yourself, a resize) it follows at once: a tab that trails
    // its own row looks broken.
    if (lastSlug.current !== activeSlug) {
      lastSlug.current = activeSlug;
      glideUntil.current = performance.now() + 520;
    }
    const place = () => {
      let row = host.querySelector('[data-active]');
      // Folded away by hand? Then the tab marks what holds it: the chapter,
      // or the block.
      for (let shut = row?.closest('.docs-nav-sub:not([data-open])'); shut; shut = row?.closest('.docs-nav-sub:not([data-open])')) {
        row = shut.previousElementSibling;
      }
      for (const el of host.querySelectorAll('[data-tabbed]')) if (el !== row) el.removeAttribute('data-tabbed');
      if (!row) {
        tab.hidden = true;
        placed.current = false;
        return;
      }
      row.setAttribute('data-tabbed', '');
      const h = host.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      const glide = placed.current && performance.now() < glideUntil.current;
      tab.style.transition = glide ? '' : 'none';
      tab.hidden = false;
      tab.style.setProperty('--tab-y', `${Math.round(r.top - h.top)}px`);
      tab.style.setProperty('--tab-x', `${Math.round(r.left - h.left)}px`);
      tab.style.setProperty('--tab-h', `${Math.round(r.height)}px`);
      placed.current = true;
    };
    place();
    // Folds move the row a little every frame, and two folds trading places
    // can do it without the tree changing size — so follow it frame by
    // frame while they settle, and by size after that.
    const settled = performance.now() + 560;
    let raf = requestAnimationFrame(function follow() {
      place();
      if (performance.now() < settled) raf = requestAnimationFrame(follow);
    });
    const ro = new ResizeObserver(place);
    ro.observe(host);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [activeSlug, searching, topology, open]);

  // Keep the page you are on in view in the tree (the tree's own scroller
  // only — scrollIntoView would also move the article behind it).
  useEffect(() => {
    const scroller = scrollRef.current;
    const row = treeRef.current?.querySelector('[data-active]');
    if (!scroller || !row) return undefined;
    const t = setTimeout(() => {
      const s = scroller.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      const pad = 72;
      if (r.top < s.top + pad) scroller.scrollBy({ top: r.top - s.top - pad, behavior: 'smooth' });
      else if (r.bottom > s.bottom - pad) scroller.scrollBy({ top: r.bottom - s.bottom + pad, behavior: 'smooth' });
    }, 340); // after the folds have settled
    return () => clearTimeout(t);
  }, [activeSlug]);

  const listId = `docs-search-${variant}`;
  return (
    <div className="docs-nav" data-variant={variant}>
      <div className="docs-nav-head">
        <label className="docs-search">
          <Search size={15} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder={say('Search the toolbox')}
            aria-label={say('Search the toolbox')}
            role="combobox"
            aria-expanded={searching}
            aria-controls={listId}
            aria-activedescendant={searching && results[cursor] ? `${listId}-${cursor}` : undefined}
            autoComplete="off"
            spellCheck="false"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onSearchKey}
          />
          {query ? (
            <button type="button" className="docs-search-clear" aria-label={say('Clear the search')} onClick={() => { setQuery(''); inputRef.current?.focus(); }}>
              <X size={14} aria-hidden="true" />
            </button>
          ) : (
            variant === 'panel' && <kbd aria-hidden="true">/</kbd>
          )}
        </label>
        {onClose && (
          <button type="button" className="docs-nav-close" onClick={onClose} aria-label={say('Close the menu')}>
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="docs-nav-scroll" ref={scrollRef}>
        {searching ? (
          <div className="docs-results" id={listId} role="listbox" aria-label={say('Search results')}>
            {results.length === 0 && <p className="docs-results-none">{say('Nothing in the toolbox mentions “{words}”.', { words: query.trim() })}</p>}
            {results.map((r, i) => (
              <a
                key={`${r.slug}#${r.id}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === cursor}
                data-cursor={i === cursor || undefined}
                className="docs-result"
                href={`${pathOf(r.slug)}${r.id ? `#${r.id}` : ''}`}
                onMouseEnter={() => setCursor(i)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  openResult(r);
                }}
              >
                {r.trail && <span className="docs-result-trail">{r.trail}</span>}
                <span className="docs-result-title">
                  <Marked text={r.title} query={query} />
                  {r.heading && (
                    <span className="docs-result-heading">
                      {' › '}
                      <Marked text={r.heading} query={query} />
                    </span>
                  )}
                </span>
                {r.snippet && (
                  <span className="docs-result-snippet">
                    <Marked text={r.snippet} query={query} />
                  </span>
                )}
              </a>
            ))}
          </div>
        ) : (
          <nav className="docs-tree" ref={treeRef} aria-label={say('Toolbox pages')}>
            <div className="docs-nav-tab" ref={tabRef} hidden aria-hidden="true" data-sheet-tone="" />
            {topology.map((block, i) => (
              <Block key={block.key} block={block} first={i === 0} at={at} way={way} activeSlug={activeSlug} open={open} toggle={toggle} rivals={blockKeys} go={go} />
            ))}
          </nav>
        )}
      </div>
      <a
        className="docs-nav-print"
        href={pathOf(PRINT_SLUG)}
        onClick={(e) => {
          if (!plainClick(e)) return;
          e.preventDefault();
          go(pathOf(PRINT_SLUG));
        }}
      >
        {say('Print or save the toolbox')}
      </a>
    </div>
  );
}

const plainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

/**
 * What a row tells PagePeek (ToolboxPage.jsx mounts it): which page to show
 * when the mouse rests here — or, on the page you are already reading and
 * on a header that has no page, to show nothing.
 */
const peekOf = (slug, isActive) => (slug == null || isActive ? { 'data-peek-quiet': '' } : { 'data-peek': slug });

/** What a block holds, in a few words under its name. */
function metaOf(block, first, count) {
  if (block.kind === 'level') {
    const c = block.chapters;
    const level = say('Level {n}', { n: block.number });
    if (!c) return level;
    return `${level} · ${c.from === c.to ? say('chapter {n}', { n: c.from }) : say('chapters {from}–{to}', c)}`;
  }
  if (first) return say('Start here');
  return !count ? '' : sayCount(count, '{n} page', '{n} pages');
}

/** A level, or the welcome: its header, and under it the rail with its chapters. */
function Block({ block, first, at, way, activeSlug, open, toggle, rivals, go }) {
  const chapters = useMemo(() => block.groups.flatMap((g) => g.pages), [block]);
  const folding = useMemo(() => chapters.filter((p) => p.children.length).map((p) => p.slug), [chapters]);
  // One number column for the whole block, so the titles of every phase line up.
  const numWidth = useMemo(() => Math.max(0, ...chapters.map((p) => p.num.length)), [chapters]);
  const hasBody = chapters.length > 0 || block.groups.some((g) => g.title);
  const isOpen = hasBody && open.has(block.key);
  const here = at?.block === block;
  const isActive = block.slug != null && block.slug === activeSlug;
  const label = blockLabel(block);
  const meta = metaOf(block, first, chapters.length);
  const Icon = first ? Compass : BookOpen;
  const flip = () => toggle(block.key, rivals);

  const face = (
    <>
      <span className="docs-nav-tile" aria-hidden="true">
        {block.kind === 'level' ? block.number : <Icon size={16} />}
      </span>
      <span className="docs-nav-blocktext">
        <span className="docs-nav-blockname">{block.title}</span>
        {meta && <span className="docs-nav-blockmeta">{meta}</span>}
      </span>
    </>
  );

  return (
    <section className="docs-nav-block" data-kind={block.kind} data-here={here ? '' : undefined} data-open={isOpen ? '' : undefined} aria-label={label}>
      <div className="docs-nav-row docs-nav-blockhead" data-active={isActive ? '' : undefined} {...peekOf(block.slug, isActive)}>
        {block.slug != null ? (
          <a
            href={pathOf(block.slug)}
            aria-current={isActive ? 'page' : undefined}
            onClick={(e) => {
              if (!plainClick(e)) return;
              e.preventDefault();
              go(pathOf(block.slug));
            }}
          >
            {face}
          </a>
        ) : (
          // No page of its own: the header can only open and close.
          <button type="button" aria-expanded={isOpen} onClick={flip}>
            {face}
          </button>
        )}
        {hasBody && block.slug != null && (
          <button type="button" className="docs-nav-fold" data-peek-quiet="" aria-expanded={isOpen} aria-label={say(isOpen ? 'Hide what is in {name}' : 'Show what is in {name}', { name: label })} onClick={flip}>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        )}
      </div>
      {hasBody && (
        <div className="docs-nav-sub" data-open={isOpen ? '' : undefined} inert={isOpen ? undefined : ''}>
          <div>
            <div className="docs-nav-body">
              {block.groups.map((group) => {
                const phaseActive = group.slug != null && group.slug === activeSlug;
                return (
                  <div key={group.key} className="docs-nav-group" data-here={here && at.group === group ? '' : undefined}>
                    {group.title && (
                      <div className="docs-nav-row docs-nav-phase" data-active={phaseActive ? '' : undefined} {...peekOf(group.slug, phaseActive)}>
                        <a
                          href={pathOf(group.slug)}
                          aria-current={phaseActive ? 'page' : undefined}
                          onClick={(e) => {
                            if (!plainClick(e)) return;
                            e.preventDefault();
                            go(pathOf(group.slug));
                          }}
                        >
                          {group.title}
                        </a>
                      </div>
                    )}
                    <PageList pages={group.pages} depth={0} numWidth={numWidth} indents={NO_INDENTS} rivals={folding} way={way} activeSlug={activeSlug} open={open} toggle={toggle} go={go} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const NO_INDENTS = [];

/**
 * Chapters, or the pages of one. `numWidth` is how many characters the
 * widest number in the list has (0: nobody here is numbered); `indents`
 * are the number columns of the lists above, which a row repeats as empty
 * space — so a page's number starts exactly under its chapter's title.
 */
function PageList({ pages, depth, numWidth, indents, rivals, way, activeSlug, open, toggle, go }) {
  if (!pages.length) return null;
  return (
    <ul className="docs-nav-list" data-depth={depth}>
      {pages.map((page) => {
        const kids = page.children;
        const isActive = page.slug === activeSlug;
        const isOpen = kids.length > 0 && open.has(page.slug);
        const onPath = !isActive && way.includes(page.slug);
        return (
          <li key={page.slug}>
            <div className="docs-nav-row" data-active={isActive ? '' : undefined} data-on-path={onPath ? '' : undefined} {...peekOf(page.slug, isActive)}>
              <a
                href={pathOf(page.slug)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (!plainClick(e)) return;
                  e.preventDefault();
                  go(pathOf(page.slug));
                }}
              >
                {indents.map((w, i) => (
                  <span key={i} className="docs-nav-num" style={{ '--num': Math.max(1, w) }} aria-hidden="true" />
                ))}
                {numWidth > 0 && (
                  <span className="docs-nav-num" style={{ '--num': numWidth }}>
                    {page.num}
                  </span>
                )}
                <span className="docs-nav-text">{page.title}</span>
              </a>
              {kids.length > 0 && (
                <button
                  type="button"
                  className="docs-nav-fold"
                  data-peek-quiet=""
                  aria-expanded={isOpen}
                  aria-label={say(isOpen ? 'Hide the pages under {name}' : 'Show the pages under {name}', { name: page.name })}
                  onClick={() => toggle(page.slug, rivals)}
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              )}
            </div>
            {kids.length > 0 && (
              <div className="docs-nav-sub" data-open={isOpen ? '' : undefined} inert={isOpen ? undefined : ''}>
                <div>
                  <PageList
                    pages={kids}
                    depth={depth + 1}
                    numWidth={Math.max(0, ...kids.map((k) => k.num.length))}
                    indents={[...indents, numWidth]}
                    rivals={kids.filter((k) => k.children.length).map((k) => k.slug)}
                    way={way}
                    activeSlug={activeSlug}
                    open={open}
                    toggle={toggle}
                    go={go}
                  />
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
