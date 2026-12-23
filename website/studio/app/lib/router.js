/**
 * router.js — hash routes, so the Studio is one static HTML file that
 * needs no server rewrites (netlify.toml has none, deliberately).
 *
 *   #/docs/welcome/faqs.md      a toolbox page
 *   #/site/home                 a site page editor
 *   #/changes  #/changes/12     change requests
 *   #/words?find=ward           a word changed on every page
 *   #/sent-in  #/media  #/health  #/holders  #/settings  #/history/<path>
 */
import { useEffect, useState } from 'react';

export function parseHash(hash = window.location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [pathPart, query = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  return { view: parts[0] || 'home', rest: parts.slice(1).join('/'), parts, query: new URLSearchParams(query) };
}

export function href(view, rest = '') {
  const tail = rest ? `/${String(rest).split('/').map(encodeURIComponent).join('/')}` : '';
  return `#/${view}${tail}`;
}

export function go(view, rest) {
  const h = href(view, rest);
  if (window.location.hash !== h) window.location.hash = h;
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash());
  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
