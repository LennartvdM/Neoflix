/**
 * head.mjs — puts a page's title, description and tags into the head of its
 * HTML file (build-route-html.mjs).
 *
 * What someone wrote always goes in through a function, never as the
 * replacement text of String.replace: there `$&` and `$'` stand for pieces of
 * the page, and one title with a `$'` in it copied the page into itself until
 * the build ran out of memory. Keep it that way for a new tag;
 * studio/test/head.test.mjs tries them all.
 */
export function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function replaceTitle(html, title) {
  return html.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeAttr(title).replace(/&quot;/g, '"')}</title>`
  );
}

export function replaceMeta(html, attr, key, value) {
  const pattern = new RegExp(
    `<meta\\s+${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`,
    'i'
  );
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(value)}" />`;
  return pattern.test(html) ? html.replace(pattern, () => tag) : html;
}

export function replaceCanonical(html, href) {
  const pattern = /<link\s+rel="canonical"[^>]*>/i;
  const tag = `<link rel="canonical" href="${escapeAttr(href)}" />`;
  return pattern.test(html) ? html.replace(pattern, () => tag) : html;
}

/** The page with `tags` as the last thing in its head. */
export function addToHead(html, tags) {
  return html.replace('</head>', () => `${tags}\n  </head>`);
}
