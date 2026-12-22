/**
 * blockWords.js — a line of a page's file that is there for the computer
 * ({% hint style="success" %}, a picture, a row of cards), in words for
 * whoever reads what changed. Null for a line that is words already, or
 * that isn't known here: that one is shown as it is.
 */
const CALLOUT = { info: 'Info callout', success: 'Green callout', warning: 'Orange callout', danger: 'Red callout' };
const OPEN = {
  hint: (a) => CALLOUT[a.style] || 'Callout',
  tabs: () => 'Tabs',
  tab: (a) => `Tab “${a.title || ''}”`,
  stepper: () => 'Steps',
  step: () => 'Step',
  columns: () => 'Columns',
  column: () => 'Column',
  worldmap: () => 'World map',
  pages: () => 'A card for each page under this one',
  embed: (a) => `Link to ${a.url || ''}`,
  file: (a) => `File ${nameOf(a.src)}`,
  'content-ref': (a) => `Link to the page ${a.url || ''}`,
};
const END = { hint: 'callout', tabs: 'tabs', tab: 'tab', stepper: 'steps', step: 'step', columns: 'columns', column: 'column', embed: 'link', file: 'file', 'content-ref': 'link' };

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const plain = (html) => decode(html.replace(/<\/(?:p|li|h\d)>/g, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const attrsOf = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]));
const nameOf = (src) => {
  const last = String(src || '').split('/').pop();
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};

export function blockWords(line) {
  const t = String(line || '').trim();
  const tag = t.match(/^\{%\s*(end)?([a-z-]+)((?:\s+[\w-]+="[^"]*")*)\s*%\}$/);
  if (tag) {
    if (tag[1]) return END[tag[2]] ? `End of the ${END[tag[2]]}` : null;
    return OPEN[tag[2]] ? OPEN[tag[2]](attrsOf(tag[3])) : null;
  }
  if (/^<figure>.*<\/figure>$/.test(t)) {
    const a = attrsOf((t.match(/<img\b[^>]*>/) || [''])[0]);
    const caption = plain((t.match(/<figcaption>(.*)<\/figcaption>/) || ['', ''])[1]);
    return `Picture ${nameOf(a.src)}${caption ? `, “${caption}”` : ''}`;
  }
  if (/^<table\b[^>]*data-view="cards"[^>]*>.*<\/table>$/.test(t)) {
    const cells = [...t.replace(/<thead>.*?<\/thead>/, '').matchAll(/<tr\b[^>]*>(.*?)<\/tr>/g)].map((m) => plain(m[1])).filter(Boolean);
    return `Cards: ${cells.join(' · ')}`;
  }
  const summary = t.match(/^<summary>(.*)<\/summary>$/);
  if (summary) return `Expandable “${plain(summary[1])}”`;
  // A page's line of news and its day (pages/toolbox/news.js).
  const news = t.match(/^news: (.+)$/);
  if (news) return `What’s new: ${news[1].replace(/^"(.*)"$/, '$1')}`;
  const on = t.match(/^newsOn: (\d{4}-\d{2}-\d{2})$/);
  if (on) return `News of ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${on[1]}T12:00:00Z`))}`;
  if (t === 'menu: true') return 'Shown in the bar at the top'; // pages/toolbox/address.js
  if (t === '</details>') return 'End of the expandable';
  return null;
}
