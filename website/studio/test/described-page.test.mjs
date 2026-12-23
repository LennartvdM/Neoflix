// A site page written down in website/site.pages.js (`edit`) instead of
// programmed: the logic behind its editor and the wording of its changes.
//
//   node --test studio/test/described-page.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aOne, describedAt, fieldsOf, fileOf, itemTitle, mapPictures, newItem, placeForNew, problemsWith, standingUnder, switchTo, valueIn } from '../core/describedPage.js';
import { fitWithin, isPictureFolder, isPictureIn, pictureAddress, pictureFile, pictureName } from '../core/pictures.js';
import { summarize } from '../core/changeSummary.js';
import { getField, getItems, insertItem, moveItem, removeItem, setField, setFields } from '../core/jsfields.js';
import { SITE_FILES } from '../core/sitePages.js';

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

test('what stands under an item is found, and has to be on the same page', () => {
  const notes = { list: 'NOTES', under: { list: 'TEAM', by: 'to' }, one: 'note', label: 'Notes', title: 'text', fields: [{ at: 'text', type: 'long', label: 'Text' }] };
  const page = { ...PAGE, files: { [PATH]: { label: 'Text', names: ['ABOUT', 'TEAM', 'NOTES'] } }, edit: { blocks: [...PAGE.edit.blocks, notes] } };
  const src = `${SRC}export const NOTES = [{ id: 'n1', to: 'ada', text: 'x' }, { id: 'n2', to: 'office', text: 'y' }, { id: 'n3', to: 'ada', text: 'z' }];\n`;
  assert.deepEqual(problemsWith(page, valueAt(src)), []);
  assert.deepEqual(standingUnder(page, TEAM, 'ada', (list) => getItems(src, list)).map((u) => [u.block.one, u.ids]), [['note', ['n1', 'n3']]]);
  assert.deepEqual(standingUnder(page, TEAM, 'nobody', (list) => getItems(src, list)), []);
  const lost = { ...page, edit: { blocks: [notes] } };
  assert.match(problemsWith(lost, valueAt(src)).join(), /NOTES is `under` a list/);
});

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

test('a switch keeps the day it was switched, and back again is as if nobody touched it', () => {
  const field = { at: 'PARTS.stories.on', since: 'PARTS.stories.since', type: 'switch', label: 'Stories' };
  const src = "export const PARTS = {\n  stories: { on: false, since: '' },\n};\n";
  const page = { id: 'site', files: { x: { names: ['PARTS'] } }, edit: { blocks: [{ label: 'Parts', fields: [field] }] } };
  assert.deepEqual(problemsWith(page, valueAt(src)), []);
  assert.match(problemsWith({ ...page, edit: { blocks: [{ label: 'Parts', fields: [{ ...field, since: undefined }] }] } }, valueAt(src)).join(), /needs `since`/);
  const first = { on: false, since: '' };
  const on = setFields(src, switchTo(field, true, first, '2026-12-22'));
  assert.equal(on, src.replace('false', 'true').replace("''", "'2026-12-22'"));
  assert.equal(setFields(on, switchTo(field, false, first, '2026-12-23')), src);
  // Off again after it was live: that day counts.
  assert.deepEqual(switchTo(field, false, { on: true, since: '2026-12-22' }, '2027-01-05'), { 'PARTS.stories.on': false, 'PARTS.stories.since': '2027-01-05' });
  assert.equal(describedAt(page, ['PARTS', 'stories', 'since']).field, field);
});

test('a choice between fixed things says them by name', () => {
  const page = { id: 'site', name: 'Site', live: '/', files: { 'website/x.js': { label: 'Site', names: ['LANG'] } }, edit: { blocks: [{ label: 'It', fields: [{ at: 'LANG', type: 'choice', options: { en: 'English', nl: 'Dutch' }, label: 'Language' }] }] } };
  const src = "export const LANG = 'en';\n";
  assert.deepEqual(problemsWith(page, valueAt(src)), []);
  SITE_FILES['website/x.js'] = { page, ...page.files['website/x.js'] };
  try {
    assert.match(summarize([{ path: 'website/x.js', before: src, after: setField(src, 'LANG', 'nl') }]).summary, /“English” → “Dutch”/);
  } finally {
    delete SITE_FILES['website/x.js'];
  }
});

test('a choice keeps an id, and is said by name', () => {
  const field = { at: 'about', type: 'choice', from: 'SUBJECTS', name: 'name', none: 'No subject', label: 'Subject' };
  const notes = { list: 'NOTES', one: 'note', label: 'Notes', title: 'text', add: { text: '', about: '' }, fields: [{ at: 'text', type: 'long', label: 'Text' }, field] };
  const subjects = { list: 'SUBJECTS', one: 'subject', label: 'Subjects', title: 'name', fields: [{ at: 'name', type: 'text', label: 'Name' }] };
  const page = { id: 'notes', name: 'Notes', live: '/notes', files: { 'website/notes.js': { label: 'Notes', names: ['NOTES', 'SUBJECTS'] } }, edit: { blocks: [subjects, notes] } };
  const src = "export const NOTES = [{ id: 'n1', text: 'Hello' }];\nexport const SUBJECTS = [{ id: 's1', name: 'First steps' }, { id: 's2', name: 'Parents' }];\n";
  assert.deepEqual(problemsWith(page, valueAt(src)), []);
  assert.match(problemsWith({ ...page, edit: { blocks: [notes] } }, valueAt(src)).join(), /the choice “about” needs `from`/);
  SITE_FILES['website/notes.js'] = { page, ...page.files['website/notes.js'] };
  try {
    const one = setField(src, 'NOTES[id=n1].about', 's1');
    const say = (before, after) => summarize([{ path: 'website/notes.js', before, after }]).summary;
    assert.match(say(src, one), /“Hello”, the subject: “No subject” → “First steps”/);
    assert.match(say(one, setField(one, 'NOTES[id=n1].about', 's2')), /“First steps” → “Parents”/);
    assert.match(say(one, setField(one, 'NOTES[id=n1].about', '')), /“First steps” → “No subject”/);
    // One of each kind added isn't two of one kind.
    const more = insertItem(insertItem(one, 'SUBJECTS', 2, { id: 's3', name: 'Nights' }), 'NOTES', 1, { id: 'n2', text: 'Bye' });
    assert.match(summarize([{ path: 'website/notes.js', before: src, after: more }]).title, /edit “Hello”, add a note and a subject/);
  } finally {
    delete SITE_FILES['website/notes.js'];
  }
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

// --- pictures ------------------------------------------------------------------

const FOLDER = 'website/public/about/';

test('a picture is a plain webp, jpg or png in the folder of its page, and nothing else', () => {
  for (const ok of [FOLDER, 'website/public/pages/about-us/']) assert.ok(isPictureFolder(ok), ok);
  for (const no of ['website/public/', 'website/public/about', 'website/public/papers/', 'website/public/../', 'website/studio/', '', undefined]) assert.ok(!isPictureFolder(no), String(no));
  assert.ok(isPictureIn(FOLDER, `${FOLDER}ada-1f3c.webp`));
  for (const no of ['ada.svg', 'ada.html', 'Ada.png', '.png', 'sub/ada.png', '../ada.png', 'ada.png.js', 'ada']) assert.ok(!isPictureIn(FOLDER, FOLDER + no), no);
  assert.equal(pictureFile(FOLDER, '/about/ada.jpg'), `${FOLDER}ada.jpg`);
  assert.equal(pictureAddress(`${FOLDER}ada.jpg`), '/about/ada.jpg');
  for (const no of ['/previews/x.png', 'https://example.org/a.png', '', null]) assert.equal(pictureFile(FOLDER, no), null);
});

test('an uploaded picture gets a plain name no other has, and a size that fits', () => {
  assert.equal(pictureName('Équipe & co (1).HEIC', 'webp', new Set(), () => 0), 'equipe-co-1-0000.webp');
  assert.equal(pictureName('照片.png', 'png', new Set(), () => 0), 'picture-0000.png');
  let n = 0;
  assert.notEqual(pictureName('a.png', 'png', new Set(['a-0000.png']), () => (n++ ? 0.5 : 0)), 'a-0000.png');
  assert.ok(isPictureIn(FOLDER, FOLDER + pictureName(`${'x'.repeat(39)}-${'y'.repeat(30)}.jpg`, 'jpg')));
  assert.deepEqual(fitWithin(4032, 3024), { w: 2000, h: 1500 });
  assert.deepEqual(fitWithin(300, 200), { w: 300, h: 200 });
  assert.deepEqual(fitWithin(10000, 2), { w: 6000, h: 1 });
  assert.deepEqual(fitWithin(1000, 6000), { w: 1000, h: 6000 }); // a long flowchart stays readable
});

const ILLUSTRATED = {
  ...PAGE,
  pictures: FOLDER,
  edit: {
    blocks: [
      { label: 'Opening', fields: [{ at: 'ABOUT.photo', alt: 'ABOUT.photoAlt', type: 'picture', label: 'Photo' }] },
      { ...TEAM, fields: [{ at: 'face', alt: 'faceAlt', type: 'picture', label: 'Portrait' }] },
    ],
  },
};
const PICS = `export const ABOUT = { photo: '/about/a.webp', photoAlt: '' };
export const TEAM = [{ id: 'ada', name: 'Ada', face: '', faceAlt: '' }, { id: 'bo', name: 'Bo', face: '/about/b.jpg', faceAlt: 'Bo' }];
`;

test('a picture needs a folder and a place for its description', () => {
  assert.deepEqual(problemsWith(ILLUSTRATED, valueAt(PICS)), []);
  assert.match(problemsWith({ ...ILLUSTRATED, pictures: undefined }, valueAt(PICS)).join(), /needs `pictures`/);
  const bare = (alt) => problemsWith({ ...ILLUSTRATED, edit: { blocks: [{ label: 'X', fields: [{ at: 'ABOUT.photo', alt, type: 'picture', label: 'P' }] }] } }, valueAt(PICS)).join();
  assert.match(bare(undefined), /needs `alt`/);
  assert.match(bare('ABOUT.nope'), /there is no “ABOUT.nope”/);
  assert.equal(bare(false), '');
});

test('the preview is given pictures it can show, and everything else untouched', () => {
  const values = { ABOUT: getField(PICS, 'ABOUT'), TEAM: getField(PICS, 'TEAM') };
  const out = mapPictures(ILLUSTRATED, values, (a) => (a === '/about/b.jpg' ? 'data:x' : a));
  assert.equal(out.ABOUT, values.ABOUT);
  assert.equal(out.TEAM[0], values.TEAM[0], 'an empty one stays empty');
  assert.equal(out.TEAM[1].face, 'data:x');
  assert.equal(values.TEAM[1].face, '/about/b.jpg', 'her own values are not changed');
});

test('a change of picture and of its description read as that', () => {
  SITE_FILES[PATH] = { page: ILLUSTRATED, ...PAGE.files[PATH] };
  try {
    const { summary } = summarize([{ path: PATH, before: PICS, after: setField(setField(PICS, 'ABOUT.photoAlt', 'Our house'), 'TEAM[id=bo].faceAlt', 'Bo at work') }]);
    assert.match(summary, /Opening, the description of the photo: .*“Our house”/);
    assert.match(summary, /“Bo”, the description of the portrait: “Bo” → “Bo at work”/);
  } finally {
    delete SITE_FILES[PATH];
  }
});

test('a field that can be wrong says how', async () => {
  const { fault } = await import('../core/describedPage.js');
  const mail = { type: 'email', needed: true };
  for (const ok of ['a@b.org', ' info@my-site.co.uk ', 'first.last+tag@x.museum']) assert.equal(fault(mail, ok), null, ok);
  for (const no of ['a', 'a@', 'a@b', 'a@b.', 'a b@c.org', 'A <a@b.org>', 'a@b.org, c@d.org', 'mailto:a@b.org']) assert.match(fault(mail, no), /address/, no);
  assert.match(fault(mail, '  '), /empty/);
  assert.equal(fault({ type: 'email' }, ''), null);
  assert.match(fault({ type: 'text', needed: true }, ''), /empty/);
  assert.equal(fault({ type: 'text' }, ''), null);
});

test('fields in a group, for the items that have them', () => {
  const page = { id: 'p', files: { 'f.js': { names: ['LIST'] } }, edit: { blocks: [{ list: 'LIST', one: 'thing', label: 'Things', title: 'name', fixed: true, fields: [{ at: 'name', type: 'text', label: 'Name' }, { at: 'clip.on', type: 'switch', maybe: true, label: 'Clip' }], groups: ['A', 'B'].map((label, i) => ({ label, at: `of[${i}]`, fields: [{ at: 'said', type: 'text', maybe: true, label: 'Said' }] })) }] } };
  const list = [{ id: 'x', name: 'X', clip: { on: true }, of: [null, { said: 'yes' }] }, { id: 'y', name: 'Y', of: [null, null] }];
  assert.deepEqual(problemsWith(page, () => list), []);
  assert.deepEqual(problemsWith(page, () => [list[1]]).length, 3);
  const [block] = page.edit.blocks;
  assert.deepEqual(fieldsOf(block).map((f) => f.at), ['name', 'clip.on', 'of[0].said', 'of[1].said']);
  assert.equal(describedAt(page, ['LIST', { id: 'x' }, 'of', 1, 'said']).field.of, 'B');
  assert.equal(describedAt(page, ['LIST', { id: 'x' }, 'clip', 'on']).field.label, 'Clip');
  assert.equal(valueIn(list[0], 'of[1].said'), 'yes');
  assert.equal(valueIn(list[0], 'of[0].said'), undefined);
  assert.deepEqual(switchTo({ at: 'LIST[id=x].clip.on' }, false, { on: true }, '2027-01-01'), { 'LIST[id=x].clip.on': false });
});
