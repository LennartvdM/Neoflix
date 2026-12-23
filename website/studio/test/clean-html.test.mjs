/** What an editor writes can be read, and can't run (shared/cleanHtml.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanHtml, safeUrl } from '../../shared/cleanHtml.js';
import { compilePage } from '../../scripts/lib/compile-docs.mjs';

const same = (html) => assert.equal(cleanHtml(html), html);
const compile = (src) => compilePage(src, 't.md', { pageSlugs: new Set(), assetMap: new Map() }).ast;
const BAD = /<(?!\/?(a|b|p|strong|em|mark|img|ul|li|span|br|h3|h4)\b)[a-z]|\son\w+=|srcdoc|(java|vb)script:|data:text/i;

test('the tags pages use stay as they are', () => {
  same('Words, 5 & 6 &amp; “quotes”');
  same('<p>One <strong>two</strong> <em>three</em><br></p>');
  same('<mark style="color:red;">red</mark>');
  same('<ul><li>a</li></ul><h4>b</h4>');
  same('<img src="data:image/png;base64,AAAA" alt="">');
  same('<a href="/toolbox/a#b" data-internal="true">x</a><a href="https://a.example/?b=1&c=2" target="_blank" rel="noopener noreferrer">y</a><a href="mailto:a@b.example">z</a>');
});

test('a sign that is no tag is shown', () => {
  assert.equal(cleanHtml('under <32 weeks, > 1000 g'), 'under &lt;32 weeks, &gt; 1000 g');
});

test('what would run is gone, however it is written', () => {
  for (const html of [
    '<script>a()</script>', '<SCRIPT src="/a.js"></SCRIPT >', '<scr<script></script>ipt src="/a.js">', '<script src="/a.js"',
    '<iframe srcdoc="<script src=\'/a.js\'></script>"></iframe>', '<iframe src="/studio/">', '<object data="/a"></object>', '<embed src="/a">',
    '<img src="x" onerror="a()">', '<img src=x onerror=a()>', '<img/src=x/onerror=a()>', "<p title='\"onclick=\"a()'>x</p>".replace("title='", "title='x"),
    '<svg><script>a()</script></svg>', '<svg onload=a()>', '<math><a xlink:href="javascript:a()">x</a></math>', '<form action="/a"><button>x</button></form>',
    '<base href="https://a.example/">', '<meta http-equiv="refresh" content="0;url=/a">', '<link rel="stylesheet" href="/a.css">', '<style>*{display:none}</style>',
    '<a href="javascript:a()">x</a>', '<a href=" java\nscript:a()">x</a>', '<a href="&#106;avascript:a()">x</a>', '<a href="javascript&colon;a()">x</a>', '<a href="data:text/html,x">x</a>',
    '<!-- <img src=x onerror=a()> -->', '<p style="position:fixed;background:url(/a)">x</p>',
  ]) {
    const out = cleanHtml(html).replace(/(title)="[^"]*"/g, '');
    assert.doesNotMatch(out, BAD, html);
    assert.doesNotMatch(out, /position|url\(/, html);
  }
});

test('addresses go somewhere or nowhere', () => {
  for (const ok of ['/a/b?c=d:e', '#a', '../a.md', 'https://a.example/x', 'mailto:a@b.example?subject=x', 'tel:+31', '']) assert.equal(safeUrl(ok), ok);
  for (const bad of ['javascript:a()', 'JaVaScRiPt:a()', '\u0001javascript:a()', 'vbscript:a', 'data:text/html,a', 'java\tscript:a()', 'blob:x']) assert.equal(safeUrl(bad), '');
});

test('every place on a toolbox page', () => {
  const evil = `<iframe srcdoc="<script src='/a.js'></script>"></iframe><img src=x onerror=a()>`;
  const ast = compile(
    `# T\n\nA ${evil} b\n\n${evil}\n\n<details><summary>S ${evil}</summary>\n\nx\n\n</details>\n\n<figure><img src="a.png" alt=""><figcaption><p>${evil}</p></figcaption></figure>\n\n` +
      `<table data-view="cards"><thead><tr><th></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody><tr><td>${evil} card</td><td><a href="javascript:a()">x</a></td></tr></tbody></table>\n\n` +
      `[l](javascript:a()) <a href="javascript:a()" class="button primary">Go</a>\n\n{% embed url="javascript:a()" %}\n\n| a |\n|---|\n| ${evil} |\n`
  );
  assert.doesNotMatch(JSON.stringify(ast), /iframe|srcdoc|onerror|script/i);
  assert.match(JSON.stringify(ast), /card/);
});
