/** What every worksheet says itself, in each language one can be filled in. */
import { createContext } from 'react';

export const Lang = createContext('en');

const and = (list, word) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${word} ${list.at(-1)}`);
const IN_DUTCH = { 'an exact date': 'een precieze datum', 'a long number': 'een lang nummer', 'an e-mail address': 'een e-mailadres' }; // what worries() can say

export const SHEET_WORDS = {
  en: {
    paper: 'See it on paper', back: 'Back to filling in', print: 'Print', save: 'Save to a file', open: 'Open a file',
    saved: (name) => `Saved as ${name}, where your browser puts downloads.`,
    opened: (name) => `Opened ${name}.`,
    notOurs: 'That isn’t a file that was saved here.',
    replace: 'What you filled in isn’t saved to a file. Replace it?',
    doubt: (list) => `There is ${and(list, 'and')} in this. Could it point to a patient?`,
    copy: 'Copy the text', copied: 'Copied', selected: 'Selected. Copy it with Ctrl or ⌘ and C.',
  },
  nl: {
    paper: 'Bekijk het op papier', back: 'Terug naar invullen', print: 'Printen', save: 'Opslaan in een bestand', open: 'Bestand openen',
    saved: (name) => `Opgeslagen als ${name}, waar je browser downloads bewaart.`,
    opened: (name) => `${name} is geopend.`,
    notOurs: 'Dit is geen bestand dat hier is opgeslagen.',
    replace: 'Wat je hebt ingevuld is niet opgeslagen in een bestand. Wil je het vervangen?',
    doubt: (list) => `Hier staat ${and(list.map((w) => IN_DUTCH[w] || w), 'en')} in. Kan dat naar een patiënt verwijzen?`,
    copy: 'Kopieer de tekst', copied: 'Gekopieerd', selected: 'Geselecteerd. Kopieer met Ctrl of ⌘ en C.',
  },
};
