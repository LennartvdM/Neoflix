/**
 * in-short.js — Neoflix in short: the whole site on one page, each chapter with its answer in a sentence or two. The one home of its words (node-safe, plain data).
 *
 * The owner, 2027-01-02: "I like the idea of there being a compendium that simplifies the structure that the site itself refers back to whenever people feel lost, sort of like how all
 * wikipedia [...] links eventually reach 'philosophy' as a page." So every page leads up to its own group here (Page.jsx, `Up`), and from here to every page: nothing is ever further than that.
 *
 * Every page of the site is in here once (scripts/wider-more.mjs fails the build when one is missing). What a line says is on the page it leads to; nothing is said only here.
 */
export const SHORT = 'in-short';

export const SHORT_PLACE = {
  title: 'Neoflix in short',
  text: `You record your own work, look back at it together, and do something with what you saw. Those are the three steps: record, reflect, refine. Then you record again.

Here is the whole site on one page. Every chapter belongs to one of the steps, or to what comes before and around them.`,
  from: ['Paper 3', 'Paper 4'],
};

/** In the order of the steps, and not of the film. `step`: one of the three. */
export const SHORTLY = [
  { name: 'Before you begin', lines: {
    'we-debrief': 'A recording adds most where people remember it differently, or were too busy to see it.',
    'does-it-work': 'There’s reasonable evidence for guideline adherence. The effect on patients is still an open question.',
    'what-it-costs': 'Mostly time. In Leiden it’s about eleven hours of staff time for one session.',
  } },
  { name: 'Record', step: true, gist: 'Film something you do often and know well. Ask the colleagues who’ll be in it beforehand.', lines: {
    'what-is-recorded': 'For a first recording, a procedure you know well, with a phone that belongs to the ward.',
    'the-staffs-say': 'In Leiden most people were. Some may have felt obliged, which is a reason to ask more than once.',
    'being-recorded': 'In Leiden you’re asked three times. If you can be recognised, it isn’t shown without you agreeing to it.',
    'the-familys-say': 'How this is arranged depends on the hospital and the country. Your privacy officer will know what applies.',
    'kept-for': 'From until it has been used in a session to seven years. It’s useful to decide before you begin.',
  } },
  { name: 'Reflect', step: true, gist: 'Look at it yourself first, with the chair. Then together, doctors and nurses, for half an hour.', lines: {
    'the-first-look': 'In Leiden, the people who are in it, with the chair. Then they decide whether it can be shown.',
    'a-session': 'The chair shows a recording, or parts of one, and people talk about what they see.',
    'the-room': 'In Leiden, everybody who provides hands-on care, so doctors and nurses together.',
    'a-mistake': 'You can settle beforehand what your hospital may do with it. Ask your legal department before the first recording.',
    'the-family-sees-it': 'In Leiden and Vienna they can. Melbourne and one of the hospitals in Philadelphia don’t show recordings to parents.',
  } },
  { name: 'Refine', step: true, gist: 'Do something with what you saw. Change the protocol, practise it, or take it to research.', lines: {
    'what-changed': 'Mostly small things, which went round as tips, and a few that took months.',
    'other-uses': 'For teaching mostly, and now and then a recording is the beginning of a study.',
    'two-units': 'Leiden and Vienna did, five times, and saw differences that weren’t in their guidelines.',
    'to-keep-going': 'In Leiden it doesn’t depend on one person, and everybody hears what came of the sessions.',
  } },
  { name: 'Your own unit', lines: {
    'how-to-begin': 'With a few people from different professions, a routine procedure, and management, legal and IT involved early on.',
    'to-decide': 'You’ll probably be asked for a small trial: one procedure, a few volunteers, and half an hour together.',
    'like-ours': 'Each has arranged it differently, and all four are academic centres.',
    elsewhere: 'It has been studied in trauma, obstetrics, paediatrics and resuscitation teams as well.',
  } },
  { name: 'What it rests on', lines: {
    'narrative-review': 'What was known, up to October 2021.',
    'providers-perspective': 'What 28 members of staff in Leiden make of it.',
    'record-reflect-refine': 'What came out of the sessions in nine months, and where it went.',
    'practical-guidance': 'How Leiden set up its sessions.',
    'driving-research': 'A study with ultrasound in 20 infants at birth.',
    'international-collaboration': 'Five online sessions, and nineteen differences.',
    'advice-from-leiden': 'Practical advice for colleagues, from their own experience.',
  } },
  { name: 'About this site', lines: {
    'about-neoflix': 'Whether there’s a fee, who pays for it, and what you can use.',
    'how-this-is-made': 'The story is drawn in your browser while you look at it.',
  } },
];
export const STEPS = SHORTLY.filter((group) => group.step).map((group) => group.name);
/** Under which of them a page is. */
export const groupOf = (slug) => SHORTLY.find((group) => Object.hasOwn(group.lines, slug));
/** As the parts of its page (more.js). */
export const shortParts = (places) => SHORTLY.map(({ name, gist, lines }) => ({ kind: 'list', name, gist, short: true, own: true, lines: Object.entries(lines).map(([slug, says]) => `[${places[slug].title}](/questions/${slug}) ${says}`) }));
