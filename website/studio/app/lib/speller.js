/**
 * speller.js — the English dictionaries behind Site health's typos, British
 * and American together: either spelling is right. Some 400 KB, so they are
 * fetched when Site health opens and not before, and once.
 *
 * dictionary-en and dictionary-en-gb are the SCOWL word lists Firefox and
 * LibreOffice use too (MIT and BSD). Their packages only offer a door for
 * Node, hence the paths into node_modules.
 */
import { either } from '../../core/spelling.js';

let loading = null;

export const loadSpeller = () =>
  (loading ||= Promise.all([
    import('nspell'),
    import('../../../node_modules/dictionary-en/index.aff?raw'),
    import('../../../node_modules/dictionary-en/index.dic?raw'),
    import('../../../node_modules/dictionary-en-gb/index.aff?raw'),
    import('../../../node_modules/dictionary-en-gb/index.dic?raw'),
  ]).then(
    ([{ default: nspell }, usAff, us, gbAff, gb]) => either(nspell(usAff.default, us.default), nspell(gbAff.default, gb.default)),
    (e) => {
      loading = null; // the next look tries again
      throw e;
    },
  ));

// Words an editor called right, kept in this browser as the watch keeps what was set aside.
const KEY = 'neoflix-studio-words';
export function wordsFine() {
  try {
    const w = JSON.parse(localStorage.getItem(KEY) || '[]');
    return new Set(Array.isArray(w) ? w : []);
  } catch {
    return new Set();
  }
}
export function wordIsFine(word) {
  const all = wordsFine().add(word.toLowerCase());
  try {
    localStorage.setItem(KEY, JSON.stringify([...all]));
  } catch {
    /* private window: right until the tab closes */
  }
  return all;
}
