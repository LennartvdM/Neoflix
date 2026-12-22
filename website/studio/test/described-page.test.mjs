// A site page written down in website/site.pages.js (`edit`) instead of
// programmed: the logic behind its editor and the wording of its changes.
//
//   node --test studio/test/described-page.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aOne, describedAt, fileOf, itemTitle, newItem, placeForNew, problemsWith } from '../core/describedPage.js';
import { summarize } from '../core/changeSummary.js';
import { getField, getItems, insertItem, moveItem, removeItem, setField } from '../core/jsfields.js';
import { SITE_FILES } from '../../site.pages.js';

const PATH = 'website/pages/about/content.js';
const TEAM = {
  list: 'TEAM',
  one: 'person',
  label: 'People',
  title: 'name',
  last: ['office'],
  add: { name: '', role: '', tags: [] },
  fields: [
    { at: 'name', type: 'text', label: 'Name' },
    { at: 'role', type: 'long', label: 'Role' },
    { at: 'tags', type: 'strings', label: 'LinkedIn topics' },
  ],
};
const PAGE = {
  id: 'about',
  name: 'About page',
  nav: 'About',
  live: '/about',
  files: { [PATH]: { label: 'Text', names: ['ABOUT', 'TEAM'] } },
  edit: { blocks: [{ label: 'Opening', fields: [{ at: 'ABOUT.heading', type: 'text', label: 'Heading' }] }, TEAM] },
};
const SRC = `// Who we are.
export const ABOUT = { heading: 'Us' };

export const TEAM = [
  { id: 'ada', name: 'Ada', role: 'Engineer', tags: ['one'] },
  // the desk
  { id: 'office', name: 'Office', role: 'Post', tags: [] },
];
`;
const valueAt = (src) => (at) => getField(src, at);

test('a sound description has nothing wrong with it; a wrong one is told what', () => {
  assert.deepEqual(problemsWith(PAGE, valueAt(SRC)), []);
  const wrong = (edit) => problemsWith({ ...PAGE, edit: { blocks: [edit] } }, valueAt(SRC)).join(' | ');
  assert.match(wrong({ label: 'X', fields: [{ at: 'ABOUT.headline', type: 'text', label: 'H' }] }), /there is no “ABOUT.headline”/);
  assert.match(wrong({ label: 'X', fields: [{ at: 'OTHER.x', type: 'text', label: 'H' }] }), /no file of the page names OTHER/);
  assert.match(wrong({ label: 'X', fields: [{ at: 'ABOUT.heading', type: 'colour', label: 'H' }] }), /type colour/);
  assert.match(wrong({ ...TEAM, title: undefined }), /has no `title`/);
  assert.match(wrong({ ...TEAM, fields: [{ at: 'nmae', type: 'text', label: 'Name' }] }), /no item of TEAM has “nmae”/);
  assert.match(wrong({ ...TEAM, add: { id: 'x', name: '' } }), /can't have an id/);
  assert.match(problemsWith(PAGE, valueAt(SRC.replace("id: 'office'", "id: 'ada'"))).join(), /needs an `id` of its own/);
  assert.match(problemsWith({ ...PAGE, edit: undefined }, valueAt(SRC)).join(), /nothing to edit/);
});

test('a new item is blank, has an id of its own, and goes before the ones that stay last', () => {
  const items = getItems(SRC, 'TEAM');
  let n = 0;
  const first = newItem(TEAM, items, () => 0);
  assert.deepEqual(first, { id: 'person-0000', name: '', role: '', tags: [] });
  const second = newItem(TEAM, [...items, first], () => (n++ ? 0.5 : 0));
  assert.notEqual(second.id, first.id, 'tries again when the id is taken');
  assert.notEqual(second.tags, TEAM.add.tags, 'its own copy');
  assert.equal(placeForNew(TEAM, items), 1);
  assert.equal(placeForNew(TEAM, []), 0);
  assert.equal(placeForNew({ ...TEAM, last: undefined }, items), 2);
  assert.equal(itemTitle(TEAM, first), 'New person');
  assert.equal(aOne('article'), 'an article');

  const out = insertItem(SRC, 'TEAM', 1, first);
  assert.deepEqual(getItems(out, 'TEAM').map((x) => x.id), ['ada', 'person-0000', 'office']);
  assert.ok(out.includes('// the desk'), 'comments stay');
  assert.equal(removeItem(out, 'TEAM', 1), SRC, 'and removing it gives the file back');
});

test('a value leads to its file and to its field', () => {
  assert.equal(fileOf(PAGE, 'TEAM[id=ada].name'), PATH);
  assert.equal(fileOf(PAGE, 'NOPE'), undefined);
  assert.equal(describedAt(PAGE, ['ABOUT', 'heading']).field.label, 'Heading');
  assert.equal(describedAt(PAGE, ['TEAM', { id: 'ada' }, 'role']).field.label, 'Role');
  assert.equal(describedAt(PAGE, ['TEAM', { id: 'ada' }]).field, undefined);
  assert.equal(describedAt(PAGE, ['ABOUT', 'secret']), null);
});

test('its changes are worded with the names its editor shows', () => {
  SITE_FILES[PATH] = { page: PAGE, ...PAGE.files[PATH] };
  const say = (after) => summarize([{ path: PATH, before: SRC, after }]);
  try {
    const one = say(setField(setField(SRC, 'ABOUT.heading', 'Who we are'), 'TEAM[id=ada].role', 'Chief engineer'));
    assert.match(one.summary, /\*\*About\*\*/);
    assert.match(one.summary, /Opening, the heading: “Us” → “Who we are”/);
    assert.match(one.summary, /“Ada”, the role: “Engineer” → “Chief engineer”/);
    assert.equal(one.title, 'About: edit “Opening”, edit “Ada”');
    assert.match(say(setField(SRC, 'TEAM[id=ada].tags', ['one', 'two'])).summary, /“Ada”, the LinkedIn topics: /);
    const added = say(insertItem(SRC, 'TEAM', 1, { id: 'person-1', name: 'Bo', role: '', tags: [] }));
    assert.match(added.summary, /Person “Bo” added/);
    assert.equal(added.title, 'About: add a person');
    assert.match(say(removeItem(SRC, 'TEAM', 0)).summary, /Person “Ada” removed/);
    assert.match(say(moveItem(SRC, 'TEAM', 0, 1)).summary, /The order of the people: Office, Ada/);
  } finally {
    delete SITE_FILES[PATH];
  }
});
