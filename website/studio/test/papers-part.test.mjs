/** The papers as a part of the site: while it is off, nothing of them is on it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS } from '../../site.parts.js';
import { papersShown, papersWithPages } from '../../pages/publications/paper.js';
import { publicationOrder, publicationRecords, publicationSlugs } from '../../pages/publications/records.js';
import { shortCitation } from '../../pages/publications/citations.js';

const RECORD = { title: 'A paper', authors: ['Ilse van Dorn', 'Marek Tolvaj'], journal: 'Journal of Imaginary Coasts', published: '2025-03', volume: '12', pages: '1-9' };

test('while the page is off its papers have no address, and nothing lists them', () => {
  const was = PARTS.publications;
  publicationRecords.zz = RECORD;
  publicationSlugs.zz = 'a-paper';
  publicationOrder.push('zz');
  try {
    PARTS.publications = { on: false, at: '/publications' };
    assert.deepEqual([papersShown(), papersWithPages()], [[], []]);
    PARTS.publications = { on: true, at: '/publications' };
    assert.ok(papersShown().includes('zz') && papersWithPages().includes('zz'));
  } finally {
    if (was) PARTS.publications = was;
    else delete PARTS.publications;
    publicationOrder.pop();
    delete publicationRecords.zz;
    delete publicationSlugs.zz;
  }
});

test('a short citation closes the names, however many there are', () => {
  assert.equal(shortCitation(RECORD), 'van Dorn I, Tolvaj M. Journal of Imaginary Coasts. 2025;12:1-9.');
  assert.match(shortCitation({ ...RECORD, authors: ['A B', 'C D', 'E F', 'G H'] }), /, et al\. Journal/);
});
