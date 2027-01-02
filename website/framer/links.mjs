/**
 * links.mjs — does every link on the site itself lead somewhere? After a release:  node framer/links.mjs [https://neoflix.care]  (a minute)
 *
 * It opens every page of the sitemap twice, as Framer's own plain page and as the whole one (/?read=<slug>), and the home page. Then: no link, picture, video or line of text has to do with the
 * site from before or with Vimeo (the owner, 2027-01-02); a link within the site leads to a page there is, and to a part that is on it, also when it's opened in a new tab; away from here, a
 * paper's DOI exists (the publishers themselves often refuse a program, so they aren't asked) and another address answers (a 403 is somebody who lets no program in, and counts as an answer).
 */
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = (process.argv[2] || 'https://neoflix.care').replace(/\/$/, '');
const OLD = /vimeo|netlify|gitbook|(docs|story)\.neoflix|old (neoflix )?(toolbox|site)|\bToolbox \d/i;
const plain = (name) => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); // (travelling/site.js)

const listed = [...(await (await fetch(`${base}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)/g)].map(([, at]) => at.replace(/\/$/, ''));
const slugs = listed.map((at) => /\/questions\/([\w-]+)$/.exec(at)?.[1]).filter(Boolean);
const todo = [...listed, `${base}/?read=contents`, ...slugs.map((slug) => `${base}/?read=${slug}`)];
const wrong = new Set(); const pages = {};
const browser = await chromium.launch({ args: ['--disable-3d-apis'] }); // (without the 3D, that no link is in: it takes half the time)
const queue = [...todo];
await Promise.all(Array.from({ length: 6 }, async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  while (queue.length) {
    const at = queue.shift(); const page = await context.newPage();
    page.on('pageerror', (e) => wrong.add(`${at}: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) wrong.add(`${at}: ${r.status()} ${r.url()}`); });
    try {
      const answer = await page.goto(at, { waitUntil: 'load', timeout: 45000 });
      if (answer.status() !== 200) wrong.add(`${at}: ${answer.status()}`);
      if (at.includes('?read=')) await page.waitForSelector('.trv-pg__scroll h1', { timeout: 20000 });
      await page.waitForTimeout(1800);
      await page.evaluate(() => document.querySelectorAll('details').forEach((it) => { it.open = true; }));
      await page.waitForTimeout(300);
      pages[at] = await page.evaluate(() => ({
        links: [...document.querySelectorAll('a[href]')].map((a) => a.href), ids: [...document.querySelectorAll('[id]')].map((it) => it.id), says: (document.querySelector('.trv-pg') || document.body).innerText, // (not the drawn map under it, that is only there without 3D)

        names: [...document.querySelectorAll('.trv-pg h2, .trv-pg h3, .trv-pg [data-part]')].map((it) => it.dataset.part || it.innerText),
        from: [...document.querySelectorAll('iframe[src], video[src], img[src], source[src]')].map((it) => it.src),
      }));
    } catch (e) { wrong.add(`${at}: ${e.message.split('\n')[0]}`); }
    await page.close();
  }
}));
await browser.close();

const away = {}; let within = 0;
for (const [at, { links, from, says }] of Object.entries(pages)) {
  const old = OLD.exec(says); if (old) wrong.add(`${at} says “${says.slice(Math.max(0, old.index - 40), old.index + 50).replace(/\s+/g, ' ')}”`);
  for (const to of [...links, ...from]) if (OLD.test(to)) wrong.add(`${at} leads to ${to}`);
  for (const to of links) {
    if (!/^http/.test(to)) continue;
    const url = new URL(to);
    if (url.origin !== base) { away[to.split('#')[0]] = at; continue; }
    within += 1;
    const read = url.searchParams.get('read');
    const key = read ? `${base}/?read=${read}` : `${base}${url.pathname}`.replace(/\/$/, '');
    if (!pages[key]) { if (!todo.includes(key)) wrong.add(`${at} leads to ${to}, and there is no such page`); continue; }
    const part = decodeURIComponent(url.hash.slice(1));
    if (!part || (!read && pages[key].ids.includes(part))) continue;
    if (read && (pages[key].ids.includes(part) || /^(sheet-|part-)/.test(part) || pages[key].names.some((name) => plain(name) === plain(part)))) continue;
    wrong.add(`${at} leads to ${to}, and that page has no such part`);
  }
}
const asked = Object.keys(away);
await Promise.all(Array.from({ length: 6 }, async () => {
  while (asked.length) {
    const to = asked.shift(); const doi = /^https:\/\/doi\.org\/(.+)$/.exec(to)?.[1];
    try {
      const answer = await fetch(doi ? `https://doi.org/api/handles/${doi}` : to, { signal: AbortSignal.timeout(25000), headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36', accept: 'text/html,application/json' } });
      if ((!answer.ok && !(answer.status === 403 && !doi)) || (doi && (await answer.json()).responseCode !== 1)) wrong.add(`${away[to]} leads to ${to}: ${answer.status}`);
    } catch (e) { wrong.add(`${away[to]} leads to ${to}: ${e.message}`); }
  }
}));
if (wrong.size) { console.error(`[links] ✗ ${wrong.size}\n  ${[...wrong].slice(0, 60).join('\n  ')}`); process.exit(1); }
console.log(`[links] ${Object.keys(pages).length} pages, ${within} links within the site and ${Object.keys(away).length} addresses away from it: every one leads somewhere, and nothing to the site from before`);
