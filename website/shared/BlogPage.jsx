import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import useScrollSpy from '../lib/hooks/useScrollSpy';
import useTransitionNavigate from '../lib/hooks/useTransitionNavigate';
import { useTransitionState } from './motion/TransitionContext';
import { renderMarkdown } from '../lib/utils/renderMarkdown';
import { useBackdropTarget } from './backdrop/useBackdrop';
import { BLOG_DECK, blogIdxForSection } from './backdrop/decks';
import IllustrationClip from './IllustrationClip';
import { useContentVersion } from '../lib/contentVersion';

/**
 * BlogPage — the layout of /neoflix: a navy index beside frosted
 * sections on the video backdrop.
 *
 * Native React rebuild of the original Framer blog-style page. Content
 * stays in the page's content.js (markdown strings). /publications used
 * this layout until 2026-12 and now has its own (pages/publications/
 * PublicationsIndex.jsx); both publish the same backdrop target ('blog'),
 * which is why moving between them crossfades the video.
 *
 * The backdrop isn't rendered here — it lives at BackdropProvider level
 * so it persists across transitions between the two blog routes and
 * only the foreground slides horizontally. This component publishes a
 * single target ('blog') whose topIdx tracks the active scroll-spy
 * section. When no section is resolved the target is null and the
 * backdrop's BlogBackdrop fades the cell out.
 */
// Two-column blog stagger. The outer RouteSlider already slides the
// whole page; this adds an internal translateX on just one of the two
// columns so they arrive at different times. Matches the old VT-era
// choreography:
//   direction > 0 (new from right) → sidebar leads, article trails
//   direction < 0 (new from left)  → article leads, sidebar trails
// The leader rides the outer slide without extra motion; the trailer
// gets an additional inner slide from STAGGER_OFFSET → 0, delayed so
// it lands after the outer slide settles.
const STAGGER_OFFSET = '40%';
const STAGGER_DELAY = 0.25;
const STAGGER_DURATION = 0.5;
const STAGGER_EASE = [0.4, 0, 0.2, 1];
export default function BlogPage({ sections, scrollTo, pageTitle }) {
  // The Studio's preview can change the words under this page (lib/contentVersion.js).
  useContentVersion();
  // Internal scroll container. BlogPage renders inside RouteSlider,
  // which is `position: fixed; inset: 0` — window never scrolls under
  // that layout, so the page scrolls on this inner element instead.
  const scrollRef = useRef(null);

  // Capture the slide direction at mount. BlogPage is keyed by
  // pathname in AnimatePresence, so a fresh mount = a fresh arrival;
  // the direction at that instant is the one that staged this entry.
  // Reading directly from context on every render would let a later
  // navigation (which mutates context direction before the next
  // transition starts) retroactively change our stagger half-way.
  const { direction } = useTransitionState();
  const [entryDir] = useState(direction);
  const sidebarTrails = entryDir < 0;
  const articleTrails = entryDir > 0;

  // Synchronously place the internal scroll container at the right spot
  // on mount and whenever the route's `scrollTo` changes. useLayoutEffect
  // fires before paint so the page renders already at the target — no
  // retained scroll from the previous page bleeding through.
  //
  // Target resolution:
  //   1. `scrollTo` prop (route-configured, e.g. /contact → "contact")
  //   2. URL hash on mount (direct visits like /neoflix#collab)
  //   3. Otherwise top of page
  //
  // Defaulting to 0 (rather than leaving scroll alone) is the fix for
  // "/publications' midway scroll leaking into /neoflix": each blog
  // route mounts fresh at its intended anchor.
  //
  // behavior: 'instant' is explicit; 'auto' defers to CSS scroll-behavior
  // and can silently smooth-animate, which is the exact diagonal motion
  // this effect exists to prevent. Placed before useScrollSpy so the
  // spy's initial calc() reads the post-scroll rects and picks the
  // correct active section first try.
  //
  // Intentionally not depending on `location.hash`: the sidebar updates
  // the hash via history.replaceState as the user scrolls, and we don't
  // want that to yank the viewport back to the anchor.
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const hashId = typeof window !== 'undefined' ? window.location.hash.slice(1) : '';
    const targetId = scrollTo || hashId;
    let top = 0;
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        const navbarOffset = 96;
        const containerTop = container.getBoundingClientRect().top;
        const elTop = el.getBoundingClientRect().top;
        top = elTop - containerTop + container.scrollTop - navbarOffset;
      }
    }
    container.scrollTo({ top, behavior: 'instant' });
  }, [scrollTo]);

  const sectionIds = sections.map((s) => s.id);
  const active = useScrollSpy(sectionIds, 120, scrollRef);
  const [hovered, setHovered] = useState(null);

  const activeIdx = blogIdxForSection(active);
  useBackdropTarget(
    'blog',
    activeIdx >= 0 ? { kind: 'video', deck: BLOG_DECK, topIdx: activeIdx } : null
  );

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevH = html.style.backgroundColor;
    const prevB = body.style.backgroundColor;
    html.style.backgroundColor = 'var(--cool-page)';
    body.style.backgroundColor = 'var(--cool-page)';
    return () => {
      html.style.backgroundColor = prevH;
      body.style.backgroundColor = prevB;
    };
  }, []);

  // Intercept clicks on internal toolbox/article links inside the
  // markdown body so they route through the direction-aware slide
  // instead of triggering a full page reload. renderMarkdown tags
  // every internal `/toolbox/...` and `/neoflix/...` anchor with
  // `data-internal="true"` for exactly this handler.
  const transitionNavigate = useTransitionNavigate();
  const handleBodyClick = useCallback((e) => {
    const link = e.target.closest('a[data-internal]');
    if (!link) return;
    e.preventDefault();
    transitionNavigate(link.getAttribute('href'));
  }, [transitionNavigate]);

  const handleSidebarClick = (id) => {
    const container = scrollRef.current;
    const el = document.getElementById(id);
    if (!container || !el) return;
    const navbarOffset = 96;
    const containerTop = container.getBoundingClientRect().top;
    const elTop = el.getBoundingClientRect().top;
    const top = elTop - containerTop + container.scrollTop - navbarOffset;
    container.scrollTo({ top, behavior: 'smooth' });
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <div
      ref={scrollRef}
      style={{
        position: 'absolute',
        inset: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 1480,
          margin: '0 auto',
          padding: '104px 24px 120px',
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 284px) minmax(0, 900px)',
          columnGap: 46,
          alignItems: 'start',
        }}
        className="blog-grid"
      >
        {/* Sticky sidebar. Tagged with data-blog-sidebar for styling
            hooks; slides as part of the page's RouteSlider wrapper,
            plus an optional inner translate when it trails. */}
        <motion.aside
          data-blog-sidebar="true"
          initial={sidebarTrails ? { x: `-${STAGGER_OFFSET}` } : false}
          animate={sidebarTrails ? { x: 0 } : undefined}
          transition={sidebarTrails ? { duration: STAGGER_DURATION, delay: STAGGER_DELAY, ease: STAGGER_EASE } : undefined}
          style={{
            position: 'sticky',
            top: 104,
            backgroundColor: '#0e1c31',
            border: '1px solid var(--edge-1d)',
            borderRadius: 12,
            padding: '56px 22px',
            color: '#f5f9fc',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: 'min(620px, calc(100vh - 148px))',
          }}
        >
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {sections.map((s, idx) => {
              const isActive = s.id === active;
              const isHovered = hovered === s.id;
              const markerWidth = isActive ? 26 : isHovered ? 14 : 4;
              const markerColor = isActive
                ? '#ffffff'
                : isHovered
                ? '#c4ccd6'
                : '#666f7c';
              const textColor = isActive
                ? '#ffffff'
                : isHovered
                ? '#c4ccd6'
                : '#666f7c';
              // Divider above the Contact pin in the /neoflix index.
              const dividerAbove = s.id === 'contact' && idx > 0;
              return (
                <React.Fragment key={s.id}>
                  {dividerAbove && (
                    <li aria-hidden="true" style={{ listStyle: 'none', padding: '10px 0' }}>
                      <div
                        style={{
                          height: 1,
                          background: 'rgba(255, 255, 255, 0.1)',
                          margin: '0 8px',
                        }}
                      />
                    </li>
                  )}
                  <li>
                    <motion.button
                      type="button"
                      onClick={() => handleSidebarClick(s.id)}
                      onMouseEnter={() => setHovered(s.id)}
                      onMouseLeave={() => setHovered((h) => (h === s.id ? null : h))}
                      animate={{ color: textColor }}
                      transition={{ color: { duration: 0.32, ease: [0.4, 0, 0.2, 1] } }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 8px',
                        border: 'none',
                        background: 'transparent',
                        fontSize: 14,
                        lineHeight: 1.4,
                        fontWeight: isActive ? 700 : isHovered ? 600 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        transition: 'font-weight 0.25s ease',
                      }}
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={{ width: markerWidth, backgroundColor: markerColor }}
                        transition={{
                          width: { type: 'spring', stiffness: 320, damping: 26 },
                          backgroundColor: { duration: 0.3 },
                        }}
                        style={{
                          display: 'inline-block',
                          height: 2,
                          borderRadius: 1,
                          flexShrink: 0,
                        }}
                      />
                      <span>{s.title}</span>
                    </motion.button>
                  </li>
                </React.Fragment>
              );
            })}
          </ul>

        </motion.aside>

        {/* Content column */}
        {pageTitle ? <h1 className="sr-only">{pageTitle}</h1> : null}
        <motion.article
          initial={articleTrails ? { x: STAGGER_OFFSET } : false}
          animate={articleTrails ? { x: 0 } : undefined}
          transition={articleTrails ? { duration: STAGGER_DURATION, delay: STAGGER_DELAY, ease: STAGGER_EASE } : undefined}
          style={{ display: 'flex', flexDirection: 'column', gap: 40 }}
        >
          {sections.map((section) => {
            const parsed = parseSectionContent(section.content || '', {
              video: section.video,
              videoAfterParagraph: section.videoAfterParagraph,
            });
            return (
              <section
                key={section.id}
                id={section.id}
                className="blog-section blog-section--plain"
                style={{
                  position: 'relative',
                  borderRadius: 0,
                  padding: 0,
                  scrollMarginTop: 96,
                  opacity: 1,
                  isolation: 'isolate',
                  overflow: 'visible',
                }}
              >
                <div className="blog-section__lead blog-section__lead--plain">
                  <div className="blog-section__header">
                    <h2
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        margin: 0,
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 14,
                        flexWrap: 'wrap',
                        color: '#f8fbff',
                        letterSpacing: 0,
                        lineHeight: 1.08,
                        textShadow: '0 2px 14px rgba(8, 17, 24, 0.24)',
                      }}
                    >
                      <span style={{ fontWeight: 740, fontSize: 38 }}>
                        {section.title}
                      </span>
                    </h2>
                  </div>

                </div>

                <div className="blog-section__content">
                  <div aria-hidden="true" className="blog-section__content-wash" />

                {parsed.bodyHtmlBefore && (
                  <div
                    className="blog-body"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: 16,
                      lineHeight: 1.8,
                      color: '#383437',
                      maxWidth: 620,
                      marginTop: 0,
                    }}
                    dangerouslySetInnerHTML={{ __html: parsed.bodyHtmlBefore }}
                    onClick={handleBodyClick}
                  />
                )}
                {section.video && (
                  <InlineVideo src={section.video} />
                )}
                {parsed.bodyHtmlAfter && (
                  <div
                    className="blog-body"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: 16,
                      lineHeight: 1.8,
                      color: '#383437',
                      maxWidth: 620,
                      marginTop: section.video ? 24 : 0,
                    }}
                    dangerouslySetInnerHTML={{ __html: parsed.bodyHtmlAfter }}
                    onClick={handleBodyClick}
                  />
                )}
                </div>
              </section>
            );
          })}
          {/* Bottom scroll spacer: lets the last (possibly short) post
              scroll up far enough to align with the sticky sidebar top
              instead of getting pinned at the end of the scroll range. */}
          <div aria-hidden="true" style={{ minHeight: 'calc(100vh - 200px)' }} />
        </motion.article>
      </div>

      <style>{`
        .blog-section {
          z-index: 0;
        }
        .blog-section__lead {
          position: relative;
          z-index: 1;
          isolation: isolate;
          margin-bottom: 2px;
        }
        .blog-section__header {
          position: relative;
          z-index: 3;
          margin: 0 72px -1px 0;
          padding: 42px 54px 34px;
          background: transparent;
          border: 0;
          border-radius: 0;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        .blog-section--plain .blog-section__header {
          margin: 0 0 -1px;
          background:
            linear-gradient(to bottom, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.08));
          border: 1px solid rgba(255, 255, 255, 0.24);
          border-bottom: 0;
          border-radius: 8px 8px 0 0;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        .blog-section__content {
          position: relative;
          z-index: 2;
          padding: 44px 54px 88px;
          isolation: isolate;
          border-radius: 8px;
          overflow: hidden;
        }
        .blog-section--plain .blog-section__content {
          border-radius: 0 0 8px 8px;
        }
        .blog-section__content-wash {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background: rgba(245, 249, 252, 0.9);
          mix-blend-mode: screen;
          border-radius: 8px;
        }
        .blog-section--plain .blog-section__content-wash {
          border-radius: 0 0 8px 8px;
        }
        @media (max-width: 900px) {
          .blog-grid {
            grid-template-columns: 1fr !important;
            row-gap: 16px;
            padding: 96px 16px 80px !important;
          }
          /* Above the article rather than beside it (a portrait tablet):
             only as tall as its list, not the side column's full height. */
          .blog-grid aside {
            position: static !important;
            min-height: 0 !important;
            padding: 28px 22px !important;
          }
          .blog-grid section.blog-section {
            padding: 0 !important;
          }
          .blog-section__header {
            margin: 0 20px -1px 0;
            padding: 32px 24px 28px;
          }
          .blog-section__content {
            padding: 32px 24px 40px;
          }
        }
        .blog-body {
          position: relative;
          z-index: 1;
        }
        .blog-body p { margin: 0 0 1.35em 0; }
        .blog-body p:last-child { margin-bottom: 0; }
        .blog-body a { color: #529c9c; text-decoration: underline; text-underline-offset: 2px; transition: color 0.2s; }
        .blog-body a:hover { color: #48c1c4; }
        .blog-body strong { font-weight: 700; color: #383437; }
        .blog-body em { font-style: italic; }
        .blog-body h2 {
          font-weight: 700; color: #383437; font-size: 24px;
          letter-spacing: 0; line-height: 1.32;
          margin: 44px 0 18px;
        }
        .blog-body h3 {
          font-weight: 700; color: #383437; font-size: 20px;
          line-height: 1.4; margin: 36px 0 16px;
        }
        .blog-body ul, .blog-body ol { padding-left: 1.4em; margin: 0 0 1.35em; }
        .blog-body ul li { margin-bottom: 12px; }
        .blog-body ol li { margin-bottom: 12px; }
        .blog-body ul li::marker { color: #48c1c4; }
        .blog-body hr {
          border: 0; border-top: 1px solid rgba(56, 52, 55, 0.12);
          margin: 32px 0;
        }
      `}</style>
    </div>
  );
}

/* ── Content parsing ────────────────────────────────────────────────── */
// The body as HTML, split around the section's inline video when it has
// one (after paragraph `videoAfterParagraph`).
function parseSectionContent(content, opts = {}) {
  const { video, videoAfterParagraph } = opts;
  const body = content;
  if (video && Number.isFinite(videoAfterParagraph) && videoAfterParagraph > 0) {
    const paragraphs = body.split(/\n\s*\n+/);
    const split = Math.min(videoAfterParagraph, paragraphs.length);
    return {
      bodyHtmlBefore: renderMarkdown(paragraphs.slice(0, split).join('\n\n')),
      bodyHtmlAfter: renderMarkdown(paragraphs.slice(split).join('\n\n')),
    };
  }
  return { bodyHtmlBefore: renderMarkdown(body), bodyHtmlAfter: '' };
}

/* ── Inline illustrative video ──────────────────────────────────────── */
/**
 * The clip inside a product section is a moving illustration: silent,
 * six seconds, looping, with nothing to control. IllustrationClip
 * renders it as a <video> with every media affordance opted out (see
 * that component's header for the canvas-era history).
 *
 * Playback is scroll-gated: the clip only plays while its frame is on
 * screen.
 */
function InlineVideo({ src }) {
  const frameRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={frameRef}
      style={{ maxWidth: 620, margin: '26px 0', borderRadius: 8, overflow: 'hidden', boxShadow: '0 4px 16px rgba(28,54,100,0.1)' }}
    >
      <IllustrationClip
        src={src}
        play={inView}
        preload="metadata"
        style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '3 / 2', objectFit: 'cover', background: '#000' }}
      />
    </div>
  );
}
