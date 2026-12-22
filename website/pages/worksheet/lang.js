/**
 * The words in someone's language: under 'nl', each value that has a Dutch one
 * beside it (text, textNl) gives way to it. Takes a list or one object.
 */
export function inLang(words, lang) {
  if (Array.isArray(words)) return words.map((w) => inLang(w, lang));
  if (lang !== 'nl') return words;
  return Object.fromEntries(Object.entries(words).map(([k, v]) => [k, words[`${k}Nl`] || v]));
}

/** [{ id, text, textNl }] → { id: text } */
export const labelsIn = (labels, lang) => Object.fromEntries(inLang(labels, lang).map((l) => [l.id, l.text]));

export const LANGS = { en: 'English', nl: 'Nederlands' };

/** ?lang=nl opens a sheet in Dutch: for a link or a QR code on the ward. */
export const langAsked = () => (new URLSearchParams(window.location.search).get('lang') === 'nl' ? 'nl' : 'en');
