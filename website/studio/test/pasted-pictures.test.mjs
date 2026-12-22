// Pictures in pasted text (core/pastedPictures.js): with their file, or as a
// marked empty place; never the address they came from.
//
//   node --test studio/test/pasted-pictures.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromEditor, insidePaste, leftBehind, picturesIn, placePictures, wordsIn } from '../core/pastedPictures.js';

const block = (src, alt) => `<div data-type="figure" data-src="${src}" data-alt="${alt}"></div>`;

test('a picture gets a place of its own where it stood, without its address', () => {
  const docs = '<b id="docs-internal-guid-1"><p dir="ltr"><span>Before</span></p><p dir="ltr"><span><span style="x"><img src="https://lh7-rt.googleusercontent.com/docsz/AD_x?key=secret" alt="A &quot;ward&quot; > us" width="300" height="200"></span></span></p><p>After</p></b>';
  const out = placePictures(docs, () => '');
  assert.equal(out, `<b id="docs-internal-guid-1"><p dir="ltr"><span>Before</span></p>${block('', 'A &quot;ward&quot; &gt; us')}<p>After</p></b>`);
  assert.doesNotMatch(out, /secret|googleusercontent/);
  assert.doesNotMatch(placePictures('<p>x</p><img src="file:///C:/Users/someone/clip.png">', () => ''), /someone/);
});

test('icons, counting pixels and pictures in comments are nobody’s picture', () => {
  assert.deepEqual(picturesIn('<img src="https://a.example/p.gif" width="1" height="1"><img src="i.png" width="16" height="16"><!--[if gte vml 1]><img src="v.png"><![endif]--><img alt="no address"><img src="wide.png" width="600" height="20">').map((p) => p.src), ['wide.png']);
});

test('in a table there is no room for a block', () => {
  const [a, b] = picturesIn('<table><tr><td><img src="1.png"></td></tr></table><img src="2.png">');
  assert.deepEqual([a.inTable, b.inTable], [true, false]);
  assert.equal(placePictures('<table><tr><td>a<img src="1.png"></td></tr></table>', (p) => (p.inTable ? null : '')), '<table><tr><td>a</td></tr></table>');
});

test('one that is inside the paste becomes a file; a drawing with code in it doesn’t', () => {
  assert.deepEqual(insidePaste('data:image/jpeg;base64,AA\nBB', 'Our Ward.JPG'), { type: 'image/jpeg', base64: 'AABB', name: 'our-ward.jpg' });
  assert.equal(insidePaste('data:image/png;base64,AAAA').name, 'picture.png');
  assert.equal(insidePaste('data:image/svg+xml;base64,AAAA'), null);
  assert.equal(insidePaste('https://a.example/x.png'), null);
});

test('text with a picture of itself is text; a picture alone is a picture', () => {
  assert.equal(wordsIn('<html><head><style>p{}</style><title>t</title></head><body><!--StartFragment--><img src="x.png"><!--EndFragment--></body></html>'), '');
  assert.equal(wordsIn('<table><tr><td>12</td></tr></table>'), '12');
  assert.ok(fromEditor('<div data-pm-slice="0 0 []"></div>'));
});

test('she is told, and only what is so', () => {
  assert.equal(leftBehind([]), '');
  assert.equal(leftBehind([{ src: 'x' }]), 'One picture didn’t come along. Its place is marked in the text.');
  assert.equal(leftBehind([{ src: 'x', inTable: true }]), 'One picture didn’t come along.');
  assert.match(leftBehind([{ src: 'https://lh7-rt.googleusercontent.com/x' }, { src: 'y', inTable: true }]), /^2 pictures.*Outside tables.*Google Docs/);
});
