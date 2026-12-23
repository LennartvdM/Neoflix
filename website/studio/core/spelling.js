/**
 * spelling.js — words that are probably typed wrong, over all pages at once.
 *
 * A browser underlines what it doesn't know on the page someone is typing
 * in, and nobody opens seventy pages to look. A dictionary alone would list
 * every surname, trade term and Dutch word here, a hundred lines nobody
 * reads twice. So a word is only named when it stands on the site once, is
 * close to a word that does exist, and isn't built from words that do.
 *
 * `speller` is { correct(word), suggest(word) } (nspell; app/lib/speller.js).
 */

const WORD = /\p{L}[\p{L}\p{M}]*(?:['’]\p{L}+)*/gu;
const LETTERS = '\\p{L}[\\p{L}\\p{M}’\']*';
const GLUED = new RegExp(`${LETTERS}[,;]${LETTERS}|\\p{Ll}{2,}[.?!:]\\p{Lu}\\p{Ll}+`, 'gu');
const TWICE = /(?<![\p{L}-])(the|a|an|of|to|in|and|is|are|for|with|on|or|be|by|at|from|this|it|we|you)\s+\1(?![\p{L}'’-])/giu;
// An address, a file, a handle: not prose.
const NO_PROSE = /(?:https?:\/\/|www\.)\S+|\S+@\S+|(?<![\p{L}])[\w-]+(?:\.[\w-]+)*\.(?:com|org|net|nl|eu|io|care|edu|gov|md|pdf|mp4|jpe?g|png)(?:\/\S*)?(?![\p{L}])/giu;
const BEFORE = /^(?:anti|auto|bi|co|counter|de|dis|extra|fore|hyper|inter|intra|macro|micro|mid|mis|multi|neo|non|out|over|post|pre|pro|re|self|semi|sub|super|tele|trans|ultra|un|under|up|video)(?=\p{L}{3})/u;
const AFTER = /(?:s|es|ed|d|ing|er|ers|ly|al|ally|able|ize[ds]?|ise[ds]?|izing|ising|ization|isation|ful|less|ness|ity|ist|ists|ic|ment)$/u;

// What turns a word around. "Deintified" is close to "identified", and means the opposite.
const TURNS = /^(?:anti|contra|counter|de|dis|hyper|hypo|il|im|in|ir|mis|non|under|over|un)/u;
const turned = (a, b) => (TURNS.exec(a)?.[0] || '') !== (TURNS.exec(b)?.[0] || '');

const plain = (w) => w.replace(/’/g, "'").replace(/'s?$/i, '');

/** Two dictionaries as one, which remembers: suggesting is slow. (nspell's own way to add a second makes it call every word right.) */
export function either(a, b) {
  const once = (look, seen = new Map()) => (w) => (seen.has(w) ? seen : seen.set(w, look(w))).get(w);
  return { correct: once((w) => a.correct(w) || b.correct(w)), suggest: once((w) => [...new Set([...a.suggest(w), ...b.suggest(w)])]) };
}

/** Letters to change, add, drop or swap to get from `a` to `b`. */
export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

/** Built from words that exist: videorecording, handoff, resuscitations, preoxygenated. */
function built(word, knows) {
  const bare = word.replace(BEFORE, '');
  if (bare !== word && knows(bare)) return true;
  for (let i = 3; i <= word.length - 3; i++) if (knows(word.slice(0, i)) && knows(word.slice(i)) && (i > 3 || word.length - i > 3)) return true;
  const stem = word.replace(AFTER, '');
  return stem !== word && stem.length >= 5 && [stem, `${stem}e`, `${stem}a`].some(knows);
}

/** The page's source with the typo put right, or null when it isn't plain where it stands. */
export function putRight(source, word, better) {
  const prose = source.replace(/\]\([^)]*\)|\b[\w-]+="[^"]*"|https?:\/\/\S+|`[^`]*`/g, (m) => '\0'.repeat(m.length)); // addresses and code stay
  const at = [];
  for (let i = prose.indexOf(word); i !== -1; i = prose.indexOf(word, i + 1)) if (!/[\p{L}\p{N}_/-]/u.test(prose[i - 1] || ' ') && !/[\p{L}\p{N}_/]/u.test(prose[i + word.length] || ' ')) at.push(i);
  return better && at.length === 1 ? source.slice(0, at[0]) + better + source.slice(at[0] + word.length) : null;
}

/**
 * `texts` are { text, …anything } as visitors read them, in English.
 * → [{ …that, start, end, word, better }], in the order of the texts;
 * `better` is what it probably should be, or null when there is no telling.
 */
export function findTypos(texts, speller, { fine = new Set() } = {}) {
  const knows = (w) => speller.correct(w);
  const often = new Map();
  const rows = texts.map((t) => ({ t, text: t.text.replace(NO_PROSE, (m) => ' '.repeat(m.length)) }));
  for (const { text } of rows) for (const [w] of text.matchAll(WORD)) often.set(plain(w).toLowerCase(), (often.get(plain(w).toLowerCase()) || 0) + 1);

  // What this site writes often is what was meant, more likely than what the dictionary has first.
  const usual = [...often].filter(([, n]) => n > 2).map(([w]) => w);
  const near = (low, far) =>
    [...new Set([...speller.suggest(low), ...usual.filter((w) => Math.abs(w.length - low.length) < 2 && w.length > 4)])]
      .filter((s) => s === s.toLowerCase())
      .map((s) => ({ s, d: distance(low, s), n: often.get(s) || 0 }))
      .filter(({ d }) => d > 0 && d <= far)
      .sort((x, y) => x.d - y.d || y.n - x.n)[0]?.s || null;

  const out = [];
  for (const { t, text } of rows) {
    const taken = [];
    const add = (start, word, better) => {
      if (fine.has(word.toLowerCase()) || taken.some(([a, b]) => start < b && start + word.length > a)) return;
      taken.push([start, start + word.length]);
      out.push({ ...t, start, end: start + word.length, word, better });
    };
    for (const m of text.matchAll(GLUED)) {
      const [a, b] = m[0].split(/[,;.?!:]/);
      const two = b.length > 1 && [a, b].every((w) => knows(plain(w)) || knows(plain(w).toLowerCase()));
      const one = (a + b).toLowerCase();
      // Two words without the space, or one with a comma that slipped in.
      add(m.index, m[0], two ? m[0].replace(/([,;.?!:])/, '$1 ') : knows(one) ? one : ((s) => (s && !turned(one, s) ? s : null))(near(one, 1)));
    }
    for (const m of text.matchAll(TWICE)) add(m.index, m[0], m[1]);
    for (const m of text.matchAll(WORD)) {
      const word = plain(m[0]);
      const low = word.toLowerCase();
      if (low.length < 4 || often.get(low) > 1 || /\p{L}\p{Lu}/u.test(word) || knows(word) || knows(low) || built(low, knows)) continue;
      const big = word !== low;
      if (big && low.length < 7) continue; // a name, more often than not
      const better = near(low, !big && low.length > 8 ? 2 : 1);
      if (better) add(m.index, word, turned(low, better) ? null : big ? better[0].toUpperCase() + better.slice(1) : better);
    }
  }
  return out;
}
