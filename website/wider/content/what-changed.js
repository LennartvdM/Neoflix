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
  { id: 'opening', title: '', text: `Over nine months, the unit in Leiden held eighteen sessions. They noted 120 points for improvement along the way, and sorted them by what to do with them.` },
  { id: 'variation', title: 'Most of it was variation, not error', text: `Seven in ten were colleagues doing the same thing in different ways: putting on a tourniquet, thermal care, how to call out the saturation. Since what works best depends on the child and the situation, these were passed on as tips and not turned into rules.

One of them was that the nurse knows the baby best, and could take the lead in saying how much sedation it needs. On later recordings nurses were more assertive about it.` },
  { id: 'gloves', title: 'The gloves by the sink', text: `A few things did need a rule. On recordings of line insertions, for instance, the sterile gloves turned out to be lying next to the sink.` },
  { id: 'held', title: 'Not everything held the first time.', text: `About one in five of the points came back on a later recording and needed another round.` },
  { id: 'command', title: 'One command, two meanings', text: `During intubation, not everybody understood the command to “lift” the laryngoscope in the same way. The team made a short training film that shows what each command asks for, after which it didn’t come up again.` },
  { id: 'longer', title: 'Some things take longer', text: `Communication was a theme that kept coming back, also after good examples had been added to the training.

So they introduced a time-out before a procedure: who does what, and is everything there. They tried out the checklist on camera, reviewed that recording as well and adjusted it. Introducing it took up to six months.` },
  { id: 'questions', title: 'Some points were questions', text: `Six of the 120 went to an expert, another unit or the research team, and sometimes a study comes out of that. An older example is the question whether closed vocal cords keep air out of the lungs of very preterm infants, which had come up in earlier recordings of births. Leiden looked at it with ultrasound in twenty infants. In those who were apnoeic, the cords were closed for a median of 93 percent of the time during ventilation. [The study of the vocal cords](/publications/driving-research)` },
  { id: 'source', title: '', text: `The 120 points: Leiden, 2021 to 2022, after [“Record, reflect and refine”](/publications/record-reflect-refine) (2024). The words are ours, and so is what the people in the drawings hold up or carry.` },
  { id: 'film', title: '', text: `Ruben, in the middle, after a session on his own recording. Much of what people pick up is like this, too small for a protocol.` },
  { id: 'unknown', title: 'What we don’t know', text: `Mainly whether any of this made a difference to the babies, since the study looked at what the team noticed and what was done about it. It would also be interesting to know which of the changes are still in place.` },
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
  { id: 'words', say: '', alt: 'One gives a command to two others, who each have the same laryngoscope. One lifts it straight up, the other tips it back. It is said again, and both lift it.' },
  { id: 'stop', say: 'A time-out, before you begin', alt: 'Three people are about to begin with a child. One says wait. Each says what is theirs to do, and then they begin.' },
];

/** The other units, each after its name. */
export const OTHERS = {
  title: 'And the other units?',
  units: [
    { id: 'vienna', name: 'Vienna', text: 'watched together with Leiden, five times. Of nineteen differences, seven led to something new on one side or both. The other twelve stayed as they were: Leiden sutures the ET tube, Vienna tapes it. [The paper about it](/publications/international-collaboration)' },
    { id: 'melbourne', name: 'Melbourne', text: 'made a 45-minute film of highlights for its resuscitation training. An estimated 380 people have seen it. [Melbourne’s own page](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia)' },
    { id: 'philadelphia', name: 'Philadelphia', text: 'reports very well attended sessions that get the professions talking to each other. Its page doesn’t name specific changes. [Philadelphia’s own page](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa)' },
  ],
};
