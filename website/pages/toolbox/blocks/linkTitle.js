/**
 * What to call a link nobody gave a name. Plain JS (no React) so it can be
 * tested from Node: studio/test/toolbox-search.test.mjs.
 */

export function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/**
 * The readable part of an address, if it has one:
 *   …/article/analysis-of-eyetracking-behaviours-in-a-pediatric-trauma-simulation/004E…
 *     → "Analysis of eyetracking behaviours in a pediatric trauma simulation"
 *   https://doi.org/10.1038/s41390-024-03083-w → "doi:10.1038/s41390-024-03083-w"
 * Null when the address is only numbers and codes — better the site's name
 * than a made-up title.
 */
export function titleFromUrl(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (/(^|\.)doi\.org$/i.test(u.hostname)) return `doi:${safeDecode(u.pathname.slice(1))}`;
  const segments = u.pathname.split('/').filter(Boolean).map(safeDecode).reverse();
  for (const seg of segments) {
    const words = seg.replace(/\.[a-z0-9]{2,5}$/i, '').split(/[-_]+/).filter(Boolean);
    if (words.length >= 3 && words.every((w) => /^[a-z’']+$/i.test(w))) {
      const text = words.join(' ');
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
  }
  return null;
}

function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
