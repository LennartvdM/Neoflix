/**
 * travelling-near.mjs [full]: what is offered beside every section (travelling/near.js), as the column has it: how often each place is offered, and which never. `full`: all of it, to read through.
 * Fails when more than one in ten of the places is never offered, or a section has nothing beside it.
 */
import { MORE } from '../wider/content/more.js';
import { PLACED, elsewhere } from '../travelling/near.js';
import { ORDER } from '../travelling/site.js';

const count = new Map(PLACED.map((id) => [id, 0]));
let [sections, bare, same] = [0, [], 0];
const began = performance.now();
ORDER.forEach((page) => {
  let was = '';
  (MORE[page] || []).filter((part) => part.name).forEach((part) => {
    sections += 1;
    const { rows, hospitals } = elsewhere(page, part.name, 4);
    const all = rows.flatMap((row) => row.stops);
    if (!all.length) bare.push(`${page}, ${part.name}`);
    all.forEach((stop) => count.set(`${stop.page}|${stop.part}`, count.get(`${stop.page}|${stop.part}`) + 1));
    const now = all.map((stop) => `${stop.page}|${stop.part}`).sort().join();
    if (now === was) same += 1;
    was = now;
    if (process.argv[2] === 'full') console.log(`${page} / ${part.name}\n${rows.map((row) => `    ${row.thread.name}: ${row.stops.map((stop) => `${stop.says} (${stop.page})`).join('; ')}`).join('\n')}${hospitals.length ? `\n    and ${hospitals.length} hospitals` : ''}`);
  });
});
const most = [...count].sort((a, b) => b[1] - a[1]);
const never = most.filter(([, n]) => !n).map(([id]) => id);
console.log(`[travelling-near] ${sections} sections, ${PLACED.length} places: ${never.length} never offered, at most ${most[0][1]} times (${most[0][0]}); ${same} times the same as the section before; ${Math.round(performance.now() - began)} ms`);
if (process.argv[2]) console.log(`Most: ${most.slice(0, 8).map(([id, n]) => `${n} ${id}`).join('; ')}\nNever: ${never.join('; ')}`);
if (bare.length || never.length > PLACED.length / 10) { console.error(`✗ nothing beside: ${bare.join('; ') || 'none'}; never offered: ${never.join('; ')}`); process.exit(1); }
