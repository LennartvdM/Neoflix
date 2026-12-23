// Where a site page's own words lead (core/siteRefs.js), for Site health.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closedAt, siteRefs } from '../core/siteRefs.js';

const source = `export let TAGLINE = 'See [our stories](/stories) or ![a picture](/x.png)';
export const HOME = { photo: '/home/a.jpg', photoAlt: '', logo: '/l.svg', button: { text: 'Go', to: '/toolbox/start' } };
export const POINTS = [{ id: 'who', text: 'Ask [**Ada**](https://x.org/a_(b)), or [mail](mailto:a@x.org).' }];
export const SUPPORT = { supporterLink: 'http://x.org' };
`;

test('links in the text and in a value of their own, and pictures without words', () => {
  const { refs, pictures } = siteRefs(source, ['TAGLINE', 'HOME', 'POINTS', 'SUPPORT', 'GONE']);
  assert.deepEqual(refs.map((r) => r.url), ['/stories', '/toolbox/start', 'https://x.org/a_(b)', 'mailto:a@x.org', 'http://x.org']);
  assert.equal(refs[2].text, 'Ada');
  assert.deepEqual(pictures, ['/home/a.jpg']);
});

test('what is switched off, as she has it', () => {
  const kinds = [{ id: 'stories', on: true, at: '/stories' }, { id: 'remarks', on: true }];
  assert.deepEqual([...closedAt({ stories: { on: false }, publications: { on: false, at: '/publications' }, session: { on: true, at: '/session' } }, kinds)], ['/stories', '/publications']);
  assert.deepEqual([...closedAt({ stories: { on: true } }, kinds)], []);
});
