/**
 * SitePeek.jsx — the thumbnail of a site page (Home, Neoflix, Publications,
 * Search & sharing) when the mouse rests on it in the sidebar: TreePeek.jsx
 * hands these to PagePeek alongside the toolbox's pages.
 *
 * A site page is not a document the Studio can compile and draw, as it
 * does a toolbox page: it is the site itself, a choreographed scroll on a
 * video. So the thumbnail is the real thing — the page as it is live now,
 * in a frame set at a laptop's width and shrunk into the window. Her
 * unsaved changes are not on it (the footer says so when she has some):
 * the editor's own previews are where those show.
 *
 * Search & sharing is not a page of the site but how the pages appear
 * elsewhere, so its thumbnail is the homepage as Google lists it and as a
 * shared link shows it — the editor's own two previews, from her working
 * copy.
 *
 * The live pages are loaded ONCE, in the background, a little after the
 * Studio opens (SiteFrames, below), and kept: a frame built when the
 * thumbnail opens took the better part of two seconds to fetch and draw
 * the site, which is longer than anyone rests on a row. The kept frames
 * sit in a layer of their own above the thumbnail, laid exactly over its
 * window frame by frame, shown only while their page is in it; their
 * videos pause whenever they are not. A row rested on before its frame
 * has loaded asks for it at once; until then the window shows the page's
 * name. A frame older than FRESH_MS is reloaded the next time it is put
 * away, so a Studio left open all day doesn't show a morning's page.
 *
 * The frames are same-origin (`frame-src 'self'` in netlify.toml), take no
 * pointer and no focus, and are sandboxed so the page in them can't
 * navigate the Studio.
 *
 * Until its live page is there — the first moments after the Studio
 * opens, or a frame reloading — the window shows a snapshot of the page
 * baked into the Studio (assets/site-peeks/, made by
 * scripts/bake-site-peeks.mjs), and the live page fades in over it when
 * it arrives. A snapshot a little out of date does no harm: it is only
 * ever on screen for a moment. Without one, the page's name stands in.
 */
import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { Globe, Search } from 'lucide-react';
import { useJsFile } from '../site/useJsFile.js';
import { GooglePreview, SocialPreview, ROUTES_FILE, OG_IMAGE } from '../site/SeoEditor.jsx';
import { clampDescription, canonicalUrl } from '../../../shared/routeMeta.js';
import { assetUrl } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import homeShot from '../assets/site-peeks/home.jpg';
import neoflixShot from '../assets/site-peeks/neoflix.jpg';
import publicationsShot from '../assets/site-peeks/publications.jpg';
import '../styles/site.css';

// `live`: the address it is shown under; `frame`: the one loaded (the
// built site answers /neoflix with a redirect to /neoflix/ — a round trip
// saved).
export const SITE_PEEKS = {
  home: { title: 'Homepage', live: '/', frame: '/', shot: homeShot, files: ['website/pages/home/'] },
  neoflix: { title: 'Neoflix', live: '/neoflix', frame: '/neoflix/', shot: neoflixShot, files: ['website/pages/neoflix/'] },
  publications: { title: 'Publications', live: '/publications', frame: '/publications/', shot: publicationsShot, files: ['website/pages/publications/', 'website/public/papers/'] },
  seo: { title: 'Search & sharing', live: null, files: [ROUTES_FILE] },
};
const LIVE = Object.keys(SITE_PEEKS).filter((k) => SITE_PEEKS[k].live);

// The page is drawn as a laptop shows it, then shrunk to the window's paper.
const FRAME_W = 1440;
const FRAME_H = 900;
const PREWARM_MS = 2500; // after the thumbnails are ready, before the first frame loads
const NEXT_MS = 400; // between one frame being ready and the next starting
const FRESH_MS = 10 * 60 * 1000;
const FADE_MS = 220; // a live page arriving over the snapshot

const negate = (pad) =>
  String(pad || 0)
    .split(/\s+/)
    .map((v) => (parseFloat(v) ? `-${v}` : '0'))
    .join(' ');

// Which frames have been asked for — by the warm-up, or by a row rested on first.
const asked = { list: [], subs: new Set() };
function want(which) {
  if (!SITE_PEEKS[which]?.live || asked.list.includes(which)) return;
  asked.list = [...asked.list, which];
  asked.subs.forEach((f) => f());
}
const subscribe = (f) => (asked.subs.add(f), () => asked.subs.delete(f));
const wanted = () => asked.list;

/** The top of the site page, set on PagePeek's `paper`. */
export function SiteSheet({ which, paper }) {
  const site = SITE_PEEKS[which];
  if (!site) return null;
  if (!site.live) return <SeoSheet />;
  return <LiveSlot which={which} title={site.title} shot={site.shot} paper={paper} />;
}

/** Where the kept frame is laid (SiteFrames): the baked snapshot until it is. */
function LiveSlot({ which, title, shot, paper }) {
  useEffect(() => want(which), [which]);
  const scale = paper.width / FRAME_W;
  return (
    <div className="st-sitepeek" data-site-slot={which} style={{ margin: negate(paper.pad), height: FRAME_H * scale }}>
      {shot ? (
        <img className="st-sitepeek-shot" src={shot} alt="" draggable="false" />
      ) : (
        <div className="st-sitepeek-wait">
          <strong>{title}</strong>
          <span>Opening the live page…</span>
        </div>
      )}
    </div>
  );
}

const media = (frame, play) => {
  try {
    frame.contentDocument?.querySelectorAll('video').forEach((v) => {
      if (!play) v.pause();
      else if (v.autoplay) v.play().catch(() => {});
    });
  } catch {
    // a frame that is mid-reload has no document to reach
  }
};
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/**
 * The kept frames: loaded one after another once the Studio has settled,
 * and laid over the thumbnail's window whenever their page is in it.
 */
export function SiteFrames() {
  const list = useSyncExternalStore(subscribe, wanted);
  const state = useRef({}); // which → { clip, frame, ready, shown, at }

  // The warm-up: the first a moment after the thumbnails are, each next
  // one once the one before is ready.
  const warm = useRef(0);
  const warmNext = () => {
    clearTimeout(warm.current);
    warm.current = setTimeout(() => {
      const next = LIVE.find((k) => !asked.list.includes(k));
      if (next) want(next);
    }, NEXT_MS);
  };
  useEffect(() => {
    warm.current = setTimeout(() => want(LIVE[0]), PREWARM_MS);
    return () => clearTimeout(warm.current);
  }, []);

  const loaded = async (which) => {
    const s = state.current[which];
    if (!s?.frame) return;
    try {
      await s.frame.contentDocument?.fonts?.ready;
    } catch {
      // no document: it is drawn as it is
    }
    await nextFrame();
    if (!s.shown) media(s.frame, false);
    s.ready = true;
    s.at = Date.now();
    warmNext();
  };

  // Lay each frame over its slot while its page is in the window.
  useEffect(() => {
    let raf = 0;
    let idle = 0;
    const tick = () => {
      let any = false;
      for (const which of Object.keys(state.current)) {
        const s = state.current[which];
        if (!s.clip || !s.frame) continue;
        const slot = document.querySelector(`.docs-peek-layer [data-site-slot="${which}"]`);
        // When the window first showed this page (the snapshot, perhaps).
        if (slot && !slot.dataset.since) slot.dataset.since = String(performance.now());
        const view = s.ready ? slot?.closest('.docs-peek-view') : null;
        if (!view) {
          if (s.shown) {
            s.shown = false;
            s.clip.style.visibility = 'hidden';
            media(s.frame, false);
            if (Date.now() - s.at > FRESH_MS) {
              s.ready = false;
              try {
                s.frame.contentWindow.location.reload();
              } catch {
                // left as it is; the next show still draws it
              }
            }
          }
          continue;
        }
        any = true;
        const v = view.getBoundingClientRect();
        const r = slot.getBoundingClientRect();
        const card = view.closest('.docs-peek-card');
        s.clip.style.transform = `translate3d(${v.left}px, ${v.top}px, 0)`;
        s.clip.style.width = `${v.width}px`;
        s.clip.style.height = `${v.height}px`;
        s.frame.style.transform = `translate3d(${r.left - v.left}px, ${r.top - v.top}px, 0) scale(${r.width / FRAME_W})`;
        const now = performance.now();
        if (!s.shown) {
          s.shown = true;
          // Ready as the window opened: simply there. Arriving while the
          // snapshot was already showing: fade in over it.
          s.fade = now - Number(slot.dataset.since) > 60 ? now : null;
          s.clip.style.visibility = 'visible';
          media(s.frame, true);
        }
        let opacity = card ? Number(getComputedStyle(card).opacity) : 1;
        if (s.fade != null) {
          const k = Math.min((now - s.fade) / FADE_MS, 1);
          opacity *= k * k * (3 - 2 * k);
          if (k >= 1) s.fade = null;
        }
        s.clip.style.opacity = String(opacity);
      }
      // Every frame while one is showing; a few times a second otherwise.
      if (any) raf = requestAnimationFrame(tick);
      else idle = setTimeout(() => (raf = requestAnimationFrame(tick)), 120);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, []);

  return (
    <div className="st-siteframes" aria-hidden="true">
      {list.map((which) => (
        <div
          key={which}
          className="st-siteframe-clip"
          ref={(el) => {
            (state.current[which] ||= {}).clip = el;
          }}
        >
          <iframe
            className="st-siteframe"
            src={SITE_PEEKS[which].frame}
            title={`${SITE_PEEKS[which].title}, as it is live`}
            tabIndex={-1}
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            style={{ width: FRAME_W, height: FRAME_H }}
            ref={(el) => {
              (state.current[which] ||= {}).frame = el;
            }}
            onLoad={() => loaded(which)}
          />
        </div>
      ))}
    </div>
  );
}

/** The homepage in a search result and as a shared link, from her working copy. */
function SeoSheet() {
  const file = useJsFile(ROUTES_FILE);
  if (file.status !== 'ready') return <div className="st-sitepeek-seo" />;
  const siteName = STUDIO.siteName;
  const home = (file.get('ROUTE_META') || {})['/'] || {};
  const title = String(home.title || '').split('${SITE_NAME}').join(siteName);
  const description = clampDescription(home.description);
  return (
    <div className="st-sitepeek-seo">
      <h2>Search &amp; sharing</h2>
      <p className="st-sitepeek-seo-label">The homepage in Google</p>
      <GooglePreview url={canonicalUrl('/')} title={title} description={description} />
      <p className="st-sitepeek-seo-label">…and when a link to it is shared</p>
      <SocialPreview title={title} description={description} image={assetUrl(OG_IMAGE)} url={canonicalUrl('/')} />
    </div>
  );
}

const address = (path) => {
  const u = new URL(canonicalUrl(path));
  return u.host.replace(/^www\./, '') + (u.pathname === '/' ? '' : u.pathname);
};

/** The line under it: what the picture is, and whether her changes are in it. */
export function SiteFoot({ which, drafts }) {
  const site = SITE_PEEKS[which];
  if (!site) return null;
  const changed = Object.keys(drafts || {}).some((path) => site.files.some((f) => path.startsWith(f)));
  return (
    <>
      <span className="docs-peek-foot-main">
        {site.live ? <Globe size={12} aria-hidden="true" /> : <Search size={12} aria-hidden="true" />}
        {site.live ? `As it is live now · ${address(site.live)}` : 'Every page’s title, description and share card'}
      </span>
      {changed && (
        <span className="docs-peek-foot-meta">
          <span className="docs-peek-foot-note">{site.live ? 'Your unsaved changes aren’t on it' : 'Unsaved changes'}</span>
        </span>
      )}
    </>
  );
}
