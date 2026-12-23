// The visitor numbers as a spreadsheet (app/lib/visitorSheet.js, core/xlsx.js).
//
//   node --test studio/test/visitor-sheet.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visitorSheets } from '../app/lib/visitorSheet.js';
import { workbookFiles } from '../core/xlsx.js';

const report = { from: '2027-01-01', to: '2027-12-31', since: '2026-12-07', year: 2027, visits: 1234, views: 2000, countries: { NL: 1200, BE: 30, '…': 4 } };
const what = {
  report, downloads: 7, unit: 'month', site: 'site.example',
  bars: [{ label: 'January 2027', visits: 100, views: 150, measured: true }, { label: 'February 2027', visits: 0, views: 0, measured: false }],
  lists: [{ title: 'Pages people read', unit: 'views', rows: [{ name: '=1+1 & <b>', detail: '/a', n: 9 }] }, { title: 'Papers downloaded', unit: 'downloads', rows: [] }],
};

test('the totals say what they are, and the lists come along whole', () => {
  const [totals, months, pages, ...more] = visitorSheets(what);
  const by = Object.fromEntries(totals.rows.filter((r) => r.length));
  assert.deepEqual([by.From, by['Up to and including'], by.Visits, by.Countries], ['1 January 2027', '31 December 2027', 1234, 2]);
  assert.match(by['How it was counted'], /not a number of people/);
  assert.deepEqual(months.rows.slice(1), [['January 2027', 100, 150], ['February 2027', 'Not measured']]);
  assert.deepEqual(pages.rows[1], ['=1+1 & <b>', 9, '/a']);
  assert.equal(more.length, 0, 'no empty sheet');
  // Counting began within the period: from then on, and that is said.
  const [late] = visitorSheets({ ...what, report: { ...report, since: '2027-03-01' } });
  assert.deepEqual(late.rows[1], ['From', '1 March 2027']);
  assert.match(late.rows[3][1], /began/);
});

test('numbers are numbers, and a text never becomes a formula', () => {
  const files = workbookFiles(visitorSheets(what));
  const pages = files['xl/worksheets/sheet3.xml'];
  assert.match(pages, /<c r="A2" t="inlineStr" s="0"><is><t xml:space="preserve">=1\+1 &amp; &lt;b&gt;<\/t>/);
  assert.match(pages, /<c r="B2" s="2"><v>9<\/v><\/c>/);
  assert.ok(!pages.includes('<f>'));
  assert.equal((files['xl/workbook.xml'].match(/<sheet /g) || []).length, 3);
});
