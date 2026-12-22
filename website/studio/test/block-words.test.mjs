/** What changed, in words where the file has markup (studio/core/blockWords.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { blockWords } from '../core/blockWords.js';

test('a tag, a picture and a row of cards are said in words', () => {
  const say = [
    ['{% hint style="success" %}', 'Green callout'],
    ['{% endhint %}', 'End of the callout'],
    ['{% tab title="The doctor" %}', 'Tab “The doctor”'],
    ['{% pages %}', 'A card for each page under this one'],
    ['{% file src="../.gitbook/assets/our%20plan.pdf" %}', 'File our plan.pdf'],
    ['<figure><img src="../.gitbook/assets/ward.png" alt="The ward"><figcaption><p>Our ward &amp; hall</p></figcaption></figure>', 'Picture ward.png, “Our ward & hall”'],
    ['<table data-view="cards"><thead><tr><th></th></tr></thead><tbody><tr data-color="green"><td><p><strong>Do</strong></p><p>Ask.</p></td></tr><tr><td>Wait</td></tr></tbody></table>', 'Cards: Do Ask. · Wait'],
    ['<summary>More</summary>', 'Expandable “More”'],
  ];
  for (const [line, words] of say) assert.equal(blockWords(line), words);
});

test('a page’s news is said with its day', () => {
  assert.equal(blockWords('news: A new camera'), 'What’s new: A new camera');
  assert.equal(blockWords('newsOn: 2026-12-22'), 'News of 22 December 2026');
  assert.equal(blockWords('News: none'), null);
});

test('words stay words, and what isn’t known is shown as it is', () => {
  for (const line of ['We say it out loud.', '', '## A heading', '{% swagger src="x" %}', 'Type {% hint %} to begin', '<div>x</div>', null]) assert.equal(blockWords(line), null);
});
