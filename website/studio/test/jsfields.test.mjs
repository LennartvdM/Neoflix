// Tests for studio/core/jsfields.js against the site's real content files.
// The content files are read-only fixtures: nothing here writes to disk.
//   cd website && node --test studio/test/jsfields.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import {
  getField,
  getFieldInfo,
  setField,
  setFields,
  getItems,
  insertItem,
  removeItem,
  moveItem,
  listKeys,
  parsePath,
  formatPath,
  joinPath,
} from '../core/jsfields.js';

const read = (rel) => readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');

const STORY = read('pages/home/story/story.data.js');
const PHONE = read('pages/home/HomePhone.jsx');
const HOME = read('pages/home/content.js');
const NEOFLIX = read('pages/neoflix/content.js');
const PUBS = read('pages/publications/content.js');
const RECORDS = read('pages/publications/records.js');
const ROUTES = read('shared/routeMeta.js');
const RRR = read('pages/home/intro/RecordReflectRefine.jsx');

const ast = (src) => parse(src, { sourceType: 'module', plugins: ['jsx'] });

/** The one contiguous block of lines that differs between a and b. */
function hunk(a, b) {
  const A = a.split('\n');
  const B = b.split('\n');
  let p = 0;
  while (p < A.length && p < B.length && A[p] === B[p]) p++;
  let s = 0;
  while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
  return { line: p + 1, removed: A.slice(p, A.length - s), added: B.slice(p, B.length - s) };
}

/**
 * The contract every field edit must meet: reads back, parses, only the
 * value's own source range changes, and writing the old value back
 * restores the original bytes.
 */
function checkEdit(src, path, value) {
  const before = getFieldInfo(src, path);
  assert.ok(before, `${path} resolves`);
  const out = setField(src, path, value);
  assert.notEqual(out, src, `${path}: the edit changes the source`);
  assert.deepEqual(getField(out, path), value, `${path}: reads back`);
  assert.doesNotThrow(() => ast(out), `${path}: output parses`);
  assert.equal(out.slice(0, before.start), src.slice(0, before.start), `${path}: nothing before the value changed`);
  assert.equal(out.slice(out.length - (src.length - before.end)), src.slice(before.end), `${path}: nothing after the value changed`);
  assert.equal(setField(out, path, before.value), src, `${path}: writing the old value back restores the original bytes`);
  return out;
}

// ─── paths ───────────────────────────────────────────────────────────────

test('parsePath / formatPath / joinPath', () => {
  assert.deepEqual(parsePath("ROUTE_META['/neoflix'].title"), [
    { type: 'key', key: 'ROUTE_META' },
    { type: 'key', key: '/neoflix' },
    { type: 'key', key: 'title' },
  ]);
  assert.deepEqual(parsePath('MOBILE_PANELS[id=urgency].lines[1][0].text'), [
    { type: 'key', key: 'MOBILE_PANELS' },
    { type: 'match', key: 'id', value: 'urgency' },
    { type: 'key', key: 'lines' },
    { type: 'index', index: 1 },
    { type: 'index', index: 0 },
    { type: 'key', key: 'text' },
  ]);
  assert.deepEqual(parsePath('a["x \\" y"][k="a]b"]')[1], { type: 'key', key: 'x " y' });
  assert.deepEqual(parsePath('a["x \\" y"][k="a]b"]')[2], { type: 'match', key: 'k', value: 'a]b' });
  for (const p of ["ROUTE_META['/neoflix'].title", 'MOBILE_PANELS[id=urgency].lines[1][0].text', "a['it\\'s'].b[3]"]) {
    assert.equal(formatPath(parsePath(p)), p);
  }
  assert.equal(joinPath('ROUTE_META', '/contact'), "ROUTE_META['/contact']");
  assert.equal(joinPath('publicationOrder', 2), 'publicationOrder[2]');
  assert.equal(joinPath('STORIES.pressure', 'header'), 'STORIES.pressure.header');
  for (const bad of ['', '1abc', 'a..b', 'a[', 'a[x]', "a['open", 'a b']) {
    assert.throws(() => parsePath(bad), { code: 'bad-path' }, bad);
  }
});

// ─── reading ─────────────────────────────────────────────────────────────

test('reads every kind of value', () => {
  assert.equal(getField(HOME, 'TAGLINE'), 'Improve patient care through video reflection.');
  assert.equal(getField(STORY, 'STORIES.pressure.headlines[0].firstLine'), 'Medical interventions demand');
  assert.equal(getField(STORY, 'STORIES.pressure.headlines[2].firstLine'), 'Task\u2011driven focus can lead to');
  assert.deepEqual(getField(STORY, 'STORIES.pressure.blurVideos[0]'), {
    id: '0',
    video: { $call: 'assetUrl', args: ['/videos/blururgency.mp4'] },
    alt: 'Blurred medical urgency',
  });
  assert.deepEqual(getField(STORY, 'STORIES.pressure.punchOutBand'), { $ref: 'PunchOutBand' });
  assert.equal(getField(ROUTES, "ROUTE_META['/neoflix'].title"), 'How video review works | ${SITE_NAME}');
  assert.equal(getField(RECORDS, 'publicationRecords.narrative.pdf'), '/papers/narrative-review-frontiers-2022.pdf');
  assert.equal(getField(RECORDS, 'publicationRecords.narrative.issue'), null);
  assert.deepEqual(getField(RECORDS, 'publicationRecords.providers.keywords'), []);
  assert.equal(getField(RECORDS, 'publicationRecords.providers.licence'), null);
  assert.equal(getField(PHONE, 'MOBILE_PANELS[id=urgency].lines[1][0].accent'), true);
  assert.equal(getField(RRR, 'WORDS[1].text'), ' Reflect,');
  assert.equal(getField(RRR, 'WORDS[id=2].text'), ' Refine:', '[id=2] matches a numeric id');
  assert.match(getField(RECORDS, 'publicationRecords.narrative.abstract'), /^As the complexity .* value of video-reflection\.$/);
  assert.deepEqual(getField(PUBS, 'bundle'), { $source: 'bundleManifest?.count > 0 ? bundleManifest : null' });

  const kinds = {
    'STORIES.pressure.headlines[0].firstLine': 'string',
    'STORIES.pressure.headlines': 'array',
    'STORIES.pressure.header': 'object',
    'STORIES.pressure.blurVideos[0].video': 'call',
    'STORIES.pressure.punchOutBand': 'ref',
    BASE_INDEX: 'number',
  };
  for (const [p, kind] of Object.entries(kinds)) assert.equal(getFieldInfo(STORY, p).kind, kind, p);
  assert.equal(getFieldInfo(RECORDS, 'publicationRecords.narrative.abstract').kind, 'concat');
  assert.equal(getFieldInfo(RECORDS, 'publicationRecords.providers.licence').kind, 'null');
  assert.equal(getFieldInfo(PHONE, 'MOBILE_PANELS[id=urgency].lines[1][0].accent').kind, 'boolean');
  assert.equal(getFieldInfo(NEOFLIX, 'sections[id=contact].content').kind, 'template');
  assert.equal(getFieldInfo(PUBS, 'bundle').kind, 'other');

  const info = getFieldInfo(STORY, 'STORIES.reflection.header.line2highlight');
  assert.equal(info.value, 'reflection');
  assert.equal(STORY.slice(info.start, info.end), "'reflection'");
  assert.equal(STORY.split('\n')[info.line - 1].trim(), "line2highlight: 'reflection',");
});

test('unresolvable paths read as undefined / null', () => {
  assert.equal(getField(STORY, 'NOPE'), undefined);
  assert.equal(getField(STORY, 'STORIES.pressure.nope'), undefined);
  assert.equal(getField(STORY, 'STORIES.pressure.headlines[9]'), undefined);
  assert.equal(getField(PHONE, 'MOBILE_PANELS[id=nope].label'), undefined);
  assert.equal(getField(STORY, 'STORIES.pressure.headlines[0].firstLine.deeper'), undefined);
  assert.equal(getFieldInfo(STORY, 'STORIES.pressure.nope'), null);
  assert.equal(getItems(STORY, 'STORIES.nope'), undefined);
});

test('getItems and listKeys', () => {
  assert.deepEqual(getItems(RECORDS, 'publicationOrder'), [
    'narrative',
    'providers',
    'recordreflectrefine',
    'practicalguidance',
    'drivingresearch',
    'internationalcollab',
  ]);
  assert.deepEqual(listKeys(ROUTES, 'ROUTE_META'), ['/', '/neoflix', '/publications', '/contact', '/lessons', '/watch-together', '/session', '/proposal', '/parents', '/privacy', '/toolbox']);
  assert.deepEqual(listKeys(STORY, 'STORIES.reflection.header'), [
    'line1',
    'line1suffix',
    'line2prefix',
    'line2highlight',
    'line2suffix',
    'line3',
    'line4',
  ]);
  assert.throws(() => getItems(ROUTES, 'ROUTE_META'), { code: 'not-array' });
  assert.throws(() => listKeys(RECORDS, 'publicationOrder'), { code: 'not-object' });
});

// ─── story.data.js ───────────────────────────────────────────────────────

test('story.data.js: headline and header edits', () => {
  const out = checkEdit(STORY, 'STORIES.pressure.headlines[0].firstLine', 'Medical interventions require');
  assert.ok(out.includes('{ firstLine: "Medical interventions require", secondLine: "precision and urgency."'));
  const out2 = checkEdit(STORY, 'STORIES.reflection.header.line2highlight', 'reflecting');
  assert.ok(out2.includes("      line2highlight: 'reflecting',\n"), 'single quotes kept');
});

test('story.data.js: the \\u2011 escape survives an edit to another field', () => {
  assert.ok(STORY.includes('"Task\\u2011driven focus can lead to"'));
  const out = checkEdit(STORY, 'STORIES.pressure.headlines[2].secondLine', 'tunnel vision and drift.');
  assert.ok(out.includes('"Task\\u2011driven focus can lead to"'));
  assert.ok(!out.includes('Task\u2011driven'), 'never written as the raw character');
});

test('story.data.js: editing the field itself writes U+2011 as \\u2011', () => {
  const out = checkEdit(STORY, 'STORIES.pressure.headlines[2].firstLine', 'Task\u2011driven focus may lead to');
  assert.ok(out.includes('{ firstLine: "Task\\u2011driven focus may lead to", secondLine'));
  // A wholesale replacement (no unchanged prefix to keep) escapes too, and
  // so do the other invisible / look-alike characters.
  const out2 = checkEdit(STORY, 'STORIES.pressure.headlines[2].firstLine', 'Non\u2011breaking\u00A0space,\u200Bzw\u2028ls\uFEFF "q" \\ \n\t');
  assert.ok(out2.includes('"Non\\u2011breaking\\u00A0space,\\u200Bzw\\u2028ls\\uFEFF \\"q\\" \\\\ \\n\\t"'));
});

// ─── HomePhone.jsx ───────────────────────────────────────────────────────

test('HomePhone.jsx: MOBILE_PANELS[id=urgency] fields', () => {
  checkEdit(PHONE, 'MOBILE_PANELS[id=urgency].label', 'Medical interventions demand precision and speed.');
  const info = getFieldInfo(PHONE, 'MOBILE_PANELS[id=urgency].lines[1][0].text');
  const out = checkEdit(PHONE, 'MOBILE_PANELS[id=urgency].lines[1][0].text', 'precision and speed');
  const line = PHONE.split('\n')[info.line - 1];
  assert.deepEqual(hunk(PHONE, out).added, [line.replace(`'${info.value}'`, "'precision and speed'")]);
  const out2 = checkEdit(PHONE, 'MOBILE_PANELS[id=urgency].lines[1][0].accent', false);
  assert.deepEqual(hunk(PHONE, out2).added, [line.replace('accent: true', 'accent: false')]);
});

test('HomePhone.jsx: inserted items copy their siblings (one-line objects, single quotes)', () => {
  const row = 'MOBILE_PANELS[id=urgency].lines[1]';
  const line = PHONE.split('\n')[getFieldInfo(PHONE, row).line - 1];
  assert.match(line, /^ +\[\{ text: .* \}\],$/, 'the row is a one-line array of one-line objects');
  const n = getItems(PHONE, row).length;
  const out = insertItem(PHONE, row, n, { text: ' Always.', delay: 300 });
  assert.deepEqual(hunk(PHONE, out).added, [line.replace(/\],$/, ", { text: ' Always.', delay: 300 }],")]);
  assert.equal(removeItem(out, row, n), PHONE);

  const panel = {
    id: 'reflex',
    video: { $call: 'assetUrl', args: ['/videos/mobile/reflex.mp4'] },
    target: 'cost',
    label: 'A new panel.',
    lines: [[{ text: 'A new panel.' }]],
  };
  const out2 = insertItem(PHONE, 'MOBILE_PANELS', 3, panel);
  assert.deepEqual(getField(out2, 'MOBILE_PANELS[id=reflex]'), panel);
  assert.ok(
    out2.includes(
      "  {\n    id: 'reflex',\n    video: assetUrl('/videos/mobile/reflex.mp4'),\n    target: 'cost',\n" +
        "    label: 'A new panel.',\n    lines: [\n      [{ text: 'A new panel.' }],\n    ],\n  },\n  {\n    id: 'coordination',"
    )
  );
  assert.equal(removeItem(out2, 'MOBILE_PANELS', 3), PHONE);
});

test('a write that changes the id a [id=…] path matched on still verifies', () => {
  const out = setField(PHONE, 'MOBILE_PANELS[id=urgency].id', 'urgent');
  assert.equal(getField(out, 'MOBILE_PANELS[id=urgent].label'), 'Medical interventions demand precision and urgency.');
  assert.equal(setField(out, 'MOBILE_PANELS[id=urgent].id', 'urgency'), PHONE);
});

// ─── home/content.js, RecordReflectRefine.jsx ────────────────────────────

test('content.js: TAGLINE', () => {
  checkEdit(HOME, 'TAGLINE', 'Improve patient care through reflection on video.');
});

test('RecordReflectRefine.jsx: WORDS[1].text keeps its double quotes and leading space', () => {
  const out = checkEdit(RRR, 'WORDS[1].text', ' Review,');
  assert.ok(out.includes('  { text: " Review,", id: 1 },\n'));
});

// ─── neoflix/content.js ──────────────────────────────────────────────────

test('neoflix/content.js: a multi-line template literal changes only the edited line', () => {
  const path = 'sections[id=contact].content';
  const value = getField(NEOFLIX, path);
  const lines = value.split('\n');
  const k = lines.findIndex((l, i) => i > 1 && l.trim()); // a line of its own, not the first
  const edited = lines.map((l, i) => (i === k ? `${l} (edited)` : l)).join('\n');
  const out = checkEdit(NEOFLIX, path, edited);
  const h = hunk(NEOFLIX, out);
  assert.deepEqual([h.removed, h.added], [[lines[k]], [`${lines[k]} (edited)`]]);
  // New text with newlines, backticks, backslashes and a stray ${…}.
  const out2 = checkEdit(NEOFLIX, path, `${value}\n\nUse \`code\`, C:\\path and \${notAVariable}.`);
  assert.ok(out2.includes('Use \\`code\\`, C:\\\\path and \\${notAVariable}.`,'));
  assert.equal(ast(out2).program.body.length, ast(NEOFLIX).program.body.length);
});

test('neoflix/content.js: sections[id=time-sensitive].title', () => {
  const out = checkEdit(NEOFLIX, 'sections[id=time-sensitive].title', 'Medical procedures are time-critical');
  assert.ok(out.includes("    title: 'Medical procedures are time-critical',\n"));
});

// ─── publications/content.js ─────────────────────────────────────────────

test('publications/content.js: baseSections (not exported)', () => {
  const path = 'baseSections[id=narrative].content';
  const value = getField(PUBS, path);
  const lines = value.split('\n');
  const k = lines.findIndex((l, i) => i > 2 && l.length > 40);
  const out = checkEdit(PUBS, path, lines.map((l, i) => (i === k ? l.replace(/\w+/, (w) => `"${w}" \\ \``) : l)).join('\n'));
  const h = hunk(PUBS, out);
  assert.equal(h.removed.length, 1);
  assert.equal(h.added.length, 1);
  assert.match(h.added[0], /"\w+" \\\\ \\`/, 'backslash and backtick escaped, double quotes literal');
});

test('publications/content.js: the page heading', () => {
  assert.equal(typeof getField(PUBS, 'PUBLICATIONS_INTRO.heading'), 'string');
  const out = checkEdit(PUBS, 'PUBLICATIONS_INTRO.lede', 'Six papers, one question: what can a team learn from watching itself work?');
  assert.equal(hunk(PUBS, out).removed.length, 1);
});

test('records.js: the facts the citation tab edits', () => {
  checkEdit(RECORDS, 'publicationRecords.providers.issue', '6');
  const out = checkEdit(RECORDS, 'publicationRecords.narrative.issue', '3');
  assert.ok(out.includes("    volume: '10',\n    issue: '3',\n"));
  assert.equal(setField(out, 'publicationRecords.narrative.issue', null), RECORDS);
  checkEdit(RECORDS, 'publicationRecords.drivingresearch.published', '2023-11-19');
  const kw = checkEdit(RECORDS, 'publicationRecords.providers.keywords', ['video review', 'neonatology']);
  assert.deepEqual(getField(kw, 'publicationRecords.providers.keywords'), ['video review', 'neonatology']);
  const both = setFields(RECORDS, { 'publicationRecords.providers.volume': '110', 'publicationRecords.providers.pages': '1–7' });
  assert.equal(getField(both, 'publicationRecords.providers.volume'), '110');
  assert.equal(getField(both, 'publicationRecords.providers.pages'), '1–7');
});

// ─── publications/records.js ─────────────────────────────────────────────

const ABSTRACT = 'publicationRecords.narrative.abstract';

/** The concatenation lines of the narrative abstract in `src`. */
function abstractLines(src) {
  const lines = src.split('\n');
  const start = lines.indexOf('    abstract:') + 1;
  const end = lines.findIndex((l, i) => i >= start && !l.endsWith("' +"));
  return lines.slice(start, end + 1);
}

function assertAbstractStyle(src) {
  const lines = abstractLines(src);
  lines.forEach((line, i) => {
    const last = i === lines.length - 1;
    assert.match(line, last ? /^ {6}'.*',$/ : /^ {6}'.* ' \+$/, `line ${i}: same indent, quote and separator`);
    assert.ok(line.length <= 83, `line ${i} fits the original width: ${line}`);
  });
}

test('records.js: editing a sentence in the middle of a concatenated abstract', () => {
  const value = getField(RECORDS, ABSTRACT);
  const sentences = value.split(/(?<=\. )/);
  const mid = Math.floor(sentences.length / 2);
  const edited = sentences
    .map((s, i) => (i === mid ? s.replace(/^(\S+ \S+)/, '$1, as several studies of recorded resuscitations have shown,') : s))
    .join('');
  assert.notEqual(edited, value);
  const out = checkEdit(RECORDS, ABSTRACT, edited);
  assertAbstractStyle(out);
  // Every line before the one holding the edited sentence is untouched.
  const before = abstractLines(RECORDS);
  const firstChanged = before.findIndex((l, i) => l !== abstractLines(out)[i]);
  const sentenceStart = sentences.slice(0, mid).join('').length;
  const charsBefore = before.slice(0, firstChanged).reduce((n, l) => n + l.trim().length - (l.endsWith('+') ? 4 : 3), 0);
  assert.ok(charsBefore <= sentenceStart && sentenceStart - charsBefore < 90, 'the re-wrap starts at the edited line');
});

test('records.js: a word swap that keeps the line breaks changes exactly one line', () => {
  const value = getField(RECORDS, ABSTRACT);
  const lines = abstractLines(RECORDS);
  const target = lines[Math.floor(lines.length / 2)];
  const word = /'(\S+) /.exec(target)[1];
  const swapped = word.split('').reverse().join('') === word ? word.toUpperCase() : word.split('').reverse().join('');
  const at = value.indexOf(target.trim().slice(1, -4)); // the piece's text inside the value
  const edited = value.slice(0, at) + swapped + value.slice(at + word.length);
  const out = checkEdit(RECORDS, ABSTRACT, edited);
  const h = hunk(RECORDS, out);
  assert.deepEqual(h.removed, [target]);
  assert.deepEqual(h.added, [target.replace(word, swapped)]);
});

test('records.js: a longer sentence re-wraps and re-joins the old pieces', () => {
  const value = getField(RECORDS, ABSTRACT);
  const edited = value.replace(
    'Video recordings can visualize clinical care in an objective way.',
    'Video recordings can show, objectively and in great detail, how clinical care is actually delivered at the bedside.'
  );
  if (edited === value) return; // the sentence was reworded in the content; nothing to show here
  const out = checkEdit(RECORDS, ABSTRACT, edited);
  assertAbstractStyle(out);
  const h = hunk(RECORDS, out);
  assert.ok(h.removed.length < abstractLines(RECORDS).length / 2, `re-joined after ${h.removed.length} lines`);
});

test('records.js: deleting a sentence re-wraps and reads back exactly', () => {
  const value = getField(RECORDS, ABSTRACT);
  const edited = value.replace('It has a positive effect on guideline adherence, documentation, clinical care and teamwork. ', '');
  const out = checkEdit(RECORDS, ABSTRACT, edited);
  assertAbstractStyle(out);
});

test('records.js: every abstract re-wraps to its own original bytes', () => {
  for (const id of ['narrative', 'practicalguidance', 'drivingresearch', 'internationalcollab']) {
    const path = `publicationRecords.${id}.abstract`;
    const value = getField(RECORDS, path);
    // Changing the first word forces the whole abstract to be re-wrapped.
    const out = checkEdit(RECORDS, path, `Hence: ${value}`);
    assert.equal(getFieldInfo(out, path).kind, 'concat');
  }
});

test('records.js: a short abstract becomes a single string literal', () => {
  const out = setField(RECORDS, ABSTRACT, 'Short.');
  assert.ok(out.includes("    abstract:\n      'Short.',\n    title:"));
  assert.equal(getFieldInfo(out, ABSTRACT).kind, 'string');
});

test('records.js: providers.authors — replace, insert, remove', () => {
  const path = 'publicationRecords.providers.authors';
  const authors = getField(RECORDS, path);
  assert.ok(authors.includes('Arjan B. te Pas'));
  const replaced = [...authors.slice(0, 2), 'New Person', ...authors.slice(2).map((a) => (a === 'Arjan B. te Pas' ? 'A. B. te Pas' : a))];
  const out = checkEdit(RECORDS, path, replaced);
  const h = hunk(RECORDS, out);
  assert.deepEqual(h.added.filter((l) => !h.removed.includes(l)), ["      'New Person',", "      'A. B. te Pas',"]);
  assert.deepEqual(h.removed.filter((l) => !h.added.includes(l)), ["      'Arjan B. te Pas',"]);

  const inserted = insertItem(RECORDS, path, 5, 'Last Author');
  assert.deepEqual(hunk(RECORDS, inserted).added, ["      'Last Author',"]);
  assert.deepEqual(getItems(inserted, path), [...authors, 'Last Author']);
  assert.equal(removeItem(inserted, path, 5), RECORDS);

  const removed = removeItem(RECORDS, path, 0);
  const h2 = hunk(RECORDS, removed);
  assert.deepEqual([h2.removed, h2.added], [[`      '${authors[0]}',`], []]);
  assert.equal(insertItem(removed, path, 0, 'Veerle Heesters'), RECORDS);

  checkEdit(RECORDS, path, authors.slice(1)); // whole-array write that removes one
});

test('records.js: providers.licence null → "CC BY" → null', () => {
  const out = checkEdit(RECORDS, 'publicationRecords.providers.licence', 'CC BY');
  assert.deepEqual(hunk(RECORDS, out).added, ["    licence: 'CC BY',"]);
  assert.equal(setField(out, 'publicationRecords.providers.licence', null), RECORDS);
});

test('records.js: adding a whole new record in sibling style, then removing it', () => {
  const record = {
    title: 'A new paper on video review of neonatal resuscitation in the delivery room',
    authors: ['Veerle Heesters', 'Arjan B. te Pas'],
    journal: 'Resuscitation',
    published: '2027-03-01',
    doi: '10.1016/j.example.2027.000001',
    licence: null,
  };
  const out = setField(RECORDS, 'publicationRecords.newpaper', record);
  assert.deepEqual(getField(out, 'publicationRecords.newpaper'), record);
  assert.deepEqual(hunk(RECORDS, out).added, [
    '  newpaper: {',
    '    title:',
    "      'A new paper on video review of neonatal resuscitation in the delivery room',",
    '    authors: [',
    "      'Veerle Heesters',",
    "      'Arjan B. te Pas',",
    '    ],',
    "    journal: 'Resuscitation',",
    "    published: '2027-03-01',",
    "    doi: '10.1016/j.example.2027.000001',",
    '    licence: null,',
    '  },',
  ]);
  assert.deepEqual(listKeys(out, 'publicationRecords').at(-1), 'newpaper');
  assert.equal(setField(out, 'publicationRecords.newpaper', undefined), RECORDS);
});

test('records.js: a new abstract key is wrapped like the other abstracts', () => {
  const text = Array(5).fill('This is a fresh abstract for the providers paper.').join(' ');
  const out = setField(RECORDS, 'publicationRecords.providers.abstract', text);
  assert.equal(getField(out, 'publicationRecords.providers.abstract'), text);
  const added = hunk(RECORDS, out).added;
  assert.equal(added[0], '    abstract:');
  added.slice(1, -1).forEach((l) => assert.match(l, /^ {6}'.* ' \+$/));
  assert.match(added.at(-1), /^ {6}'.*',$/);
  assert.equal(setField(out, 'publicationRecords.providers.abstract', undefined), RECORDS);
});

test('records.js: publicationOrder insert / move / remove round trips', () => {
  const ins = insertItem(RECORDS, 'publicationOrder', 2, 'newpaper');
  assert.deepEqual(hunk(RECORDS, ins).added, ["  'newpaper',"]);
  assert.equal(getItems(ins, 'publicationOrder')[2], 'newpaper');
  assert.equal(removeItem(ins, 'publicationOrder', 2), RECORDS);

  const n = getItems(RECORDS, 'publicationOrder').length;
  const app = insertItem(RECORDS, 'publicationOrder', n, 'newpaper');
  const h = hunk(RECORDS, app);
  assert.deepEqual([h.removed, h.added], [[], ["  'newpaper',"]]);
  assert.equal(RECORDS.split('\n')[h.line - 2], `  '${getItems(RECORDS, 'publicationOrder')[n - 1]}',`);
  assert.equal(removeItem(app, 'publicationOrder', n), RECORDS);

  for (const [from, to] of [[0, 5], [5, 0], [1, 2], [3, 1]]) {
    const moved = moveItem(RECORDS, 'publicationOrder', from, to);
    const order = getItems(RECORDS, 'publicationOrder');
    order.splice(to, 0, order.splice(from, 1)[0]);
    assert.deepEqual(getItems(moved, 'publicationOrder'), order);
    assert.equal(moved.split('\n').length, RECORDS.split('\n').length);
    assert.equal(moveItem(moved, 'publicationOrder', to, from), RECORDS, `move ${from}→${to} and back`);
  }
  assert.equal(moveItem(RECORDS, 'publicationOrder', 2, 2), RECORDS);
  assert.throws(() => moveItem(RECORDS, 'publicationOrder', 0, n), RangeError);
  assert.throws(() => insertItem(RECORDS, 'publicationOrder', n + 1, 'x'), RangeError);

  // A whole-array write is applied as the minimal list edit.
  const order = getItems(RECORDS, 'publicationOrder');
  checkEdit(RECORDS, 'publicationOrder', [order[1], order[0], ...order.slice(2), 'newpaper']);
});

test('records.js: publicationSlugs.narrative', () => {
  const out = checkEdit(RECORDS, 'publicationSlugs.narrative', 'narrative-review-2022');
  assert.ok(out.includes("  narrative: 'narrative-review-2022',\n  providers"));
});

// ─── shared/routeMeta.js ─────────────────────────────────────────────────

test('routeMeta.js: editing a title keeps ${SITE_NAME} a live expression', () => {
  const path = "ROUTE_META['/neoflix'].title";
  const out = checkEdit(ROUTES, path, 'How video reflection works | ${SITE_NAME}');
  assert.ok(out.includes('    title: `How video reflection works | ${SITE_NAME}`,\n'));
  const tpl = findTemplate(out, 'How video reflection works');
  assert.equal(tpl.expressions.length, 1);
  assert.equal(tpl.expressions[0].type, 'Identifier');
  assert.equal(tpl.expressions[0].name, 'SITE_NAME');
  // Whitespace inside ${ } is the same expression.
  assert.equal(setField(ROUTES, path, 'How video review works | ${ SITE_NAME }'), ROUTES);
});

test('routeMeta.js: only known or module-scope ${…} stay live; everything else is escaped', () => {
  const path = "ROUTE_META['/neoflix'].title";
  const SOURCE = `const SITE_URL = '';\n${ROUTES}\nfunction clampDescription() {}\n`;
  // SITE_URL is declared above ROUTE_META, clampDescription is a hoisted
  // function; price/UNKNOWN are not bound and would throw at load time.
  const out = setField(SOURCE, path, 'A ${SITE_URL} ${price} ${UNKNOWN} ${clampDescription} ${SITE_NAME} `x`');
  assert.ok(out.includes('title: `A ${SITE_URL} \\${price} \\${UNKNOWN} ${clampDescription} ${SITE_NAME} \\`x\\``,'));
  assert.deepEqual(
    findTemplate(out, 'A ').expressions.map((e) => e.name),
    ['SITE_URL', 'clampDescription', 'SITE_NAME']
  );
  // Removing the expression keeps the template a template.
  const plain = checkEdit(SOURCE, path, 'How video review works');
  assert.ok(plain.includes('    title: `How video review works`,\n'));
});

test("routeMeta.js: ROUTE_META['/'].description", () => {
  const out = checkEdit(
    ROUTES,
    "ROUTE_META['/'].description",
    'Video recording in healthcare: improve training, reduce errors, enhance patient safety.'
  );
  assert.deepEqual(hunk(ROUTES, out).added, [
    "      'Video recording in healthcare: improve training, reduce errors, enhance patient safety.',",
  ]);
});

test('routeMeta.js: a new route is printed like its siblings', () => {
  const out = setField(ROUTES, "ROUTE_META['/about']", {
    title: 'About | ${SITE_NAME}',
    description: 'Who builds Neoflix, why video review matters to us, and how to get in touch with the team.',
  });
  assert.deepEqual(hunk(ROUTES, out).added, [
    "  '/about': {",
    '    title: `About | ${SITE_NAME}`,',
    '    description:',
    "      'Who builds Neoflix, why video review matters to us, and how to get in touch with the team.',",
    '  },',
  ]);
  assert.equal(setField(out, "ROUTE_META['/about']", undefined), ROUTES);
});

test('routeMeta.js: removing a key takes the comment lines above it', () => {
  const out = setField(ROUTES, "ROUTE_META['/contact'].canonicalPath", undefined);
  const h = hunk(ROUTES, out);
  assert.equal(h.removed.length, 5);
  assert.equal(h.removed.at(-1), "    canonicalPath: '/neoflix',");
  assert.ok(h.removed.slice(0, 4).every((l) => l.trim().startsWith('//')));
});

function findTemplate(src, startsWith) {
  let found = null;
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'TemplateLiteral' && node.quasis[0].value.cooked.startsWith(startsWith)) found = node;
    for (const k of Object.keys(node)) if (k !== 'loc') visit(node[k]);
  };
  visit(ast(src).program);
  assert.ok(found, `template starting ${JSON.stringify(startsWith)}`);
  return found;
}

// ─── setFields ───────────────────────────────────────────────────────────

test('setFields: batch result does not depend on key order', () => {
  const edits = {
    'STORIES.pressure.headlines[0].firstLine': 'First',
    'STORIES.pressure.headlines[1]': undefined, // removes an element before…
    'STORIES.pressure.headlines[2].secondLine': '…an element addressed by its original index',
    'STORIES.reflection.header.line3': 'strengthen',
    'STORIES.reflection.header.line5': 'appended',
    'STORIES.pressure.sectionTargets[2]': 'costs',
  };
  const forward = setFields(STORY, edits);
  const backward = setFields(STORY, Object.fromEntries(Object.entries(edits).reverse()));
  assert.equal(forward, backward);
  assert.equal(getField(forward, 'STORIES.pressure.headlines[0].firstLine'), 'First');
  assert.equal(getField(forward, 'STORIES.pressure.headlines[1].secondLine'), '…an element addressed by its original index');
  assert.equal(getItems(forward, 'STORIES.pressure.headlines').length, 2);
  assert.equal(getField(forward, 'STORIES.reflection.header.line5'), 'appended');
  assert.deepEqual(getField(forward, 'STORIES.pressure.sectionTargets'), ['time-sensitive', 'like-a-dance', 'costs']);
  assert.doesNotThrow(() => ast(forward));
  assert.equal(setFields(STORY, {}), STORY);
});

test('setFields: overlapping paths are refused', () => {
  assert.throws(
    () => setFields(STORY, { 'STORIES.pressure.header': { line1: 'x' }, 'STORIES.pressure.header.line1': 'y' }),
    { code: 'conflict' }
  );
  assert.throws(
    () => setFields(PHONE, { 'MOBILE_PANELS[2]': undefined, 'MOBILE_PANELS[id=urgency].label': 'x' }),
    { code: 'conflict' }
  );
});

// ─── general guarantees ──────────────────────────────────────────────────

test('writing the current value returns the identical string', () => {
  for (const [src, path] of [
    [STORY, 'STORIES'],
    [RECORDS, 'publicationRecords'],
    [ROUTES, 'ROUTE_META'],
    [PHONE, 'MOBILE_PANELS'],
    [NEOFLIX, 'sections'],
  ]) {
    assert.equal(setField(src, path, getField(src, path)), src, path);
  }
});

test('a whole-object write touches only the keys that differ', () => {
  const { line2prefix, ...header } = getField(STORY, 'STORIES.pressure.header');
  assert.equal(line2prefix, '');
  const out = checkEdit(STORY, 'STORIES.pressure.header', { ...header, line3: 'counts' });
  const h = hunk(STORY, out);
  assert.deepEqual(h.removed.filter((l) => !h.added.includes(l)), ["      line2prefix: '',", `      line3: '${header.line3}'`]);
  assert.deepEqual(h.added.filter((l) => !h.removed.includes(l)), ["      line3: 'counts'"]);
  // Writing undefined for a key inside a whole-object write removes it too.
  assert.equal(setField(STORY, 'STORIES.pressure.header', { ...header, line2prefix: undefined }), setField(STORY, 'STORIES.pressure.header.line2prefix', undefined));
});

test('appending to an object without trailing commas, and removing again', () => {
  const line3 = getField(STORY, 'STORIES.pressure.header.line3');
  const out = setField(STORY, 'STORIES.pressure.header.line4', 'too');
  const h = hunk(STORY, out);
  assert.deepEqual([h.removed, h.added], [[`      line3: '${line3}'`], [`      line3: '${line3}',`, "      line4: 'too'"]]);
  assert.equal(setField(out, 'STORIES.pressure.header.line4', undefined), STORY);
});

test('errors', () => {
  assert.throws(() => setField(STORY, 'STORIES.nope.deeper', 'x'), { code: 'not-found' });
  assert.throws(() => setField(STORY, 'STORIES', undefined), { code: 'not-editable' });
  assert.throws(() => setField(STORY, 'STORIES.pressure.headlines[0].firstLine', () => 1), { code: 'unprintable' });
  assert.throws(() => setField(STORY, 'BASE_INDEX', Infinity), { code: 'unprintable' });
  assert.throws(() => setField(STORY, 'BASE_INDEX', { $source: '1 +' }), { code: 'unprintable' });
  assert.throws(() => getField('const a = ;', 'a'), { code: 'parse' });
  assert.throws(() => insertItem(STORY, 'STORIES', 0, 'x'), { code: 'not-array' });
});

// ─── synthetic layouts ───────────────────────────────────────────────────

test('arrays without a trailing comma: comments travel with their item', () => {
  const src = "export const A = [\n  'a',\n  // about b\n  'b',\n  'c'\n];\n";
  const moved = moveItem(src, 'A', 1, 2);
  assert.equal(moved, "export const A = [\n  'a',\n  'c',\n  // about b\n  'b'\n];\n");
  assert.equal(moveItem(moved, 'A', 2, 1), src);
  const appended = insertItem(src, 'A', 3, 'd');
  assert.equal(appended, "export const A = [\n  'a',\n  // about b\n  'b',\n  'c',\n  'd'\n];\n");
  assert.equal(removeItem(appended, 'A', 3), src);
  assert.equal(removeItem(src, 'A', 1), "export const A = [\n  'a',\n  'c'\n];\n");
});

test('closing bracket on the last line, single-line arrays, empty containers', () => {
  const hug = "const H = [\n  'a',\n  'b'];\n";
  assert.equal(insertItem(hug, 'H', 2, 'c'), "const H = [\n  'a',\n  'b',\n  'c'];\n");
  assert.equal(moveItem(hug, 'H', 1, 0), "const H = [\n  'b',\n  'a'];\n");
  assert.equal(moveItem(moveItem(hug, 'H', 1, 0), 'H', 0, 1), hug);

  const inline = 'const I = { list: ["a", "b"], none: [], obj: {} };\n';
  assert.equal(insertItem(inline, 'I.list', 1, 'x'), 'const I = { list: ["a", "x", "b"], none: [], obj: {} };\n');
  assert.equal(removeItem(inline, 'I.list', 0), 'const I = { list: ["b"], none: [], obj: {} };\n');
  assert.equal(insertItem(inline, 'I.none', 0, 'x'), 'const I = { list: ["a", "b"], none: ["x"], obj: {} };\n');
  assert.equal(removeItem(insertItem(inline, 'I.none', 0, 'x'), 'I.none', 0), inline);
  assert.equal(setField(inline, 'I.obj.k', 1), 'const I = { list: ["a", "b"], none: [], obj: { k: 1 } };\n');
  assert.equal(setField(setField(inline, 'I.obj.k', 1), 'I.obj.k', undefined), inline);
  // Something that doesn't fit on the line opens a block.
  const long = 'x'.repeat(70);
  assert.equal(setField('const E = {};\n', 'E.k', long), `const E = {\n  k: '${long}',\n};\n`);
});

test('CRLF files stay CRLF', () => {
  const src = "const C = {\r\n  a: 'x',\r\n  b: [\r\n    1,\r\n  ],\r\n};\r\n";
  let out = setField(src, 'C.c', 'new');
  out = insertItem(out, 'C.b', 1, 2);
  out = setField(out, 'C.a', 'line\none');
  assert.equal(out, "const C = {\r\n  a: 'line\\none',\r\n  b: [\r\n    1,\r\n    2,\r\n  ],\r\n  c: 'new',\r\n};\r\n");
});

test('single-line concatenations keep their untouched pieces', () => {
  const src = "const S = { s: 'Hello, ' + 'wide ' + 'world.' };\n";
  const out = setField(src, 'S.s', 'Hello, wide planet.');
  assert.equal(out, "const S = { s: 'Hello, ' + 'wide ' + 'planet.' };\n");
  assert.equal(setField(out, 'S.s', 'Hello, wide world.'), src);
});

test('values inside parentheses, shorthand properties and type changes', () => {
  const src = 'const name = "x";\nconst P = { a: ("paren"), name, n: 1 };\n';
  assert.equal(setField(src, 'P.a', 'new'), 'const name = "x";\nconst P = { a: ("new"), name, n: 1 };\n');
  assert.deepEqual(getField(src, 'P.name'), { $ref: 'name' });
  assert.equal(setField(src, 'P.name', 'literal'), 'const name = "x";\nconst P = { a: ("paren"), name: "literal", n: 1 };\n');
  assert.equal(setField(src, 'P.n', [1, 2]), 'const name = "x";\nconst P = { a: ("paren"), name, n: [1, 2] };\n');
  assert.equal(setField(src, 'P.n', { $ref: 'name' }), 'const name = "x";\nconst P = { a: ("paren"), name, n: name };\n');
  assert.equal(setField(src, 'P.n', -2.5), 'const name = "x";\nconst P = { a: ("paren"), name, n: -2.5 };\n');
});

// ─── sweep ───────────────────────────────────────────────────────────────

test('sweep: every string/number/boolean leaf in every fixture survives an edit and its undo', () => {
  const awkward = ['', ` it's "q" \`b\` \\ \${SITE_NAME} \${x} $`, ' line\nbreak\r\n\ttab', ' 😀 é – ‑ ​﻿'];
  const fixtures = { STORY, PHONE, HOME, NEOFLIX, PUBS, RECORDS, ROUTES, RRR };
  let edits = 0;
  for (const [name, src] of Object.entries(fixtures)) {
    const roots = [];
    for (const st of ast(src).program.body) {
      const d = st.type === 'ExportNamedDeclaration' ? st.declaration : st;
      if (d?.type === 'VariableDeclaration') for (const x of d.declarations) if (x.id.type === 'Identifier' && x.init) roots.push(x.id.name);
    }
    const leaves = [];
    const visit = (path, v) => {
      if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) leaves.push([path, v]);
      else if (Array.isArray(v)) v.forEach((x, i) => visit(joinPath(path, i), x));
      else if (v && !('$source' in v || '$ref' in v || '$call' in v)) for (const k of Object.keys(v)) visit(joinPath(path, k), v[k]);
    };
    for (const r of roots) visit(r, getField(src, r));
    for (const [path, v] of leaves) {
      const values = typeof v === 'string' ? awkward.map((w) => v + w) : [typeof v === 'number' ? v + 1 : typeof v === 'boolean' ? !v : 'now a string'];
      for (const value of values) {
        if (value === v) continue;
        const where = `${name} ${path} ← ${JSON.stringify(value).slice(0, 40)}`;
        const info = getFieldInfo(src, path);
        const out = setField(src, path, value);
        // ${x} is unbound, so it reads back literally; ${SITE_NAME} may be live.
        assert.equal(String(getField(out, path)).replace(/\$\{\s*(\w+)\s*\}/g, '${$1}'), String(value), where);
        assert.equal(out.slice(0, info.start), src.slice(0, info.start), where);
        assert.equal(out.slice(out.length - (src.length - info.end)), src.slice(info.end), where);
        assert.equal(setField(out, path, v), src, where);
        edits++;
      }
    }
  }
  assert.ok(edits > 500, `${edits} edits`);
});
