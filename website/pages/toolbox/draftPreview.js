/**
 * draftPreview.js — the site's half of the Studio's tab preview.
 *
 * Runs only in the tab the Studio opened, or in the frame it draws beside
 * its editor (previewChannel.js; main.jsx checks the window's name), never
 * for a visitor. It asks the Studio for
 * the toolbox as the editor has it right now, hands that to the reader
 * (docsIndex.js, showDraft) and keeps handing it over as she types. The
 * rest of the tab is the site, untouched: its navbar, its backdrop, its
 * navigation, its phone layout when the window is narrow.
 *
 * A small label in the corner says which toolbox is on screen, because a
 * tab that looks exactly like the live site must not be mistaken for it.
 * It is built with plain DOM, outside React and outside the route slide:
 * it describes the tab, not a page.
 */
import { isPageHref, showDraft } from './docsIndex';
import { PREVIEW_CHANNEL } from './previewChannel';

let manifest = null;
let pages = {};
let label = '';

const SAYS = {
  waiting: ['#b9c2cf', 'Looking for the Studio…'],
  live: ['#3ecf8e', 'Preview · not published'],
  stale: ['#f2b84b', 'Preview · the Studio is closed'],
  alone: ['#f2b84b', 'The published site · the Studio isn’t open'],
};
const DETAIL = {
  waiting: () => '',
  live: () => `${label ? `${label}. ` : ''}What you write in the Studio shows here as you type. Visitors don’t see it until it is published.`,
  stale: () => 'This is the last version the Studio sent. Open the Studio again and it carries on.',
  alone: () => 'Open the Studio in another tab of this browser to see your working version here.',
};

let badge = null;
let quiet = false; // the Studio's own frame: the Studio says what it is
function say(state) {
  if (quiet) return;
  if (!badge) {
    badge = document.createElement('button');
    badge.type = 'button';
    badge.setAttribute('data-draft-preview', '');
    badge.style.cssText = [
      'position:fixed', 'left:14px', 'bottom:14px', 'z-index:2147483000', 'max-width:min(360px,calc(100vw - 28px))',
      'display:flex', 'align-items:flex-start', 'gap:9px', 'padding:8px 14px 8px 11px', 'border:0', 'border-radius:14px',
      'background:rgba(16,24,40,.92)', 'color:#fff', 'font:500 13px/1.35 Inter,system-ui,sans-serif', 'text-align:left',
      'box-shadow:0 10px 30px rgba(0,0,0,.28),0 0 0 1px rgba(255,255,255,.08) inset', 'cursor:pointer',
      '-webkit-backdrop-filter:blur(10px)', 'backdrop-filter:blur(10px)',
    ].join(';');
    badge.innerHTML =
      '<span data-dot style="flex:none;width:9px;height:9px;margin-top:4px;border-radius:50%"></span>' +
      '<span><span data-title style="display:block;font-weight:650"></span>' +
      '<span data-detail style="display:none;margin-top:2px;font-weight:400;color:rgba(255,255,255,.72)"></span></span>';
    // One line until she looks at it: the explanation opens on hover or
    // focus. A click folds the whole thing down to its dot (and back),
    // for an unobstructed look at the page.
    const detail = badge.querySelector('[data-detail]');
    const title = badge.querySelector('[data-title]');
    const dot = badge.querySelector('[data-dot]');
    const draw = (peek) => {
      const folded = badge.hasAttribute('data-folded');
      title.style.display = folded ? 'none' : 'block';
      detail.style.display = !folded && peek && detail.textContent ? 'block' : 'none';
      badge.style.padding = folded ? '9px' : '8px 14px 8px 11px';
      dot.style.marginTop = folded ? '0' : '4px';
    };
    badge.addEventListener('click', () => {
      badge.toggleAttribute('data-folded');
      draw(false);
    });
    for (const [on, peek] of [['mouseenter', true], ['focus', true], ['mouseleave', false], ['blur', false]]) badge.addEventListener(on, () => draw(peek));
    draw(false);
    const place = () => {
      // Phones have the dock along the bottom: sit above it.
      badge.style.bottom = window.innerWidth < 600 ? '92px' : '14px';
    };
    place();
    window.addEventListener('resize', place);
    document.body.appendChild(badge);
  }
  const [color, title] = SAYS[state];
  const detail = DETAIL[state]();
  badge.querySelector('[data-dot]').style.background = color;
  badge.querySelector('[data-title]').textContent = title;
  badge.querySelector('[data-detail]').textContent = detail;
  badge.setAttribute('aria-label', `${title}. ${detail} Click to ${badge.hasAttribute('data-folded') ? 'show' : 'hide'} this note.`);
}

/** Go to a page of docs-content/ (the toolbox's, or one of the site's own) without reloading the tab. */
function show(path) {
  const here = window.location.pathname;
  if (path === here) return;
  // A frame's history is the Studio tab's history: there, replace rather
  // than add, or the Studio's Back button would page through the preview.
  if (!isPageHref(here)) {
    // Elsewhere on the site: arrive the ordinary way, through the front door.
    if (quiet) window.location.replace(path);
    else window.location.assign(path);
    return;
  }
  // Between these pages a move is instant and nothing slides, so the
  // router only needs to hear that the address changed.
  if (quiet) window.history.replaceState(null, '', path);
  else window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Start listening. Resolves once the first working version is on hand —
 * or after `patience` ms without an answer, so a preview tab reloaded
 * with the Studio closed still opens, on the published site.
 */
export function startDraftPreview({ patience = 1500, side = false } = {}) {
  if (typeof BroadcastChannel === 'undefined') return Promise.resolve(false);
  const channel = new BroadcastChannel(PREVIEW_CHANNEL);
  // Several can listen at once (a tab, the Studio's frame): each says who it is.
  const id = Math.random().toString(36).slice(2);
  quiet = side;
  say('waiting');
  // The site's own words, once the Studio sends them (pages/draftContent.js).
  let words = Promise.resolve();

  return new Promise((resolve) => {
    let answered = false;
    const giveUp = setTimeout(() => {
      if (!answered) say('alone');
      resolve(false);
    }, patience);

    channel.onmessage = ({ data }) => {
      if (!data || typeof data !== 'object') return;
      if (data.type === 'studio') channel.postMessage({ type: 'hello', id });
      else if (data.type === 'content') {
        const files = data.files;
        words = import('../draftContent').then((m) => m.showDraftContent(files)).catch(() => {});
      }
      else if (data.type === 'closed') {
        if (answered) say('stale');
      } else if (data.type === 'show') {
        // A frame showing one of the site's own pages stays on it: the
        // Studio moves its frames itself (SiteFrame.jsx), this is for the tab.
        if (quiet && !isPageHref(window.location.pathname)) return;
        if (typeof data.path === 'string' && isPageHref(data.path)) show(data.path);
      } else if (data.type === 'draft') {
        // A partial update means nothing unless the full version it
        // builds on is here: ask for that instead.
        if (!data.full && !manifest) {
          channel.postMessage({ type: 'hello', id });
          return;
        }
        manifest = data.manifest;
        pages = data.full ? data.pages : { ...pages, ...data.pages };
        for (const file of data.removed || []) delete pages[file];
        label = data.label || '';
        showDraft({ manifest, pages });
        answered = true;
        clearTimeout(giveUp);
        say('live');
        // Open on her words, not on a flash of the published ones.
        words.then(() => resolve(true));
      }
    };

    if (side) {
      // The Studio's frame is for looking: a click on a link of the site
      // asks the Studio to open that page in its editor (which then turns
      // this frame to it), and a link out opens in a tab of its own.
      document.addEventListener(
        'click',
        (e) => {
          const a = e.target.closest?.('a[href]');
          if (!a || e.defaultPrevented) return;
          const url = new URL(a.getAttribute('href'), window.location.href);
          if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash) return; // a jump within the page
          e.preventDefault();
          e.stopPropagation();
          if (url.origin === window.location.origin) channel.postMessage({ type: 'open', id, path: url.pathname });
          else window.open(url.href, '_blank', 'noopener');
        },
        true,
      );
    }
    window.addEventListener('pagehide', () => channel.postMessage({ type: 'bye', id }));
    channel.postMessage({ type: 'hello', id });
  });
}
