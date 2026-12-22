/**
 * news.js — the line under "What's new" of a page: one sentence its keeper
 * writes (`news` in the page's header, with the day in `newsOn`), shown
 * where the page above lists its pages (blocks/PageList.jsx). After a year
 * it isn't news any more and is left out, so nobody has to clear it away.
 *
 * The site, the build and the Studio read this: plain functions.
 */
export const NEWS_MAX = 140;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A page's header → { text, on }, or null when it has no news. */
export function newsOf(header) {
  const text = header?.news == null || typeof header.news === 'object' ? '' : String(header.news).trim();
  return text ? { text, on: DAY.test(header.newsOn) ? header.newsOn : null } : null;
}

/** Is it a year old at most? News without a day always is. */
export function isFresh(news, today) {
  if (!news) return false;
  if (!news.on) return true;
  const [y, ...rest] = news.on.split('-');
  return `${Number(y) + 1}-${rest.join('-')}` >= today;
}

/** What typing `text` writes to the header. `first` is how it stood when she came to it: back to that is as if nobody touched it. */
export const writeNews = (text, first, today) => ({
  news: text,
  newsOn: !text.trim() ? null : text === String(first?.news ?? '') ? first.newsOn : today,
});
