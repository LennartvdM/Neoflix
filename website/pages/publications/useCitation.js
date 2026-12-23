/**
 * useCitation.js — "Cite this paper": the citation in the style someone
 * picked, copying it, and the files for reference managers. How it looks is
 * the page's. `box` is the id of the element that shows the text.
 */
import { useMemo, useState } from 'react';
import { apaText, bibtex, citeKey, ris, vancouver } from './citations';

export const CITATION_STYLES = [
  { key: 'vancouver', label: 'Vancouver' },
  { key: 'apa', label: 'APA' },
  { key: 'bibtex', label: 'BibTeX' },
];
const FILES = { ris: [ris, 'application/x-research-info-systems'], bib: [bibtex, 'application/x-bibtex'] };

export function useCitation(record, box) {
  const [style, setStyle] = useState('vancouver');
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => ({ vancouver, apa: apaText, bibtex })[style](record), [style, record]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: select the text so ⌘C / Ctrl+C does it.
      const range = document.createRange();
      range.selectNodeContents(document.getElementById(box));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const download = (ext) => {
    const [make, type] = FILES[ext];
    const url = URL.createObjectURL(new Blob([make(record)], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${citeKey(record)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return { style, setStyle, text, copy, copied, download };
}
