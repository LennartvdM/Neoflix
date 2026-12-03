// The Studio's homepage model against the real homepage files: pairing,
// derived phone lines, and the *accent* markup round trip.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getField, getItems } from '../core/jsfields.js';
import {
  HOME_STORIES, linesFromHeader, linesText, labelFor, lineToMarkup, linesFromMarkup,
  sentenceOf, headerText, sameWords, phoneLinesFromSentence, stillFor, publicFile,
} from '../app/site/homeModel.js';

const read = (rel) => readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');
const STORY = read('pages/home/story/story.data.js');
const PHONE = read('pages/home/HomePhone.jsx');

test('every laptop headline has a phone panel, and they say the same thing today', () => {
  for (const s of HOME_STORIES) {
    for (const h of getItems(STORY, `STORIES.${s.key}.headlines`)) {
      const panel = getField(PHONE, `MOBILE_PANELS[target=${h.sectionTarget}]`);
      assert.ok(panel, `phone panel for ${h.sectionTarget}`);
      assert.ok(sameWords(sentenceOf(h), linesText(panel.lines)), `${h.sectionTarget}: lines`);
      assert.ok(sameWords(sentenceOf(h), panel.label), `${h.sectionTarget}: label`);
    }
  }
});

test('chapter headings: derived phone lines and labels equal the hand-written ones', () => {
  for (const s of HOME_STORIES) {
    const header = getField(STORY, `STORIES.${s.key}.header`);
    const panel = getField(PHONE, `MOBILE_PANELS[id=${s.chapter}]`);
    assert.deepEqual(panel.chapterHeader, header, `${s.key}: phone header matches laptop`);
    assert.deepEqual(linesFromHeader(header), panel.lines, `${s.key}: lines`);
    assert.equal(labelFor(linesText(linesFromHeader(header)), panel.label), panel.label, `${s.key}: label`);
    assert.ok(sameWords(headerText(header), panel.label));
  }
});

test('accent markup round-trips every phone panel exactly, delays included', () => {
  for (const panel of getItems(PHONE, 'MOBILE_PANELS')) {
    const markup = panel.lines.map(lineToMarkup);
    assert.deepEqual(linesFromMarkup(markup, panel.lines), panel.lines, panel.id);
  }
});

test('copying laptop wording to the phone keeps the teal words', () => {
  const panel = getField(PHONE, 'MOBILE_PANELS[id=coordination]');
  const lines = phoneLinesFromSentence('Which makes coordination within', 'teams essential.', panel.lines);
  assert.equal(lineToMarkup(lines[0]), 'Which makes *coordination* within');
  assert.equal(lineToMarkup(lines[1]), 'teams essential.');
  assert.ok(lines.flat().every((s) => typeof s.delay === 'number'));
});

test('asset paths map to the repository', () => {
  assert.equal(publicFile({ $call: 'assetUrl', args: ['/videos/urgency.mp4'] }), 'website/public/videos/urgency.mp4');
  assert.equal(stillFor({ $call: 'assetUrl', args: ['/videos/urgency.mp4'] }), 'website/public/videos/stills/urgency.webp');
});
