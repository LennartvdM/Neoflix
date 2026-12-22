/** The homepage's words, edited in the Studio. */

/** The headline; the Studio's sign-in page shows it too. */
export let TAGLINE = 'Everything your team needs, in one place';
export const setTagline = (v) => {
  TAGLINE = v;
};

export const HOME = {
  lede: 'Say here who this site is for and what they will find. Two or three sentences are plenty.',
  photo: '',
  photoAlt: '',
  button: 'Open the toolbox',
};

export const POINTS = [
  { id: 'who', title: 'Who it is for', text: 'The people you had in mind when you started this site.' },
  { id: 'what', title: 'What is in it', text: 'The guidance itself is in the [toolbox](/toolbox), page by page.' },
  { id: 'contact', title: 'Questions', text: 'Who to turn to, and what they can help with.' },
];
