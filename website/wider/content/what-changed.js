/**
 * what-changed.js — the words of the page "What changed because of it?" (pages/WhatChanged.jsx). Node-safe, plain data.
 * The question itself is the story's (travelling/places.js). An `id` belongs to a place on the page or to a drawing, so it stays what it is.
 *
 * The words are ours, after the sources named on the page; not the researchers' wording. Paper 3 is under a publisher's licence: nothing of
 * its text is here. Every number: paper 3 (18 sessions, 120, 84/20/10/6, 25 more than once, up to six months), paper 6 (five sessions, 19, 7),
 * Melbourne's own page (45 minutes, 16 days, 380).
 */

/** The text, part by part: `text` is markdown, a blank line between paragraphs. */
export const CHANGED = [
  { id: 'opening', title: '', text: `Eighteen sessions in nine months, in Leiden. The team noted 120 points for improvement and sorted them by what to do with them.` },
  { id: 'variation', title: 'Most of it was variation, not error', text: `Seven in ten were colleagues doing the same thing in different ways: putting on a tourniquet, keeping a baby warm, calling out a falling saturation. Those went round as tips. What works best depends on the child and the situation, so nobody made rules of them.

One tip was that nurses could take the lead in judging how much sedation a baby needs, since they know the baby best. On later recordings they were more assertive about it.` },
  { id: 'gloves', title: 'The gloves by the sink', text: `Some things did need a rule. During line insertions, the recordings showed the sterile gloves lying next to the sink.` },
  { id: 'held', title: 'The recordings showed what to change, and later on whether the change had held.', text: `Of the 120 points, 25 came back on a later recording and needed another round.` },
  { id: 'command', title: 'One command, two meanings', text: `During intubation, “lift” turned out not to mean the same to everybody. The team made a short training film that shows what each command asks for. It didn’t come up again in later sessions.` },
  { id: 'longer', title: 'Some things take longer', text: `Communication kept coming back. Adding good examples to the training wasn’t enough; the next recordings showed that.

So they introduced a time-out before a procedure: who does what, and is everything there. They tried the checklist on camera, reviewed that recording too, and adjusted it. It took up to six months.` },
  { id: 'questions', title: 'Some points were questions', text: `Six of the 120 went to an expert, another unit or the research team. That can end in a study. An older example: recordings of births had raised the question whether closed vocal cords keep air out of the lungs of very preterm infants. Leiden looked with ultrasound, in twenty of them. In those who were apnoeic, the cords were closed for a median of 93 percent of the time during ventilation. [The study of the vocal cords](/publications/driving-research)` },
  { id: 'source', title: '', text: `The 120 points: Leiden, 2021 to 2022, after [“Record, reflect and refine”](/publications/record-reflect-refine) (2024). The words are ours, and so is what the people in the drawings hold up or carry.` },
  { id: 'film', title: '', text: `Ruben, in the middle, after a session on his own recording. This sort of thing never reaches a protocol.` },
  { id: 'unknown', title: 'What we don’t know', text: `Whether any of this made a difference to the babies. The study counted what the team noticed and what was done about it, and the researchers are clear about that. We also don’t know which changes are still in place years later.` },
];

/** The four piles, in the order of the drawing. */
export const PILES = [
  { id: '84', text: 'the same thing, done another way' },
  { id: '20', text: 'something to practise' },
  { id: '10', text: 'a rule or a tool to change' },
  { id: '6', text: 'a question for somebody else' },
];

/** What stands with a drawing, and what it shows for whoever can't see it. */
export const DRAWN = [
  { id: 'stacks', say: '', alt: 'Four piles of paper. The first is much taller than the two people beside it.' },
  { id: 'same', say: 'Two ways to carry a box', alt: 'Two people each carry a box, one on the head and one in front. They look at each other, and swap.' },
  { id: 'gloves1', say: 'The sterile gloves were laid out next to the sink.', alt: 'Somebody washes their hands and shakes them. Drops land on the box of gloves beside the sink.' },
  { id: 'gloves2', say: 'The protocol was changed: no gloves by the sink. Everybody was told.', alt: 'A colleague points at a notice: no gloves by the water. The other nods.' },
  { id: 'gloves3', say: 'On the next recordings, they were still there.', alt: 'The box is by the sink again, and gets wet again. The one who washes looks round at the notice.' },
  { id: 'gloves4', say: 'It was repeated in the newsletter. After that, it held.', alt: 'The box now stands on another table. The hand still reaches for where it used to be.' },
  { id: 'words', say: '', alt: 'One says a word, the two others each hold up something different. It is said again, and they hold up the same.' },
  { id: 'stop', say: 'A time-out, before you begin', alt: 'Three people are about to begin with a child. One says wait. Each says what is theirs to do, and then they begin.' },
];

/** The other units, each after its name. */
export const OTHERS = {
  title: 'And the other units?',
  units: [
    { id: 'vienna', name: 'Vienna', text: 'watched together with Leiden, five times. Of nineteen differences, seven led to something new on one side or both. The other twelve stayed as they were: Leiden stitches a breathing tube in place, Vienna tapes it. [The paper about it](/publications/international-collaboration)' },
    { id: 'melbourne', name: 'Melbourne', text: 'made a 45-minute film of highlights for its resuscitation training. An estimated 380 people have seen it. [Melbourne’s own page](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia)' },
    { id: 'philadelphia', name: 'Philadelphia', text: 'reports very well attended sessions that get the professions talking to each other. Its page doesn’t name specific changes. [Philadelphia’s own page](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa)' },
  ],
};
