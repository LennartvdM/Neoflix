/**
 * webAddress.js — an address as a person types it, made into one that works:
 * "www.lumc.nl" → https://www.lumc.nl, "name@lumc.nl" → mailto:… . What is
 * an address already, or leads to somewhere on the site itself, stays.
 */
export function webAddress(typed) {
  const s = String(typed ?? '').trim();
  if (!s || /^(https?|mailto|tel|sms):/i.test(s) || /^[/#.]/.test(s) || /\.md(#.*)?$/i.test(s)) return s;
  if (/^[^\s@/:]+@[^\s@/:]+\.[a-z]{2,}$/i.test(s)) return `mailto:${s}`;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(:\d+)?([/?#]\S*)?$/i.test(s)) return `https://${s}`;
  return s;
}

/** The same for between the brackets of a markdown link, which a bracket of its own would end. */
export const forMarkdown = (url) => url.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\s/g, '%20');

/** What is wrong with an address of another website, or null. Empty is fine. */
export function addressFault(typed) {
  const url = webAddress(typed);
  if (!url) return null;
  try {
    if (/^https?:$/.test(new URL(url).protocol) && !/\s/.test(url)) return null;
  } catch {
    /* not an address */
  }
  return 'This isn’t the address of a website. It looks like https://www.example.org.';
}
