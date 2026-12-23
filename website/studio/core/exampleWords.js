/**
 * exampleWords.js — the texts a new site starts with, in the languages it can
 * be in (SITE_LANG). They are the site's own from the first day, so nothing
 * changes them by itself: when an admin chooses a language, the Studio offers
 * to put the ones nobody has touched in that language (site/ExampleTexts.jsx);
 * new-site.mjs does it for a site that is made in Dutch. A text counts as
 * untouched when it is, letter for letter, one of the sentences below.
 *
 * The sentences themselves are in starter/. test/example-words.test.mjs names
 * the ones without a translation.
 */
import { setFields } from './jsfields.js';
import { textsOf } from './replace.js';

const NL = {
  // the homepage
  'Everything your team needs, in one place': 'Alles wat je team nodig heeft, op één plek',
  'Say here who this site is for and what they will find. Two or three sentences are plenty.': 'Vertel hier voor wie deze site is en wat ze er vinden. Twee of drie zinnen is genoeg.',
  'Open the toolbox': 'Open de toolbox',
  'Who it is for': 'Voor wie',
  'The people you had in mind when you started this site.': 'De mensen aan wie je dacht toen je met deze site begon.',
  'What is in it': 'Wat erin staat',
  'The guidance itself is in the [toolbox](/toolbox), page by page.': 'De uitleg zelf staat in de [toolbox](/toolbox), pagina voor pagina.',
  Questions: 'Vragen',
  'Who to turn to, and what they can help with.': 'Bij wie je terechtkunt, en waarmee ze kunnen helpen.',
  // the first page of the toolbox, line by line
  Welcome: 'Welkom',
  'This is the first page of the toolbox. Open it in the Studio to change it, and use **+** in the sidebar to add the next one.':
    'Dit is de eerste pagina van de toolbox. Open hem in de Studio om hem te veranderen, en voeg met **+** in de zijbalk de volgende toe.',
  'Type `/` in an empty line to add a list, a picture, a checklist or a note like this one.': 'Typ `/` op een lege regel om een lijst, een afbeelding, een checklist of een kader zoals dit toe te voegen.',
  // stories
  Stories: 'Verhalen',
  'What people who visit this site went through, in their own words.': 'Wat bezoekers van deze site meemaakten, in hun eigen woorden.',
  'Share your story': 'Deel je verhaal',
  'There are no stories here yet. Yours can be the first.': 'Hier staan nog geen verhalen. Dat van jou kan het eerste zijn.',
  'We read every story before it appears here, and write to you if something is unclear.': 'We lezen elk verhaal voordat het hier komt te staan, en schrijven je als iets onduidelijk is.',
  'Thank you. We’ll read it, and put it on this page if it fits.': 'Dank je wel. We lezen het, en zetten het op deze pagina als het past.',
  Answer: 'Reageren',
  'We read every answer before it appears under the story.': 'We lezen elke reactie voordat die onder het verhaal komt te staan.',
  'Thank you. We’ll read it, and put it under this story if it fits.': 'Dank je wel. We lezen je reactie, en zetten die onder dit verhaal als die past.',
  'What is it about?': 'Waar gaat het over?',
  'All stories': 'Alle verhalen',
  'Nobody has written about this yet. Yours can be the first.': 'Hierover heeft nog niemand geschreven. Jouw verhaal kan het eerste zijn.',
  'Working on this now': 'Hier nu mee bezig',
  'We’re working on this too': 'Wij zijn hier ook mee bezig',
  // papers
  Publications: 'Publicaties',
  'The papers': 'De artikelen',
  Preface: 'Vooraf',
  // titles and descriptions for search engines
  'A plain teal field': 'Een effen blauwgroen vlak',
  'One or two sentences about this site, as they appear under its name in Google.': 'Een of twee zinnen over deze site, zoals ze in Google onder de naam staan.',
  'What this site counts, what stays in your browser, and how editors who sign in with Google are handled. It sets no cookies and shows no ads.':
    'Wat deze site telt, wat er in je browser blijft en wat er gebeurt met de gegevens van wie met Google inlogt om de site te bewerken. Geen cookies, geen advertenties.',
  'Publications | ${SITE_NAME}': 'Publicaties | ${SITE_NAME}',
  'The papers behind this site: what each is about, its abstract, and how to cite it.': 'De artikelen achter deze site: waar elk over gaat, de samenvatting, en hoe je ernaar verwijst.',
  'Stories | ${SITE_NAME}': 'Verhalen | ${SITE_NAME}',
  'Stories sent in by people who visit this site. You can share your own.': 'Verhalen van bezoekers van deze site. Je kunt er ook zelf een delen.',
  'Practical guidance, page by page.': 'Praktische uitleg, pagina voor pagina.',
  '${SITE_NAME} is a website with a toolbox.': '${SITE_NAME} is een website met een toolbox.',
};
const LANGUAGES = { nl: NL };

/** Every example that isn't in `lang` yet → how it is said there. */
export function examplesIn(lang) {
  const map = new Map();
  for (const words of Object.values(LANGUAGES)) for (const [en, there] of Object.entries(words)) if (there !== en) map.set(there, en);
  if (lang === 'en') return map;
  const to = LANGUAGES[lang] || {};
  for (const [there, en] of [...map]) (to[en] && to[en] !== there ? map.set(there, to[en]) : map.delete(there));
  for (const [en, there] of Object.entries(to)) if (there !== en) map.set(en, there);
  return map;
}

/** A content module with its untouched examples in the language of `map`: { text, count }. */
export function putWords(source, names, map) {
  const edits = {};
  for (const { path, text } of textsOf(source, names, { joined: true })) if (map.has(text)) edits[path] = map.get(text);
  const count = Object.keys(edits).length;
  return { text: count ? setFields(source, edits) : source, count };
}

/** The same for a page of the toolbox, line by line. */
export function putPage(raw, map) {
  let count = 0;
  const text = raw.replace(/^(# )?(.+?)[ \t]*$/gm, (all, mark = '', line) => {
    if (!map.has(line)) return all;
    count++;
    return mark + map.get(line);
  });
  return { text, count };
}

/** An example as it stands in the other languages. `part`: the beginning of one. */
export const alsoSaid = (part) => Object.values(LANGUAGES).flatMap((words) => Object.entries(words).filter(([en]) => en.startsWith(part)).map(([, there]) => there));
