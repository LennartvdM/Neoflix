/**
 * travelling-leads.mjs — every thing in the film that can be clicked (travelling/leads.js) leads somewhere: its page is there, and the part of it by that
 * name (or the sheet, on that page); the scene is one of the film's, and something in the film is called so. In build.sh; needs no browser.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEADS } from '../travelling/leads.js';
import { SCENES } from '../travelling/world.js';
import { MORE } from '../wider/content/more.js';
import { PLACES } from '../wider/content/places.js';

const film = resolve(dirname(fileURLToPath(import.meta.url)), '../travelling/film');
const code = [film, `${film}/scenes`].flatMap((dir) => readdirSync(dir).filter((name) => name.endsWith('.js')).map((name) => readFileSync(`${dir}/${name}`, 'utf8'))).join('\n');
// (`leads(o, 'name'` with whatever stands in between on that line.)
const names = new Set(code.split('\n').filter((line) => /\bleads_?\(/.test(line)).flatMap((line) => [...line.matchAll(/'([a-z]+)'/g)].map((m) => m[1])));
const faults = [];
let many = 0;
for (const [where, all] of Object.entries(LEADS)) {
  const [scene, unit] = where.split(':');
  if (![...SCENES.story, ...SCENES.questions].includes(scene) || (unit != null && !/^[0-3]$/.test(unit))) faults.push(`${where}: no such scene`);
  if (all.length > 3) faults.push(`${where}: ${all.length} things; three to a scene is plenty`);
  if (new Set(all.map(({ thing }) => thing)).size < all.length) faults.push(`${where}: a thing that leads two ways`);
  for (const { thing, page, part, sheet, says } of all) {
    many += 1;
    if (!names.has(thing)) faults.push(`${where}: nothing in the film is called '${thing}'`);
    if (!PLACES[page]) faults.push(`${where}, ${thing}: no page '${page}'`);
    else if (sheet ? !PLACES[page].sheets?.includes(sheet) : !(MORE[page] || []).some(({ name }) => name === part)) faults.push(`${where}, ${thing}: '${page}' has no ${sheet ? `sheet '${sheet}'` : `part '${part}'`}`);
    if (!says || says.length > 34) faults.push(`${where}, ${thing}: its label is ${says ? 'too long' : 'missing'}`);
  }
}
// (The small film beside a page only brings the story back: nothing in it leads anywhere. The owner, 2027-01-02.)
if (/<Leads\b/.test(readFileSync(resolve(film, '../Page.jsx'), 'utf8'))) faults.push('Page.jsx: the small film has labels again');
if (faults.length) {
  console.error(`travelling-leads: ${faults.length} wrong\n  ${faults.join('\n  ')}`);
  process.exit(1);
}
console.log(`travelling-leads: ${many} things in ${Object.keys(LEADS).length} scenes and units, each with its part of the text`);
