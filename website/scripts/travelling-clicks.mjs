/**
 * travelling-clicks.mjs — every thing in the film that can be clicked (travelling/leads.js), clicked: with a mouse in a window (1026 x 712) and with a
 * finger on a tablet (1024 x 768), and one by the keyboard. It is there; pointed at, its label comes, inside the window and over no words; it leads to its heading,
 * which stands at the top of the text; and one Back is the scene again. All of it takes some five minutes here; `--only` for what was changed. Needs dist/ (or vite) served:
 *
 *   node scripts/travelling-clicks.mjs [http://localhost:4179] [--only packet,kept:1] [--at once: 5]
 */
import { createRequire } from 'node:module';
import { LEADS } from '../travelling/leads.js';
import { QUESTIONS, STORY } from '../travelling/places.js';
import { SCENES, addressOf, storyAddress } from '../travelling/world.js';
import { homeOf, pageAddress, pageUnder } from '../travelling/site.js';
import { SHEETS } from '../wider/content/sheets.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const base = args.find((a) => /^https?:/.test(a)) || 'http://localhost:4179';
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const only = opt('--only')?.split(',');
const faults = [];
const browser = await chromium.launch();
const jobs = Object.keys(LEADS).filter((where) => !only || only.includes(where)).flatMap((where) => {
  const [scene, unit] = where.split(':');
  const q = SCENES.questions.indexOf(scene);
  const to = q >= 0 ? addressOf(q, Number(unit || 0)) : storyAddress(SCENES.story.indexOf(scene));
  // (In the strip of film above or beside the page that belongs there: a press goes to the text, on that page or another.)
  const here = q >= 0 ? { q } : { s: SCENES.story.indexOf(scene) };
  const under = !Number(unit || 0) && pageUnder(here);
  const page = under && JSON.stringify(homeOf(under)) === JSON.stringify(here) ? under : null; // (where the page is at home: opened by its address the film shows that place)
  return LEADS[where].flatMap((lead, n) => ['mouse', 'finger', ...(n ? [] : ['keys', ...(page ? ['strip'] : [])])].map((by) => ({ where, to: by === 'strip' ? pageAddress(page) : `/travelling/${to}`, lead, by })));
});

async function tries({ where, to, lead, by, again = 0 }) {
  const phone = by === 'finger'; // (on a tablet: a phone has one thought at a time, and nothing in the picture asks for a press)
  const context = await browser.newContext(phone ? { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true } : { viewport: { width: 1026, height: 712 } });
  const page = await context.newPage();
  const own = [];
  const says = (what) => own.push(`${where}, ${lead.thing} (${by}): ${what}`);
  page.on('pageerror', (e) => says(`an error: ${e.message.slice(0, 160)}`));
  // (The film plays and nothing is painted: this is about where things are, and painted here it would take minutes.)
  await page.addInitScript(() => { for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) window.WebGL2RenderingContext.prototype[name] = () => {}; });
  try {
    await (async () => {
    await page.goto(`${base}${to}${by === 'strip' ? '/' : ''}`);
    const at = page.url();
    const spot = async () => page.evaluate((name) => {
      const box = document.querySelector('.trv-leads')?.whereIs?.(name);
      return box && [box, [[0.5, 0.5], [0.5, 0.2], [0.2, 0.5], [0.8, 0.5], [0.5, 0.8], [0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85]].map(([x, y]) => [box[0] + (box[2] - box[0]) * x, box[1] + (box[3] - box[1]) * y])];
    }, lead.thing);
    const label = () => page.evaluate(() => {
      const el = document.querySelector('.trv-leads a.on');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const words = [...(document.querySelector('.trv-pg') ?? document).querySelectorAll('.trv-pg__said:not(.ducks):not(.waits), .trv-words:not(.gone) :is(.trv-words__at.on > *, .trv-words__label.on)')].filter((o) => { const b = o.getBoundingClientRect(); return b.width && Math.min(b.right, r.right) - Math.max(b.left, r.left) > 4 && Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 4; });
      return { name: el.dataset.lead, out: r.left < 0 || r.top < 0 || r.right > window.innerWidth || r.bottom > window.innerHeight, over: words.map((o) => o.textContent.slice(0, 24)), leading: !!document.querySelector('[data-leading]') };
    });
    const until = Date.now() + 50000;
    const waits = async (what, ms = 50000) => { const end = Math.min(until + 15000, Date.now() + ms); for (;;) { const got = await what(); if (got) return got; if (Date.now() > end) return null; await page.waitForTimeout(150); } };
    let up = null;
    if (by === 'keys') {
      // (At once, as one does: the thing itself may come later, and its label has to go there.)
      await page.waitForSelector('.trv-leads a', { state: 'attached', timeout: 50000 });
      up = await waits(async () => { await page.keyboard.press('Tab'); return (await page.evaluate(() => document.activeElement?.dataset?.lead)) === lead.thing && label(); }, 12000);
      if (!up) return void says('Tab does not come to it');
      if (!(await waits(spot))) return void says('it is never there');
      await page.waitForTimeout(700);
      up = (await label()) || up;
      await page.keyboard.press('Enter');
    } else {
      // (It may walk behind somebody meanwhile: so a few spots of it, and again.)
      let pressed = null;
      up = await waits(async () => {
        const is = await spot();
        if (!is) return null;
        for (const [x, y] of is[1]) {
          if (phone) await page.touchscreen.tap(x, y);
          else await page.mouse.move(x, y);
          await page.waitForTimeout(phone ? 120 : 90);
          // (It had just shown itself, so this press was the second one: it is on its way there.)
          if (phone && (await page.$('.trv-pg'))) return { opened: true, over: [] };
          const got = await label();
          if (got?.name === lead.thing) {
            // (Whoever sees the label go doesn't press: in "What do you record?" one goes into the camera just then.)
            if (!phone) await page.waitForTimeout(450);
            const now = await label();
            if (!phone && now?.name === lead.thing && !now.leading) await page.waitForTimeout(400); // (it is on its way out)
            if (!phone && ((await label())?.name !== lead.thing || !(await label()).leading)) continue;
            pressed = [x, y];
            return got;
          }
          if (by !== 'strip' && (await page.$('.trv-pg'))) return null;
        }
        return null;
      });
      if (!up) return void says((await spot()) ? 'pointing at it brings no label' : 'it is never there');
      if (phone) await page.waitForTimeout(450);
      if (!up.opened) up = (await label()) || up;
      if (!phone && !up.leading) says('the pointer does not change');
      if (up.opened) up.out = false;
      else if (phone) await page.locator(`.trv-leads a[data-lead="${lead.thing}"]`).tap({ timeout: 4000 }).catch(() => says('its label cannot be pressed'));
      else {
        const [x, y] = pressed;
        await page.mouse.move(x + 1, y);
        await page.mouse.click(x, y);
      }
    }
    if (up.out) says('its label sticks out of the window');
    if (up.over.length) says(`its label lies over "${up.over.join('", "')}"`);
    if (!(await page.waitForSelector('.trv-pg h1', { timeout: 15000 }).catch(() => null))) return void says('a press on it opens nothing');
    const heading = lead.sheet ? SHEETS[lead.sheet].title : lead.part;
    const lands = await waits(() => page.evaluate((name) => {
      const all = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
      const h = [...all.querySelectorAll('h2')].find((o) => o.textContent === name);
      const top = h && h.getBoundingClientRect().top - all.getBoundingClientRect().top;
      const end = all.scrollTop + all.clientHeight >= all.scrollHeight - 2;
      return h && top >= 0 && (top < 160 || (end && top < all.clientHeight));
    }, heading), 6000);
    if (!lands) says(`it doesn't land at "${heading}"`);
    if (!page.url().includes(`/questions/${lead.page}`)) says(`the address is ${page.url()}`);
    if (by === 'strip') return;
    await page.goBack();
    if (!(await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 8000 }).then(() => true, () => null))) says('Back does not shut the page');
    if (page.url().replace(/\/\?/, '?') !== at.replace(/\/\?/, '?')) says(`Back leads to ${page.url()}, not ${at}`);
    })();
  } catch (wrong) {
    says(wrong.message.split('\n')[0]);
  } finally {
    await context.close();
  }
  // (In "What do you record?" one goes into a camera and out again: then it was there, and isn't at the press. So once more.)
  if (own.length && again < 1) return void (await tries({ where, to, lead, by, again: again + 1 }));
  faults.push(...own);
  // (Said at once: a run that is cut short has still told what it found.)
  for (const fault of own) console.error(`  ✗ ${fault}`);
}
// (A film that doesn't play fails everywhere, and slowly: that is asked first, once.)
{
  const page = await browser.newPage();
  await page.addInitScript(() => { for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) window.WebGL2RenderingContext.prototype[name] = () => {}; });
  await page.goto(`${base}/travelling/?at=desk`);
  if (!(await page.waitForSelector('.trv-film[data-plays]', { state: 'attached', timeout: 40000 }).catch(() => null))) {
    console.error('travelling-clicks: the film does not play');
    process.exit(1);
  }
  await page.close();
}
const queue = [...jobs];
await Promise.all(Array.from({ length: Number(opt('--at') || 4) }, async () => { while (queue.length) { await tries(queue.shift()); if (queue.length % 20 === 0) console.log(`  ${queue.length} to go`); } }));
await browser.close();
if (faults.length) {
  console.error(`travelling-clicks: ${faults.length} wrong\n  ${faults.join('\n  ')}`);
  process.exit(1);
}
console.log(`travelling-clicks: ${jobs.length} ways into the text (${QUESTIONS.length} questions, ${STORY.length} places), good`);
