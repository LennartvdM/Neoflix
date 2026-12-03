/**
 * quote.js — put a title in curly quotes for a sentence, unless it already
 * carries its own. Change request titles are written as `Update “1.2 Use
 * cases”`; quoting those again reads as `““…””`.
 */
export function quote(title) {
  const t = String(title ?? '').trim();
  return /[“”"]/.test(t) ? t : `“${t}”`;
}
