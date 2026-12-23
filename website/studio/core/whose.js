/**
 * whose.js — whose a picture, film or document is, and whether the people in it
 * agreed: written down once for each file, by whoever adds it.
 *
 * Kept in docs-content/.gitbook/files.json, one line for each file. The build
 * leaves that file alone, but anyone who can read the repository can read it:
 * it holds two choices and a short remark, never a name. `size` is the file's at the time: put
 * another one in its place, and the question is open again.
 *
 * Read line by line, so that what two people added at once can be put
 * together like any text (combining.js). The gate reads this in Node.
 */
export const WHOSE_FILE = 'docs-content/.gitbook/files.json';

export const WHOSE = [
  { value: 'own', label: 'Our own' },
  { value: 'allowed', label: 'Someone else’s, and we may use it' },
  { value: 'free', label: 'Free to use (a licence says so)' },
  { value: 'unsure', label: 'Someone else’s, or I’m not sure' },
];
// A patient counts, also when nobody could tell who it is.
export const PEOPLE = [
  { value: 'none', label: 'No' },
  { value: 'agreed', label: 'Yes, and they or their parents agreed' },
  { value: 'unsure', label: 'Yes, and I’m not sure they agreed' },
];
export const NOTE_MAX = 120;

const known = (list, v) => (list.some((o) => o.value === v) ? v : undefined);
const LINE = /^\s*("(?:[^"\\]|\\.)*")\s*:\s*(\{.*\})\s*,?\s*$/;

/** The file's text → { [name]: { whose, people, note, size, on } } */
export function readWhose(text) {
  const out = {};
  for (const line of String(text || '').split('\n')) {
    const m = LINE.exec(line);
    if (!m) continue;
    try {
      const { whose, people, note, size, on } = JSON.parse(m[2]);
      out[JSON.parse(m[1])] = { whose: known(WHOSE, whose), people: known(PEOPLE, people), note: typeof note === 'string' ? note.slice(0, NOTE_MAX) : '', size: Number(size) || 0, on: /^\d{4}-\d\d-\d\d$/.test(on) ? on : '' };
    } catch {
      // a line someone broke by hand
    }
  }
  return out;
}

/** Back to text. Blank lines between them, so neighbours changed by two people aren't one change. */
export function writeWhose(all) {
  const lines = Object.keys(all)
    .sort()
    .map((name) => {
      const { whose, people, note, size, on } = all[name];
      return `  ${JSON.stringify(name)}: ${JSON.stringify({ whose, people, note: note || undefined, size, on })},\n\n`;
    });
  return `{\n${lines.join('')}  "": "Written by the Studio, under Files & media. Names of people don’t belong here."\n}\n`;
}

/** Two people wrote in it: each file's answer from whoever changed it; from both, the last one, and on one day the one with a doubt. */
export function mergeWhose(base, mine, live) {
  const [was, hers, there] = [base, mine, live].map(readWhose);
  const out = { ...there };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const name of new Set([...Object.keys(was), ...Object.keys(hers)])) {
    const [b, m, l] = [was[name], hers[name], there[name]];
    if (same(m, b) || same(m, l)) continue;
    if (!same(l, b) && l && m && (l.on > m.on || (l.on === m.on && whoseState(m) === 'fine'))) continue;
    if (m) out[name] = m;
    else if (same(l, b)) delete out[name];
  }
  return writeWhose(out);
}

/** 'open': not written down (or of another file by this name); 'sort': something isn't right yet; 'fine'. */
export function whoseState(entry, size) {
  if (!entry?.whose || !entry.people || (entry.size && size && Math.abs(entry.size - size) > 3)) return 'open';
  return entry.whose === 'unsure' || entry.people === 'unsure' ? 'sort' : 'fine';
}

/** What is to be done about a file that isn't 'fine', in words. */
export function whoseSays(entry, size) {
  const state = whoseState(entry, size);
  if (state === 'fine') return null;
  if (state === 'open') return entry?.whose && entry.people ? 'Another file took its place since: is this still right?' : 'Nobody wrote down whose it is, and whether people in it agreed.';
  return [entry.people === 'unsure' && 'There are people in it, and it isn’t sure that they agreed. Ask, or take it away.', entry.whose === 'unsure' && 'It may be someone else’s. Ask if you may use it, or choose another.'].filter(Boolean).join(' ');
}

/** The list as a sheet, for whoever has to answer for it. `files`: [{ name, size, usedBy: [title] }] */
export function whoseSheet(all, files, site) {
  const label = (list, v) => list.find((o) => o.value === v)?.label || '';
  return [
    {
      name: 'Files',
      widths: [44, 36, 40, 40, 14, 44, 40],
      head: 2,
      rows: [
        [`Pictures, films and documents of the toolbox on ${site}`],
        [],
        ['File', 'Whose it is', 'People in it', 'Remark', 'Written down', 'Shown on', 'Still to do'],
        ...files.map(({ name, size, usedBy }) => {
          const e = whoseState(all[name], size) === 'open' ? null : all[name];
          return [name, label(WHOSE, e?.whose), label(PEOPLE, e?.people), e?.note || '', e?.on || '', usedBy.join(', ') || 'No page', whoseSays(all[name], size) || ''];
        }),
      ],
    },
  ];
}
