/**
 * siteRefs.js — where the words of a site's own page lead: the links in
 * them, and the pictures nobody described. For Site health, which reads the
 * toolbox's pages through its compiler; these are values in a file of code.
 * Pure (test/site-refs.test.mjs).
 */
import { getField } from './jsfields.js';

const LINK = /^(to|href|link)$|(To|Href|Link|Url)$/;
const MARKDOWN = /(!?)\[([^\]]*)\]\(((?:[^()\s]|\([^()]*\))+)\)/g;

/** → { refs: [{ url, text }], pictures: [address without words for it] } */
export function siteRefs(source, names) {
  const refs = [];
  const pictures = [];
  const walk = (v, key = '') => {
    if (typeof v === 'string') {
      if (LINK.test(key) && /^(\/|https?:|www\.)/.test(v)) refs.push({ url: v, text: '' });
      else for (const [, picture, text, url] of v.matchAll(MARKDOWN)) if (!picture) refs.push({ url, text: text.replace(/\*/g, '') });
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (typeof v[`${k}Alt`] === 'string' && x && typeof x === 'string' && !v[`${k}Alt`].trim()) pictures.push(x);
        walk(x, k);
      }
    }
  };
  for (const name of names) {
    let value;
    try {
      value = getField(source, name);
    } catch {
      continue; // half a sentence of code: ask again later
    }
    walk(value);
  }
  return { refs, pictures };
}

/** The addresses that are switched off: of what can be sent in, and of the other parts. `parts` as she has them. */
export const closedAt = (parts, kinds) =>
  new Set([...kinds.map((k) => ({ at: k.at, on: parts?.[k.id]?.on ?? k.on })), ...Object.values(parts || {})].filter((p) => p?.at && !p.on).map((p) => p.at));
