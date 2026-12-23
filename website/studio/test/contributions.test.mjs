// What visitors send in: the check the form and the server share, what the
// server keeps and lets go, and that each kind a site declares is complete.
//
//   node --test studio/test/contributions.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CONTRIBUTIONS } from '../../site.contributions.js';
import { LANG, say, sayCount, sayDay } from '../../shared/say.js';
import { ROUTE_META } from '../../shared/routeMeta.js';
import { staticRoutePaths } from '../../shared/pageMeta.js';
import { answersTo, bylineOf, checkSent, dayInWords, onPage, pageKindOf, inWords, lastSwitched, newsFor, openKinds, remarkKind, usedKinds, tidy, worries } from '../../shared/contributions.js';
import { AFTER_DAYS, CONTRIBUTE_PATH, KEEP_DAYS, MAX_A_DAY, createContributions } from '../server/contributions.js';
import { createGate } from '../server/gate.js';
import { getField } from '../core/jsfields.js';
import { letter, passOn, mailto } from '../core/writeBack.js';
import { diffValue } from '../core/changeSummary.js';
import { SITE_PAGES } from '../../site.pages.js';

const KIND = {
  id: 'stories', on: true, at: '/stories', one: 'short story', file: 'x.js', list: 'STORIES', title: 'title',
  fields: [
    { at: 'title', type: 'text', max: 20, needed: true, ask: 'Title' },
    { at: 'text', type: 'long', max: 200, needed: true, ask: 'Text', show: 'Text' },
    { at: 'by', type: 'text', max: 20, ask: 'Name', byline: true },
  ],
  agree: ['Yes.'],
};
const good = { kind: 'stories', item: { title: 'It worked', text: 'We tried it.\n\nIt worked.' }, email: '', agreed: true };

function fakeStore() {
  const docs = new Map();
  return {
    docs,
    list: async ({ prefix }) => ({ blobs: [...docs.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }),
    get: async (k) => structuredClone(docs.get(k) ?? null),
    setJSON: async (k, v) => void docs.set(k, structuredClone(v)),
    delete: async (k) => void docs.delete(k),
  };
}
const NOW = Date.UTC(2026, 11, 22, 12);
const make = (extra) => {
  const store = fakeStore();
  let t = NOW;
  return { store, at: (ms) => (t = ms), c: createContributions({ store, kinds: [KIND], now: () => t, log: () => {}, ...extra }) };
};
const post = (body, headers = { 'sec-fetch-site': 'same-origin' }) => new Request(`https://site.example${CONTRIBUTE_PATH}`, { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });

test('every kind a site declares has its file, its list, its title and its place in the preview', () => {
  const put = readFileSync(new URL('../../pages/draftWords.js', import.meta.url), 'utf8');
  for (const k of CONTRIBUTIONS) {
    if (k.onPages) {
      assert.ok(!k.at && !k.file && !k.list && !k.answers && !k.reach && !k.agree.length, `${k.id} is about the toolbox’s pages: it has none of its own`);
      continue;
    }
    const file = new URL(`../../../${k.file}`, import.meta.url);
    assert.ok(existsSync(file), k.file);
    if (k.passedOn) assert.ok(k.answers && k.reach && !k.list, `${k.id} is passed on: it answers something, needs an address and has no list`);
    else assert.ok(Array.isArray(getField(readFileSync(file, 'utf8'), k.list)), `${k.file} has no list ${k.list}`);
    if (k.until) assert.ok(k.fields.some((f) => f.at === k.until && f.type === 'day' && f.needed), `${k.id}: until`);
    const main = CONTRIBUTIONS.find((x) => x.id === pageKindOf(k)); // whose page it is on
    assert.ok(main && !main.answers, `${k.id} answers ${k.answers}, which has no page`);
    if (k.answers) {
      assert.ok(!k.at && k.file === main.file, `${k.id} stands on the page of ${main.id}`);
      assert.ok(main.on || !k.on, `${k.id} is on while ${main.id} is off`);
    }
    assert.ok(ROUTE_META[main.at], `${main.at} has no title in routeMeta.js`);
    assert.ok(put.includes(`'${k.file}':`), `add ${k.file} to PUT in pages/draftWords.js`);
    assert.ok(k.fields.some((f) => f.at === k.title && f.needed), `${k.id}: the title has to be a needed field`);
    for (const f of k.fields) assert.ok(!['id', 'on', 'to', 'about', 'page'].includes(f.at) && (f.max || f.type === 'day') && f.ask, `${k.id}.${f.at}`);
    if (k.subjects) assert.ok(Array.isArray(getField(readFileSync(file, 'utf8'), k.subjects)), `${k.file} has no list ${k.subjects}`);
    assert.ok(k.agree.length);
    // The site has the page, and the Studio its editor, exactly while it is on.
    assert.equal(staticRoutePaths().includes(main.at), !!main.on);
    const page = SITE_PAGES.find((p) => p.part === main.id);
    assert.equal(!!page && !page.off, !!main.on, `${k.id}: its entry in site.pages.js`);
    if (page && k.list) assert.ok(page.files[k.file]?.names.includes(k.list), `${k.list} isn’t among the values of its page`);
  }
});

test('what was on may still wait to be read, and the privacy page takes the day of the last switch', () => {
  const kinds = [{ id: 'a', on: false, since: '' }, { id: 'b', on: false, since: '2027-01-05' }, { id: 'c', on: true }];
  assert.deepEqual(usedKinds(kinds).map((k) => k.id), ['b', 'c']);
  assert.equal(lastSwitched('2026-12-07', kinds), '2027-01-05');
  assert.equal(lastSwitched('2027-02-01', kinds), '2027-02-01');
});

test('an answer says what it answers, and is kept with that', async () => {
  const answers = { ...KIND, id: 'replies', at: undefined, answers: 'stories', one: 'answer' };
  assert.equal(answersTo('stories', [KIND, answers]).id, 'replies');
  assert.equal(answersTo('stories', [KIND, { ...answers, on: false }]), undefined);
  assert.equal(checkSent(KIND, { ...good, to: 'x' }).to, undefined); // only an answer has it
  for (const to of [undefined, '', '../x', 'a b', 'x'.repeat(65), { toString: () => 'x' }]) assert.ok(checkSent(answers, { ...good, to }).faults.to, String(to));
  const { c, store } = make({ kinds: [KIND, answers] });
  assert.equal((await c.send(post({ ...good, kind: 'replies' }))).status, 400);
  assert.equal((await c.send(post({ ...good, kind: 'replies', to: 'short-story-abc' }))).status, 200);
  const [doc] = store.docs.values();
  assert.deepEqual([doc.kind, doc.to, doc.item], ['replies', 'short-story-abc', good.item]);
});

test('what it is about goes along for a kind with subjects, and only as an id', () => {
  const kind = { ...KIND, subjects: 'S' };
  const about = (v, k = kind) => checkSent(k, { ...good, item: { ...good.item, about: v } });
  assert.deepEqual(about('first-minutes'), { item: { ...good.item, about: 'first-minutes' }, email: '', faults: {} });
  for (const v of ['', undefined, 'a b', '<b>', 'x'.repeat(65), { a: 1 }]) assert.deepEqual(about(v).item, good.item, String(v));
  assert.deepEqual(about('first-minutes', KIND).item, good.item); // a kind without them ignores it
});

test('text is kept as typed, without what can’t be seen', () => {
  assert.equal(tidy('  a \t b\n c ', false), 'a b c');
  assert.equal(tidy('one\r\ntwo  \n\n\n\n three ', true), 'one\ntwo\n\nthree');
  assert.equal(tidy('a\u202Eb\u200Bc\u0000', false), 'abc');
  assert.equal(tidy({ toString: () => 'x' }, false), '');
});

test('the check says per field what isn’t right', () => {
  assert.deepEqual(checkSent(KIND, good), { item: good.item, email: '', faults: {} });
  const { faults, item } = checkSent(KIND, { item: { title: 'x'.repeat(21), by: '', id: 'mine', on: '1999-01-01', extra: 'no' }, email: 'nope', agreed: 'yes' });
  assert.deepEqual(Object.keys(faults).sort(), ['agree', 'email', 'text', 'title']);
  assert.ok(faults.title.includes(sayCount(1, '{n} character too long', '{n} characters too long')), faults.title);
  assert.deepEqual(Object.keys(item), ['title']); // only the kind's own fields
  assert.ok(checkSent(KIND, { ...good, item: { ...good.item, text: 'https://a.b www.c.d http://e.f' } }).faults.text);
  assert.deepEqual(checkSent(KIND, {}).item, {});
});

test('it points out what could lead to a person', () => {
  const of = (text) => worries(KIND, { text });
  assert.deepEqual(of('It was on 3 March, patient 1234567, mail a@b.nl'), ['an exact date', 'a long number', 'an e-mail address']);
  for (const t of ['born 03-04-2025', 'on 2025-04-03', 'March 3rd', '3 mrt 2025']) assert.ok(of(t).includes('an exact date'), t);
  assert.deepEqual(of('In March 2025 we recorded 120 procedures in 6 months, 24-28 weeks. See https://doi.org/10.1234/1234567'), []);
  assert.equal(inWords(['a', 'b', 'c']), 'a, b and c');
});

test('what is sent waits, and nothing else is kept with it', async () => {
  const { c, store } = make();
  const res = await c.send(post({ ...good, email: 'someone@site.example', kindly: 'x', item: { ...good.item, id: 'x' } }));
  assert.deepEqual([res.status, await res.json()], [200, { ok: true }]);
  const [[key, doc]] = store.docs;
  assert.match(key, /^waiting\/2026-12-22\/short-story-[a-z0-9]{10}$/);
  assert.deepEqual(doc, { id: key.split('/')[2], kind: 'stories', on: '2026-12-22', item: good.item, email: 'someone@site.example' });
  assert.deepEqual(await c.list(), [doc]);
});

test('it takes only the site’s own form, a kind that is on, and what is complete', async () => {
  const { c, store } = make();
  const status = async (...a) => (await c.send(post(...a))).status;
  assert.equal(await status(good, { 'sec-fetch-site': 'cross-site' }), 403);
  assert.equal(await status(good, { origin: 'https://other.example' }), 403);
  assert.equal(await status(good, { origin: 'https://site.example' }), 200);
  assert.equal(await status({ ...good, kind: 'other' }), 400);
  assert.equal(await status('{'), 400);
  assert.equal(await status('null'), 400);
  assert.equal(await status(`"${'x'.repeat(50000)}"`), 413);
  const res = await c.send(post({ ...good, item: {} }));
  assert.deepEqual([res.status, Object.keys((await res.json()).faults)], [400, ['title', 'text']]);
  assert.equal((await c.send(new Request(`https://site.example${CONTRIBUTE_PATH}`))).status, 405);
  assert.equal(await status({ ...good, website: 'http://spam.example' }), 200); // told it went well
  assert.equal(store.docs.size, 1);
  assert.equal((await make({ kinds: [] }).c.send(post(good))).status, 404);
  assert.equal((await make({ kinds: openKinds([{ ...KIND, on: false }]) }).c.send(post(good))).status, 404);
});

test('a flood stops at the day’s limit, and the next day it takes more', async () => {
  const { c, at } = make();
  for (let i = 0; i < MAX_A_DAY; i++) assert.equal((await c.send(post(good))).status, 200);
  assert.equal((await c.send(post(good))).status, 503);
  at(NOW + 86400000);
  assert.equal((await c.send(post(good))).status, 200);
});

test('taken is said to the others; removed leaves nothing; a year is the longest it waits', async () => {
  const { c, store, at } = make();
  await c.send(post(good));
  const [{ id }] = await c.list();
  assert.equal(await c.take(id, 'Ada'), true);
  assert.deepEqual((await c.list())[0].taken, { by: 'Ada', on: '2026-12-22' });
  for (const bad of ['waiting/2026-12-22', '../x', id.slice(0, -1), '']) assert.equal(await c.remove(bad), false);
  assert.equal(await c.remove(id), true);
  assert.equal(store.docs.size, 0);
  assert.equal(await c.take(id, 'Ada'), false);
  await c.send(post(good));
  at(NOW + KEEP_DAYS * 86400000);
  assert.equal((await c.list()).length, 1);
  at(NOW + (KEEP_DAYS + 1) * 86400000);
  assert.equal((await c.list()).length, 0);
  assert.equal(store.docs.size, 0);
});

const REPLIES = { ...KIND, id: 'replies', at: undefined, answers: 'stories', one: 'answer', title: 'by', list: 'REPLIES' };

test('who asked to hear about it is written to: once it is on the site, and for each answer', async () => {
  const { c, store, at } = make({ kinds: [KIND, REPLIES] });
  assert.equal((await (await c.send(post({ ...good, tell: true }))).json()).faults.email, say('We need your address to write to you.'));
  await c.send(post({ ...good, email: 'one@site.example', tell: true }));
  const [{ id, tell }] = await c.list();
  assert.equal(tell, true);
  assert.deepEqual(await c.asked(), []); // not before it is on the site
  assert.equal(await c.live(id), true);
  assert.deepEqual([...store.docs], [[`asked/2026-12-22/${id}`, { id, kind: 'stories', on: '2026-12-22', email: 'one@site.example', told: [] }]]);

  const kinds = [KIND, REPLIES];
  const live = { stories: [{ id, title: 'It worked' }], replies: [{ id: 'answer-a', to: id, by: 'Dravna' }, { id: 'answer-b', to: 'another', by: 'X' }] };
  const news = async () => newsFor(await c.asked(), live, kinds);
  const [first] = await news();
  assert.deepEqual([first.onSite, first.answers.map((a) => a.id)], [true, ['answer-a']]);
  const mail = letter(first, { from: 'Ada', siteName: 'Site', siteUrl: 'https://site.example' }, kinds);
  const what = `${say('Your {thing}', { thing: 'short story' })} “It worked”`;
  assert.ok(mail.body.includes(say('{what} is on {site} now. Thank you for sharing it.', { what, site: 'Site' })), mail.body);
  assert.ok(mail.body.includes(say('If you would rather not hear about that, tell us and we delete your address.')), mail.body);
  assert.match(mail.body, /\/stories#short-story-[^]*Dravna:\nhttps:\/\/site\.example\/stories#answer-a[^]*Ada$/);
  await c.told(id, [id, 'answer-a']);
  assert.deepEqual(await news(), []);
  live.replies.push({ id: 'answer-c', to: id, by: 'Halvermond' });
  assert.deepEqual((await news()).map((n) => [n.onSite, n.answers.map((a) => a.id)]), [[false, ['answer-c']]]);
  live.stories = [];
  assert.deepEqual(await news(), []); // off the site again

  at(NOW + (KEEP_DAYS + 1) * 86400000);
  assert.deepEqual([await c.asked(), store.docs.size], [[], 0]);
});

test('the address goes when nothing more can come, when they say stop, and when it is turned down', async () => {
  const { c, store } = make({ kinds: [KIND, REPLIES] });
  const send = async (more) => {
    await c.send(post({ ...good, email: 'one@site.example', ...more }));
    return (await c.list())[0].id;
  };
  await c.live(await send({})); // left an address, didn't ask
  assert.equal(store.docs.size, 0);
  await c.remove(await send({ tell: true }));
  assert.equal(store.docs.size, 0);
  const story = await send({ tell: true });
  await c.live(story);
  assert.deepEqual([await c.forget('../x'), await c.forget(story), await c.forget(story), store.docs.size], [false, true, false, 0]);
  const reply = await send({ kind: 'replies', to: 'short-story-abc', tell: true, item: { ...good.item, by: 'Dravna' } });
  await c.live(reply);
  assert.equal(store.docs.size, 1);
  assert.equal(await c.told(reply, [reply]), true); // an answer isn't answered: that was all
  assert.equal(store.docs.size, 0);
});

const OPEN = {
  id: 'open', on: true, at: '/open', one: 'session', file: 'x.js', list: 'OPEN', title: 'title', until: 'day', reach: 'Why.',
  fields: [{ at: 'title', type: 'text', max: 40, needed: true, ask: 'Title' }, { at: 'day', type: 'day', needed: true, ask: 'Day', byline: true }],
  agree: ['Yes.'],
};
const JOIN = { id: 'joins', on: true, answers: 'open', passedOn: true, one: 'request', file: 'x.js', title: 'by', reach: 'Why.', fields: [{ at: 'by', type: 'text', max: 40, needed: true, ask: 'Name', byline: true }, { at: 'text', type: 'long', max: 90, ask: 'Why' }], agree: ['Yes.'] };

test('something with a day: a real day to come, the nearest first, and gone after it', () => {
  const day = (d) => checkSent(OPEN, { item: { title: 'A', day: d }, email: 'a@site.example', agreed: true }, '2026-12-22').faults.day;
  for (const d of ['2026-12-21', '2026-12-22', '2027-12-23']) assert.equal(day(d), undefined, d);
  for (const d of ['', '2026-12-20', '2027-12-24', '2027-02-30', '14 January', '<b>']) assert.ok(day(d), d);
  const inFull = sayDay('2027-01-14', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
  assert.equal(dayInWords('2027-01-14'), inFull);
  if (LANG === 'en') assert.equal(inFull, 'Thursday 14 January 2027');
  assert.deepEqual(bylineOf(OPEN, { day: '2027-01-14' }), [inFull]);
  const items = [{ id: 'c', day: '2027-02-01' }, { id: 'a', day: '2026-12-21' }, { id: 'b', day: '2026-12-22' }, { id: 'd', day: '' }, { id: 'e' }];
  assert.deepEqual(onPage(OPEN, items, '2026-12-22').map((x) => x.id), ['b', 'c']);
  assert.equal(onPage(KIND, items), items);
  assert.deepEqual(worries(OPEN, { title: 'A', day: '2027-01-14' }), []);
});

test('who opens a session can be reached until two weeks after it, and a request is passed on with its own address', async () => {
  const kinds = [OPEN, JOIN];
  const { c, store, at } = make({ kinds });
  const session = { kind: 'open', item: { title: 'Placing a line', day: '2027-01-14' }, agreed: true };
  assert.deepEqual(Object.keys((await (await c.send(post(session))).json()).faults), ['email']);
  await c.send(post({ ...session, email: 'host@site.example' }));
  const [{ id }] = await c.list();
  await c.live(id);
  assert.equal((await c.asked())[0].until, '2027-01-14');
  const request = { kind: 'joins', to: id, item: { by: 'Noor, nurse', text: 'We start in spring.' }, agreed: true };
  assert.equal((await c.send(post(request))).status, 400);
  await c.send(post({ ...request, email: 'noor@site.example' }));
  const [join] = await c.list();
  assert.equal(join.tell, undefined);
  const mail = passOn(join, { id, title: 'Placing a line' }, { from: 'Ada', siteName: 'Site', siteUrl: 'https://site.example' }, kinds);
  for (const part of ['“Placing a line”', `/open#${id}`, 'Noor, nurse\nnoor@site.example', 'We start in spring.', 'Ada']) assert.ok(mail.body.includes(part), part);
  const opened = letter({ kind: 'open', item: { id, title: 'Placing a line' }, onSite: true, answers: [] }, { from: '', siteName: 'Site', siteUrl: 'https://site.example' }, kinds).body;
  assert.ok(opened.includes(say('When someone sends a {thing} about it, we pass it on to you, and you answer them yourself. If it changes or is called off, tell us.', { thing: say('request') })), opened);
  await c.remove(join.id);
  await c.told(id, [id]);
  at(Date.UTC(2027, 0, 14 + AFTER_DAYS, 12));
  assert.equal((await c.asked()).length, 1);
  at(Date.UTC(2027, 0, 15 + AFTER_DAYS, 12));
  assert.deepEqual([await c.asked(), store.docs.size], [[], 0]);
});

test('only the site’s editors get to see or clear the list', async () => {
  const { c } = make();
  await c.send(post(good));
  const env = { STUDIO_GOOGLE_CLIENT_ID: 'x', STUDIO_GOOGLE_CLIENT_SECRET: 'x', STUDIO_EDITORS: 'a@site.example', STUDIO_SESSION_SECRET: 's'.repeat(40), STUDIO_GITHUB_TOKEN: 'ghp_x' };
  const gate = createGate({ env, contributions: c, log: () => {}, fetch: async (u, i) => (/stranger/.test(i.headers.Authorization || i.headers.authorization) ? new Response('{"permissions":{"push":false}}') : /editor/.test(i.headers.Authorization || i.headers.authorization) ? new Response('{"permissions":{"push":true},"login":"ed"}') : new Response('{}', { status: 401 })) });
  const ask = async (token, body) => {
    const r = await gate.handle(new Request('https://site.example/studio-api/contributions', { method: body ? 'POST' : 'GET', headers: token ? { authorization: `Bearer ${token}` } : {}, body: body && JSON.stringify(body) }));
    return [r.status, await r.json()];
  };
  assert.equal((await ask())[0], 401);
  assert.equal((await ask('ghp_nobody'))[0], 401);
  assert.equal((await ask('ghp_stranger'))[0], 403);
  assert.equal((await ask('ghp_stranger', { id: 'x', do: 'remove' }))[0], 403);
  const [status, { waiting, asked }] = await ask('ghp_editor');
  assert.deepEqual(asked, []);
  for (const of of [undefined, 'x', [1], ['x'.repeat(65)]]) assert.equal((await ask('ghp_editor', { id: waiting[0].id, do: 'told', of }))[0], 400);
  assert.deepEqual(await ask('ghp_editor', { id: waiting[0].id, do: 'told', of: ['x'] }), [200, { found: false }]);
  assert.deepEqual([status, waiting.length], [200, 1]);
  assert.equal((await ask('ghp_editor', { id: waiting[0].id, do: 'publish' }))[0], 400);
  assert.deepEqual(await ask('ghp_editor', { id: waiting[0].id, do: 'remove' }), [200, { found: true }]);
  assert.deepEqual(await ask('ghp_editor', { id: waiting[0].id, do: 'remove' }), [200, { found: false }]);
});

test('the first one on a page, and the last one off it, are told as one item', () => {
  const one = [{ id: 'story-1', title: 'It worked' }];
  assert.deepEqual(diffValue([], one, ['STORIES']), [{ path: ['STORIES', { id: 'story-1' }], kind: 'added', b: one[0] }]);
  assert.deepEqual(diffValue(one, [], ['STORIES']), [{ path: ['STORIES', { id: 'story-1' }], kind: 'removed', a: one[0] }]);
});

test('an address someone typed can add nobody and nothing to the message', () => {
  assert.equal(mailto('a.b+c@d.example', { subject: 'Hi' }), 'mailto:a.b%2Bc@d.example?subject=Hi');
  assert.doesNotMatch(mailto('a@b.example?bcc=c%40d.example', { subject: 'Hi' }), /[?&]bcc|c@d/);
});

const REMARK = { id: 'remarks', on: true, onPages: true, one: 'remark', title: 'text', fields: [{ at: 'text', type: 'long', max: 50, needed: true, ask: 'What?' }], agree: [] };

test('a remark is about a page, and that is kept with it', async () => {
  assert.equal(remarkKind([KIND, REMARK]), REMARK);
  assert.equal(remarkKind([{ ...REMARK, on: false }]), undefined);
  const { c, store } = make({ kinds: [KIND, REMARK] });
  const send = (more) => c.send(post({ kind: 'remarks', item: { text: 'Step 3 is missing.' }, agreed: true, page: 'in-action/record', ...more }));
  assert.equal((await send({ email: 'a@example.com', tell: true })).status, 200);
  assert.equal((await send({ page: '' })).status, 200, 'the first page of the toolbox');
  for (const page of [undefined, null, 7, 'a page', '<b>', 'x'.repeat(201)]) assert.equal((await send({ page })).status, 400, String(page));
  const [first] = (await c.list()).filter((x) => x.page);
  assert.deepEqual([first.page, first.item, first.email, first.tell], ['in-action/record', { text: 'Step 3 is missing.' }, 'a@example.com', undefined]);
  // Nothing else takes a page along.
  await c.send(post({ ...good, page: 'in-action/record' }));
  assert.equal((await c.list()).find((x) => x.kind === 'stories').page, undefined);
  // Dealt with: gone, and nobody's address stays.
  await c.remove(first.id);
  assert.ok(![...store.docs.values()].some((d) => d.email));
});
