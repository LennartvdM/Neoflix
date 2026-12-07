/**
 * visits.js — the beacon behind the Studio's visitor numbers.
 *
 * Tells the site's own server (studio/server/visits.js, at /api/visit) that
 * a page was shown, a paper's PDF downloaded, or a link to another site
 * followed. That is all it says, plus — for the first page of a visit —
 * which site linked here (host only) and whether the site was drawn for a
 * laptop, tablet or phone. The server adds it to the day's totals.
 *
 * No cookies, nothing kept in the browser, no identifier: two page views
 * can't be tied to each other or to anyone. So there is no consent to ask
 * for (CLAUDE.md, rule 8). It stays silent for visitors whose browser asks
 * not to be tracked (Do Not Track, Global Privacy Control), off the live
 * site (deploy previews, local copies), inside a frame (the Studio's page
 * thumbnails), in the Studio's preview tab, and in automated browsers.
 */
import { SITE_URL } from '../shared/routeMeta.js';
import { PREVIEW_WINDOW } from '../pages/toolbox/previewChannel.js';

const ENDPOINT = '/api/visit';
const SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./, '');

function quiet() {
  try {
    if (location.hostname.replace(/^www\./, '') !== SITE_HOST) return true;
    if (window.top !== window.self || window.name === PREVIEW_WINDOW) return true;
    if (navigator.webdriver) return true;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true) return true;
    return typeof navigator.sendBeacon !== 'function';
  } catch {
    return true;
  }
}
const off = quiet();

const send = (body) => {
  try {
    navigator.sendBeacon(ENDPOINT, JSON.stringify(body));
  } catch {
    // counting must never get in the way
  }
};

// The same three the site lays itself out for (useTabletLayout.js).
function device() {
  const w = window.visualViewport?.width ?? window.innerWidth;
  const touch = navigator.maxTouchPoints > 0 || window.matchMedia?.('(pointer: coarse)').matches;
  if (w < 600) return 'phone';
  return touch && w <= 1400 ? 'tablet' : 'laptop';
}

// The first page this load shows starts a visit — unless the load was a
// reload, or came from the site itself.
let first = true;
function arrival() {
  if (!first) return null;
  first = false;
  try {
    if (performance.getEntriesByType?.('navigation')[0]?.type === 'reload') return null;
    const from = document.referrer ? new URL(document.referrer).hostname : '';
    if (from.replace(/^www\./, '') === SITE_HOST) return null;
    return { a: 1, r: from };
  } catch {
    return { a: 1, r: '' };
  }
}

/** A page was shown (App.jsx calls this on every route). */
export function countView(pathname) {
  if (off) return;
  send({ p: pathname, d: device(), ...arrival() });
}

// Downloads of the papers, and links out, from wherever they are clicked.
if (!off && typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target?.closest?.('a[href]');
      if (!a) return;
      let url;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      const pdf = /^\/papers\/([^/]+\.pdf)$/.exec(url.pathname);
      if (url.origin === location.origin) {
        if (pdf) send({ t: 'download', f: pdf[1] });
      } else if (url.protocol === 'https:' || url.protocol === 'http:') {
        send({ t: 'out', h: url.hostname });
      }
    },
    { capture: true, passive: true }
  );
}
