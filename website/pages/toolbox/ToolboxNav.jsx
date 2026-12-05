import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { breadcrumbFor, getPage, loadPages, navTitle, orderedSlugs, pageMeta, pagesReady } from './docsIndex';
import { buildIndex, highlight, search } from './searchIndex';

/**
 * ToolboxNav — the toolbox's navigation: a search field over the page tree.
 *
 * One component, two homes: the glass panel beside the article on a
 * laptop (`variant="panel"`) and the sheet a phone opens from its top bar
 * (`variant="sheet"`). Same tree, same search, same behaviour.
 *
 * The tree
 *   - Sections are labels; a section whose first page carries its name
 *     makes the label that page's link.
 *   - A page with pages under it folds. It opens when you are on it or
 *     anywhere beneath it, and its siblings close (an accordion), so the
 *     tree always shows where you are and little else.
 *   - The page you are on is marked by THE TAB: one cream slab, the same
 *     paper as the article, that reaches across the gap and joins the
 *     article's edge — and glides to the next row when you move. It is a
 *     single element positioned from the active row's offset inside the
 *     tree (never viewport coordinates: CLAUDE.md rule 11), so it scrolls
 *     with the tree, follows a fold as it opens, and needs no portal.
 */

/**
 * Level 2 lists its three phases (RECORD, REFLECT, REFINE) as pages among
 * the numbered modules. They are siblings in the data, but they are meant
 * to hold the modules that follow them, the way "3. Safe, Simple & Small"
 * holds its sub-pages.
 */
const PHASE_MARKER_RE = /\/(record|reflect|refine)$/i;

export function regroupPhaseMarkers(items) {
  const out = [];
  let bucket = null;
  for (const item of items) {
    if (PHASE_MARKER_RE.test(item.slug || '')) {
      bucket = { ...item, children: [...(item.children || [])] };
      out.push(bucket);
    } else if (bucket) {
      bucket.children.push(item);
    } else {
      out.push(item);
    }
  }
  return out;
}

/** Sections as the tree draws them: { title, heading (a page or null), items }. */
function shape(sections) {
  return sections.map((section) => {
    const first = section.items[0];
    const named = first && first.title.trim().toLowerCase() === section.title.trim().toLowerCase();
    return {
      title: section.title,
      heading: named ? first : null,
      items: regroupPhaseMarkers(named ? section.items.slice(1) : section.items),
    };
  });
}

/** Every folding page on the way down to `activeSlug`, itself included. */
function pathTo(tree, activeSlug) {
  const walk = (items, trail) => {
    for (const item of items) {
      const kids = item.children || [];
      if (item.slug === activeSlug) return kids.length ? [...trail, item.slug] : trail;
      if (kids.length) {
        const hit = walk(kids, [...trail, item.slug]);
        if (hit) return hit;
      }
    }
    return null;
  };
  for (const section of tree) {
    const hit = walk(section.items, []);
    if (hit) return hit;
  }
  return [];
}

const hrefOf = (slug) => (slug ? `/toolbox/${slug}` : '/toolbox');

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

const trailOf = (slug) =>
  breadcrumbFor(slug)
    .slice(0, -1)
    .map((t) => t.title)
    .join(' › ');
/** Titles at once (they ship with the page); full text when the pages arrive. */
function useSearchIndex() {
  const pages = useCallback(
    (withText) =>
      orderedSlugs.map((slug) => ({
        slug,
        title: navTitle(slug),
        description: pageMeta[slug]?.description || '',
        trail: trailOf(slug),
        ast: withText ? getPage(slug)?.ast : null,
      })),
    [],
  );
  const [index, setIndex] = useState(() => buildIndex(pages(pagesReady())));
  const [full, setFull] = useState(pagesReady());
  useEffect(() => {
    if (full) return undefined;
    let live = true;
    loadPages()
      .then(() => {
        if (!live) return;
        setIndex(buildIndex(pages(true)));
        setFull(true);
      })
      .catch(() => {
        /* titles still search */
      });
    return () => {
      live = false;
    };
  }, [full, pages]);
  return index;
}

function Marked({ text, query }) {
  return highlight(text, query).map((part, i) => (part.hit ? <mark key={i}>{part.text}</mark> : <React.Fragment key={i}>{part.text}</React.Fragment>));
}

// ---------------------------------------------------------------------------

export default function ToolboxNav({ sections, activeSlug, variant = 'panel', onNavigate, onClose, focusSearch = false }) {
  const transitionNavigate = useTransitionNavigate();
  const tree = useMemo(() => shape(sections), [sections]);
  const activePath = useMemo(() => pathTo(tree, activeSlug), [tree, activeSlug]);

  // Which folds are open. Arriving on a page opens the way down to it and
  // nothing else — the tree looks the same however you got there.
  const [open, setOpen] = useState(() => new Set(activePath));
  useEffect(() => setOpen(new Set(activePath)), [activePath]);

  const toggle = useCallback((slug, siblings) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else {
        for (const s of siblings) next.delete(s);
        next.add(slug);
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
  const index = useSearchIndex();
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
    go(`${hrefOf(r.slug)}${r.id ? `#${r.id}` : ''}`);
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
      // Folded away by hand? Then the tab marks the fold that holds it.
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
  }, [activeSlug, searching, tree, open]);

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
            placeholder="Search the toolbox"
            aria-label="Search the toolbox"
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
            <button type="button" className="docs-search-clear" aria-label="Clear the search" onClick={() => { setQuery(''); inputRef.current?.focus(); }}>
              <X size={14} aria-hidden="true" />
            </button>
          ) : (
            variant === 'panel' && <kbd aria-hidden="true">/</kbd>
          )}
        </label>
        {onClose && (
          <button type="button" className="docs-nav-close" onClick={onClose} aria-label="Close the menu">
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="docs-nav-scroll" ref={scrollRef}>
        {searching ? (
          <div className="docs-results" id={listId} role="listbox" aria-label="Search results">
            {results.length === 0 && <p className="docs-results-none">Nothing in the toolbox mentions “{query.trim()}”.</p>}
            {results.map((r, i) => (
              <a
                key={`${r.slug}#${r.id}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === cursor}
                data-cursor={i === cursor || undefined}
                className="docs-result"
                href={`${hrefOf(r.slug)}${r.id ? `#${r.id}` : ''}`}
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
          <nav className="docs-tree" ref={treeRef} aria-label="Toolbox pages">
            <div className="docs-nav-tab" ref={tabRef} hidden aria-hidden="true" />
            {tree.map((section) => (
              <section key={section.title} className="docs-nav-section" aria-label={section.title}>
                <div className="docs-nav-label" data-active={section.heading && section.heading.slug === activeSlug ? '' : undefined}>
                  {section.heading ? (
                    <a
                      href={hrefOf(section.heading.slug)}
                      aria-current={section.heading.slug === activeSlug ? 'page' : undefined}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                        e.preventDefault();
                        go(hrefOf(section.heading.slug));
                      }}
                    >
                      {section.title}
                    </a>
                  ) : (
                    section.title
                  )}
                </div>
                <NavList items={section.items} depth={0} activeSlug={activeSlug} activePath={activePath} open={open} toggle={toggle} go={go} />
              </section>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

function NavList({ items, depth, activeSlug, activePath, open, toggle, go }) {
  const folding = useMemo(() => items.filter((it) => it.children?.length).map((it) => it.slug), [items]);
  return (
    <ul className="docs-nav-list" style={{ '--depth': depth }}>
      {items.map((item) => {
        const kids = item.children || [];
        const isActive = item.slug === activeSlug;
        const isOpen = kids.length > 0 && open.has(item.slug);
        const onPath = !isActive && activePath.includes(item.slug);
        return (
          <li key={item.slug}>
            <div className="docs-nav-row" data-active={isActive ? '' : undefined} data-on-path={onPath ? '' : undefined}>
              <a
                href={hrefOf(item.slug)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  go(hrefOf(item.slug));
                }}
              >
                {item.title}
              </a>
              {kids.length > 0 && (
                <button
                  type="button"
                  className="docs-nav-fold"
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Hide' : 'Show'} the pages under ${item.title}`}
                  onClick={() => toggle(item.slug, folding)}
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              )}
            </div>
            {kids.length > 0 && (
              <div className="docs-nav-sub" data-open={isOpen ? '' : undefined} inert={isOpen ? undefined : ''}>
                <div>
                  <NavList items={kids} depth={depth + 1} activeSlug={activeSlug} activePath={activePath} open={open} toggle={toggle} go={go} />
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
