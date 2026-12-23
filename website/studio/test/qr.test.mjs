// A page's QR code (core/qr.js): the card holds together for any address and title.
// That phones read it was checked with a decoder of someone else's; what can go wrong here is the layout.
//
//   node --test studio/test/qr.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileName, layout, squares, toSvg, wrap } from '../core/qr.js';

const measure = (text, size) => text.length * size * 0.55;
const ADDRESS = 'https://site.example/toolbox/in-action/record/preparation-and-consent/obtain-consent';

test('the code has its three corners, and a longer address makes a larger one', () => {
  const corner = ['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111'];
  const code = squares(ADDRESS);
  const n = code.length;
  const at = (x, y) => code.slice(y, y + 7).map((row) => row.slice(x, x + 7).map(Number).join(''));
  for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) assert.deepEqual(at(x, y), corner);
  assert.ok(squares('https://site.example').length < n);
  assert.ok(squares(`https://site.example/${'a'.repeat(900)}`).length > n);
});

test('the words stay under the code and inside the card', () => {
  for (const title of ['Consent', 'Preparation, consent and everything else a team should have talked about beforehand', 'Neonatalereanimatievideoregistratietoestemmingsformulier', 'Één “titel” & <meer>']) {
    const card = layout({ address: ADDRESS, title, shown: ADDRESS.slice(8) }, measure);
    const n = card.dark.length;
    let last = n + card.edge;
    for (const t of card.texts) {
      assert.ok(measure(t.text, t.size) <= n + 0.01, t.text);
      assert.ok(t.y > last, 'under what came before');
      last = t.y;
    }
    assert.ok(last < card.height - card.edge + 1);
    assert.equal(card.texts.filter((t) => t.bold).map((t) => t.text).join(' ').replace(/\s/g, ''), title.replace(/\s/g, ''));
    const svg = toSvg(card, title);
    assert.ok(!/<meer>|& /.test(svg));
  }
  const bare = layout({ address: ADDRESS }, measure);
  assert.deepEqual([bare.texts, bare.height], [[], bare.width]);
});

test('an address breaks after a slash', () => {
  assert.deepEqual(wrap('site.example/toolbox/in-action/record', 22, (t) => t.length), ['site.example/toolbox/', 'in-action/record']);
  assert.deepEqual([fileName(ADDRESS), fileName('https://www.site.example')], ['qr-obtain-consent', 'qr-site-example']);
});
