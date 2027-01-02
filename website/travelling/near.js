/**
 * near.js — which other sections are offered beside the one somebody is reading (Column.jsx, Thread.jsx). Node-safe; nobody makes these by hand.
 *
 * Out of the threads a section lies on (threads.js), by three things: how much the two have in common in words (the rare ones count for most), how many threads they share, and how often something has been
 * offered already. Without the last one 27 of the 84 places were never offered, the gloves by the sink among them, and four sections in a row had the same three beside them. It is worked out for the
 * whole site at once, in its order, so that the same section always has the same beside it. (`node scripts/travelling-near.mjs` says what is offered where.)
 */
import { MORE } from '../wider/content/more.js';
import { PLACES } from '../wider/content/places.js';
import { ORDER } from './site.js';
import { BESIDE, THREADS, threadOf, through } from './threads.js';

const isHospital = ({ thread }) => thread.unit != null;
const on = (thread, page) => thread.stops.filter((stop) => stop.page === page).length;
const idOf = (page, part) => `${page}|${part || ''}`;

/** The words of a section, its name three times; without where they are from, addresses and endings. */
const NOT_SAID = new Set(['uses', 'kind', 'from', 'draw', 'clip', 'src', 'poster', 'at']);
const strings = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).flatMap(([key, y]) => (NOT_SAID.has(key) ? [] : strings(y))) : []);
const wordsOf = (text) => (text.toLowerCase().replace(/\]\([^)]*\)/g, ' ').match(/[a-z]{4,}/g) || []).map((w) => w.replace(/(ings?|ed|es|s)$/, '').slice(0, 7)).filter((w) => w.length > 3);
const weighed = () => {
  const all = ORDER.flatMap((page) => [
    [idOf(page), [PLACES[page].title, PLACES[page].text]],
    ...(MORE[page] || []).filter((part) => part.name && !part.uses).map((part) => [idOf(page, part.name), [part.name, part.name, PLACES[page].title, ...strings(part)]]),
  ]).map(([id, texts]) => [id, texts.flatMap(wordsOf).reduce((map, w) => map.set(w, (map.get(w) || 0) + 1), new Map())]);
  const holds = new Map();
  all.forEach(([, words]) => words.forEach((_, w) => holds.set(w, (holds.get(w) || 0) + 1)));
  return new Map(all.map(([id, words]) => {
    const row = new Map([...words].map(([w, n]) => [w, (1 + Math.log(n)) * Math.log(all.length / holds.get(w))]));
    const long = Math.hypot(...row.values()) || 1;
    row.forEach((v, w) => row.set(w, v / long));
    return [id, row];
  }));
};

/** The threads whose stops are offered at a section, and the hospitals that are only names there: where they stand side by side it is not about one of them. A page has all of its own; a section without a thread: `likest`. */
function rowsAt(page, part) {
  const own = part ? through(page, part) : [];
  const ofPage = through(page).sort((a, b) => on(b.thread, page) - on(a.thread, page));
  const all = own.length ? own : ofPage;
  const compares = all.filter(isHospital).length > 2;
  const subjects = all.filter((x) => !isHospital(x));
  const few = compares ? (subjects.length ? subjects : ofPage.filter((x) => !isHospital(x))) : own.length ? [...all].sort((a, b) => a.thread.stops.length - b.thread.stops.length) : all;
  return { all, few: few.slice(0, 3).map(({ thread }) => thread), hospitals: compares ? all.filter(isHospital).map(({ thread }) => thread) : [] };
}

let ranked = null;
function rank() {
  const words = weighed();
  const alike = (a, b) => { const [x, y] = [words.get(a), words.get(b)]; let sum = 0; x?.forEach((v, w) => { sum += v * (y?.get(w) || 0); }); return sum; };
  const offered = new Map(); // how often, on the site
  ranked = new Map();
  ORDER.forEach((page, at) => {
    const here = new Map(); // and on this page
    [null, ...(MORE[page] || []).filter((part) => part.name && !part.uses).map((part) => part.name)].forEach((part) => {
      const id = idOf(page, part);
      const { all, few } = rowsAt(page, part);
      const alone = !through(page, part).length ? likest(page, part, alike) : [];
      if (alone.length) { ranked.set(id, alone); return; }
      const points = (stop) => {
        const to = idOf(stop.page, stop.part);
        const shared = through(stop.page, stop.part).filter(({ thread }) => all.some((x) => x.thread === thread)).length;
        return alike(id, to) * 4 + Math.min(shared, 3) * 0.12 - Math.abs(ORDER.indexOf(stop.page) - at) * 0.004 - (here.get(to) || 0) * 0.3 - (offered.get(to) || 0) * 0.06;
      };
      const lists = few.map((thread) => {
        const list = thread.stops.map((stop, n) => ({ ...stop, n })).filter((stop) => stop.page !== page).map((stop) => [points(stop), stop]).sort((a, b) => b[0] - a[0]).map(([, stop]) => stop);
        return [thread, list];
      });
      if (part && !lists.some(([, list]) => list.length)) return; // (nothing of its own: then it has what the page has, `elsewhere`)
      // What will be seen of it: the first of each list, and the second of a list that is alone.
      lists.forEach(([, list]) => list.slice(0, lists.length > 1 ? 1 : 3).forEach((stop) => { const to = idOf(stop.page, stop.part); here.set(to, (here.get(to) || 0) + 1); if (part) offered.set(to, (offered.get(to) || 0) + 1); }));
      ranked.set(id, lists);
    });
  });
}

/**
 * Beside a section without a thread of its own: the places that say the most like it, wherever they are, each under a thread it lies on, a subject before a hospital. (The threads of its
 * page stood there first: beside a study in Leiden that was Melbourne, because of another section on that page.) What is much less like it than the first isn't offered: rather two than four. Where nothing is really like it, it has its page's threads after all. By hand goes first (threads.js, `BESIDE`).
 */
function likest(page, part, alike) {
  const given = BESIDE.find(([on_, name]) => on_ === page && name === part)?.[2];
  if (given) return given.map(([id, to, name]) => { const thread = threadOf(id); const n = thread.stops.findIndex((stop) => stop.page === to && stop.part === name); return [thread, [{ ...thread.stops[n], n }]]; });
  const may = (stop) => through(stop.page, stop.part).sort((a, b) => isHospital(a) - isHospital(b));
  const found = PLACED.map((id) => { const [to, name] = id.split('|'); return { page: to, part: name, v: alike(idOf(page, part), id) }; })
    .filter((stop) => stop.page !== page && stop.v > 0.09).sort((a, b) => b.v - a.v);
  const rows = new Map();
  const pages = new Set();
  found.forEach((stop) => {
    if (pages.has(stop.page) || pages.size > 3 || (pages.size && stop.v < found[0].v * 0.62)) return;
    pages.add(stop.page);
    const { thread, n } = may(stop).find((x) => rows.has(x.thread)) || may(stop)[0];
    rows.set(thread, [...(rows.get(thread) || []), { ...thread.stops[n], n }]);
  });
  return [...rows];
}

/** What there is elsewhere about what one is reading: { rows: [{ thread, stops }], hospitals }. Together up to `most` stops, each on another page; the names of the hospitals have the room of `names` of them. */
export function elsewhere(page, part, most, names = 1) {
  if (!ranked) rank();
  const { hospitals } = rowsAt(page, part);
  const rows = (ranked.get(idOf(page, part)) || ranked.get(idOf(page)) || []).map(([thread, list]) => ({ thread, left: [...list], stops: [] }));
  const taken = new Set();
  let room = Math.max(1, hospitals.length ? most - names : most);
  for (let turn = 0; turn < 3; turn += 1) {
    rows.forEach((row) => {
      const stop = room > 0 && row.left.find((x) => !taken.has(x.page));
      if (!stop) return;
      row.left.splice(row.left.indexOf(stop), 1);
      taken.add(stop.page);
      row.stops.push(stop);
      room -= 1;
    });
  }
  return { rows: rows.filter((row) => row.stops.length).map(({ thread, stops }) => ({ thread, stops: stops.sort((a, b) => a.n - b.n) })), hospitals };
}

/** Every stop there is, for the check. */
export const PLACED = [...new Set(THREADS.flatMap((thread) => thread.stops.map((stop) => idOf(stop.page, stop.part))))];
