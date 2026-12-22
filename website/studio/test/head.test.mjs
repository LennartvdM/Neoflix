/**
 * What someone writes in the Studio lands in the head of a page as they wrote
 * it (scripts/lib/head.mjs), whatever characters are in it.
 *
 *   npm run test:studio
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { addToHead, replaceCanonical, replaceMeta, replaceTitle } from '../../scripts/lib/head.mjs';
import { resolveRouteMeta } from '../../shared/pageMeta.js';
import { ROUTE_META } from '../../shared/routeMeta.js';

const PAGE = '<head><title>old</title><meta name="description" content="old"><link rel="canonical" href="old"></head><body>BODY</body>';
const ODD = [`$& $' $\` $1 $$ 5$`, '</title><script>x</script>', '"quoted" & \'so\'', '${1+1} `x` \\ %', ''];

test('odd characters in a title, a description or a tag stay what they are', () => {
  for (const words of ODD) {
    const shown = words.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const quoted = shown.replace(/"/g, '&quot;');
    let html = replaceTitle(PAGE, words);
    html = replaceMeta(html, 'name', 'description', words);
    html = replaceCanonical(html, words);
    html = addToHead(html, `<!--${quoted}-->`);
    assert.equal(html, `<head><title>${shown}</title><meta name="description" content="${quoted}" /><link rel="canonical" href="${quoted}" /><!--${quoted}-->\n  </head><body>BODY</body>`);
  }
});

test('a page whose title was emptied is called after the site', () => {
  const [path] = Object.keys(ROUTE_META);
  const was = ROUTE_META[path].title;
  try {
    ROUTE_META[path].title = '';
    assert.ok(resolveRouteMeta(path).title);
  } finally {
    ROUTE_META[path].title = was;
  }
});
