/**
 * made.js — how the site itself is made (the owner, 2026-12-31: "Make that page", after the third slide and one page had been built a second time with only Framer's own tools). Plain data, node-safe.
 * For whoever wonders about the site and not about recording: designers, and the jury of the Framer Awards. One page like the others, and the last one: its answer is a place (places.js), the rest are
 * parts under it (more.js). A third version followed the same night ("nesting stuff, or maybe creating framer code modules in which you add the tools"; "Rebuild the lawyer slide"). `own`: it is about the site, so there is no paper it could be from. What is said of the copy is what was seen on it: framer/native/README.md.
 */
export const MADE = 'how-this-is-made';
/** The third slide three times: on this site, and in a project of its own without code and from parts. (figures/made.jsx) */
export const TWINS = { ours: 'https://neoflix.care/?at=offer', copy: 'https://make-teams-742068.framer.app/', parts: 'https://make-teams-742068.framer.app/from-parts' };

export const MADE_PLACE = {
  title: 'How this site is made',
  text: `The story is a film you walk through. Nearly all of it is drawn in your browser while you look at it, in 3D, which is why the people in it can turn towards you when you point at them, and why you walk from one place to the next instead of opening a new page.

The site is in Framer. The film, and the pages you read beside it, are one large piece of code that we bring in there. We wondered how far you’d get without any code, so we made one slide and one page a second time with only the tools Framer has itself. Then we made the slide a third time, with two tools of our own added to Framer’s. You can compare them below.

This page is about the site and not about recording. For that, [a session](/questions/a-session) is a good place to begin, and what Neoflix is, is under [FAQ about Neoflix](/questions/about-neoflix).`,
  from: [],
};

export const MADE_PARTS = [
  {
    kind: 'text', name: 'One slide, made three times', own: true,
    text: `This is the third slide of the story. The first one is the slide as it is on this site. The second was made without code, and the third from parts, two of which we wrote ourselves. In all three you can point at “not affiliated”.\n\nThe page [Does it work?](/questions/does-it-work) was made a second time as well. [The copy](${TWINS.copy}does-it-work) has the same text and the same numbers.`,
  },
  {
    kind: 'table', name: 'What became what', own: true,
    heads: ['', 'On this site', 'Without code'],
    rows: [
      ['The film', 'Drawn while you look at it. It goes on into the next slide.', 'A video of 17 seconds that we made of it. It plays once and stops at the last picture.'],
      ['The words', 'They come when you arrive.', 'A text effect, word by word.'],
      ['The lawyer', 'Types his disclaimer for as long as you point. If you’re back within a few seconds he goes on where he was.', 'One component with 39 states: at rest, paused, and one for each of his eleven paragraphs, three times over for a large, a medium and a small screen.'],
      ['The drawing you scroll through', 'The two people walk from one place to the next, and the dots rearrange themselves.', 'One component with seven states. The people still go from place to place, and the dots fade.'],
      ['The numbers of the studies', 'Drawn from the same list as the text.', 'Separate layers, for every line, dot and number.'],
      ['Another screen', 'Every section looks at how much room it has itself.', 'Four layouts of the page: two for a desktop, one for a tablet and one for a phone.'],
    ],
  },
  {
    kind: 'list', name: 'What got lost on the way', own: true,
    lines: [
      'Nobody looks at you any more when you point at them.',
      'You can’t walk on to the next slide. Each slide would be a video of its own, and the walk in between is the difficult part.',
      'If you point at the lawyer again, he starts from the beginning.',
      'Pointing at a word in the text no longer lights up what it’s about in the drawing.',
    ],
    note: 'On the other hand, anybody who can work with Framer could now change every word and every dot of it by hand.',
  },
  {
    kind: 'list', name: 'The third way: from parts', own: true,
    lines: [
      'The film is one layer. In the panel beside it you choose which place it shows, what colour everybody is, and whether they notice you.',
      'The disclaimer is typed by a tool of its own. You give it paragraphs and a pace, and it remembers where it was when you come back.',
      'The two share a cue, which is only a name you fill in. That’s how the text keeps up with the lawyer.',
      'The bar, the label, the card and the disclaimer are components, each with its own states. The slide itself went from 39 states to nine: at rest, paused and with the lawyer, on three sizes of screen.',
    ],
    note: 'Those two tools are code. But whoever makes the next slide with them doesn’t need to write any.',
  },
  {
    kind: 'list', name: 'What is Framer’s own on this site', own: true,
    lines: [
      'Every page also exists as an ordinary page in Framer, with its text in Framer’s CMS and in its text styles. That’s the one you get when somebody sends you a link.',
      'The colours are colour styles in the project. When we change the blue of the doctor there, the film, the drawings and the pages all follow.',
      'One sheet in the project has everything the look is made of, with a control for each.',
      'The film, the pages beside it, the drawings and the search are code. We write that outside Framer and bring in a new version as a whole.',
    ],
  },
];
