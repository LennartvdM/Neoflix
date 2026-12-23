/**
 * checked.js — the day someone last read a page and found it still right
 * (`checked` in the page's header). A guide people act on has to say how old
 * its word is, and somebody has to read it again now and then. Readers see
 * the day at the foot of the page; the Studio asks for it there, and after a
 * year Site health names the page. A page nobody checked says nothing.
 *
 * The site, the build and the Studio read this: plain functions.
 */
export const isDay = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(`${x}T12:00:00Z`));

/** A page's header → the day it was last checked, or null. */
export const checkedOn = (header) => (isDay(header?.checked) ? header.checked : null);

/** Is that more than a year ago? */
export function isDue(day, today) {
  if (!day) return false;
  const [y, ...rest] = day.split('-');
  return `${Number(y) + 1}-${rest.join('-')}` < today;
}

/** "23 December 2026"; the site gives its own `locale` (LOCALE in shared/say.js). */
export const inWords = (day, locale = 'en-GB') => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));

/**
 * Where someone going through the pages is: `pages` are { rel, checked } in
 * reading order. `next` is the first after `rel` that nobody checked in the
 * past year, starting over at the top; null when that is every page.
 */
export function progress(pages, rel, today) {
  const open = (p) => !p.checked || isDue(p.checked, today);
  const at = pages.findIndex((p) => p.rel === rel);
  const next = [...pages.slice(at + 1), ...pages.slice(0, Math.max(at, 0))].find(open) || null;
  return { done: pages.filter((p) => !open(p)).length, of: pages.length, next };
}
