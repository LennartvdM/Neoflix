/**
 * leads.js — what in the picture leads where. Node-safe, plain data.
 *
 * The owner, 2026-12-28: "Assets in the story movie should be clickable (like the globe, being an obvious candidate) that should take the
 * visitor the corresponding text section." The brief, and the list of all that could: film/CLICKS.md.
 *
 * Per scene, or per scene and unit (`kept:1`), in the order one sees them. A scene that has both gives what both say.
 *
 *   thing   its name in the scene (film/pointing.js, `leads(o, name)`)
 *   page    the page (wider/content/places.js), and
 *   part    the name of the part of it (wider/content/more.js), or
 *   sheet   what is to take along (sheets.js) on the page it stands on
 *   says    where it goes, in a few words: the label, and the link's own name
 *   first   under a finger one of them shows itself, once (Leads.jsx): this one. Else the first in the row.
 *
 * scripts/travelling-leads.mjs (in build.sh) fails on a page, a part or a sheet that isn't there, and on a thing no scene has.
 */
export const LEADS = {
  plan: [
    { thing: 'board', page: 'what-it-costs', part: 'The hours in Leiden', says: 'The hours it takes' },
  ],
  packet: [
    { thing: 'group', page: 'two-units', part: 'How they went about it', says: 'Two units that did this' },
    { thing: 'globe', page: 'elsewhere', part: 'Where else it has been done', says: 'Elsewhere in the world', first: true },
    { thing: 'cabinet', page: 'kept-for', part: 'How long, where, and for whom', says: 'Where to keep it' },
  ],
  // ── the eight questions, per unit ──
  'room:2': [{ thing: 'calendar', page: 'the-room', part: 'Who comes, and how often', says: 'Who comes, and how often' }],
  'family:2': [{ thing: 'calendar', page: 'the-familys-say', part: 'What the units ask', says: 'What the four units ask' }],
  'kept:0': [{ thing: 'cabinet', page: 'kept-for', part: 'How long, where, and for whom', says: 'Where it’s kept' }],
  'kept:1': [{ thing: 'lock', page: 'kept-for', part: 'To arrange with IT', says: 'What to arrange with IT' }],
  'kept:2': [{ thing: 'calendar', page: 'kept-for', part: 'How long, where, and for whom', says: 'How long, and where' }],
  'kept:3': [{ thing: 'calendar', page: 'kept-for', part: 'How long, where, and for whom', says: 'How long, and where' }],
};

const none = [];
export const leadsAt = (scene, unit = 0) => {
  const [all, own] = [LEADS[scene], LEADS[`${scene}:${unit}`]];
  return all && own ? [...all, ...own] : own || all || none;
};
