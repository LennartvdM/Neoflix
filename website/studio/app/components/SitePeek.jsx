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
 * The frame is same-origin (`frame-src 'self'` in netlify.toml), takes no
 * pointer and no focus, and is sandboxed so the page in it can't navigate
 * the Studio. It exists only while the thumbnail is shown.
 */
import React, { useEffect, useState } from 'react';
import { Globe, Search } from 'lucide-react';
import { useJsFile } from '../site/useJsFile.js';
import { GooglePreview, SocialPreview, ROUTES_FILE, OG_IMAGE } from '../site/SeoEditor.jsx';
import { clampDescription, canonicalUrl } from '../../../shared/routeMeta.js';
import { assetUrl } from '../state/workspace.js';
import '../styles/site.css';

export const SITE_PEEKS = {
  home: { title: 'Homepage', live: '/', files: ['website/pages/home/'] },
  neoflix: { title: 'Neoflix', live: '/neoflix', files: ['website/pages/neoflix/'] },
  publications: { title: 'Publications', live: '/publications', files: ['website/pages/publications/', 'website/public/papers/'] },
  seo: { title: 'Search & sharing', live: null, files: [ROUTES_FILE] },
};

// The page is drawn as a laptop shows it, then shrunk to the window's paper.
const FRAME_W = 1440;
const FRAME_H = 900;
// A frame's `load` comes before the site has drawn its first screen.
const SETTLE_MS = 700;

const negate = (pad) =>
  String(pad || 0)
    .split(/\s+/)
    .map((v) => (parseFloat(v) ? `-${v}` : '0'))
    .join(' ');

/** The top of the site page, set on PagePeek's `paper`. */
export function SiteSheet({ which, paper }) {
  const site = SITE_PEEKS[which];
  if (!site) return null;
  if (!site.live) return <SeoSheet />;
  return <LiveFrame title={site.title} src={site.live} paper={paper} />;
}

function LiveFrame({ title, src, paper }) {
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!loaded) return undefined;
    const t = setTimeout(() => setReady(true), SETTLE_MS);
    return () => clearTimeout(t);
  }, [loaded]);
  const scale = paper.width / FRAME_W;
  return (
    <div className="st-sitepeek" style={{ margin: negate(paper.pad), height: FRAME_H * scale }}>
      <div className="st-sitepeek-wait" data-gone={ready || undefined}>
        <strong>{title}</strong>
        <span>Opening the live page…</span>
      </div>
      <iframe
        className="st-sitepeek-frame"
        src={src}
        title={`${title}, as it is live`}
        tabIndex={-1}
        aria-hidden="true"
        sandbox="allow-scripts allow-same-origin"
        referrerPolicy="no-referrer"
        data-ready={ready || undefined}
        style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})` }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

/** The homepage in a search result and as a shared link, from her working copy. */
function SeoSheet() {
  const file = useJsFile(ROUTES_FILE);
  if (file.status !== 'ready') return <div className="st-sitepeek-seo" />;
  const siteName = file.get('SITE_NAME') || 'Neoflix';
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
