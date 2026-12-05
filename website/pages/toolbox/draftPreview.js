/**
 * draftPreview.js — the site's half of the Studio's tab preview.
 *
 * Runs only in the tab the Studio opened (previewChannel.js; main.jsx
 * checks the tab's name), never for a visitor. It asks the Studio for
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
import { showDraft } from './docsIndex';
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
function say(state) {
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

/** Go to a page of the toolbox without reloading the tab. */
function show(path) {
  const here = window.location.pathname;
  if (path === here) return;
  if (!here.startsWith('/toolbox')) {
    // Elsewhere on the site: arrive the ordinary way, through the front door.
    window.location.assign(path);
    return;
  }
  // Inside the toolbox a move is instant and nothing slides, so the
  // router only needs to hear that the address changed.
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Start listening. Resolves once the first working version is on hand —
 * or after `patience` ms without an answer, so a preview tab reloaded
 * with the Studio closed still opens, on the published site.
 */
export function startDraftPreview({ patience = 1500 } = {}) {
  if (typeof BroadcastChannel === 'undefined') return Promise.resolve(false);
  const channel = new BroadcastChannel(PREVIEW_CHANNEL);
  say('waiting');

  return new Promise((resolve) => {
    let answered = false;
    const giveUp = setTimeout(() => {
      if (!answered) say('alone');
      resolve(false);
    }, patience);

    channel.onmessage = ({ data }) => {
      if (!data || typeof data !== 'object') return;
      if (data.type === 'studio') channel.postMessage({ type: 'hello' });
      else if (data.type === 'closed') {
        if (answered) say('stale');
      } else if (data.type === 'show') {
        if (typeof data.path === 'string' && data.path.startsWith('/toolbox')) show(data.path);
      } else if (data.type === 'draft') {
        // A partial update means nothing unless the full version it
        // builds on is here: ask for that instead.
        if (!data.full && !manifest) {
          channel.postMessage({ type: 'hello' });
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
        resolve(true);
      }
    };

    window.addEventListener('pagehide', () => channel.postMessage({ type: 'bye' }));
    channel.postMessage({ type: 'hello' });
  });
}
