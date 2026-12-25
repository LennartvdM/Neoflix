/**
 * notes.js — about the pages in places.js, for whoever makes them; a visitor never sees any of it (but `board`, with ?board).
 *
 * `board`: a rough storyboard for whoever draws it, not more than what happens; `draw` how much the page needs it (1 most), `after`
 * which paragraph it goes. `plain`: why this page is better without. See DRAWINGS.md. `check`: to be settled before this goes out.
 */
export const LINE = {
  title: 'What this layer has to get across',
  text: [
    'The story makes somebody curious. What sits behind it has to make them confident enough to try it, and it should be just as useful to the person who doubts it as to the one who is already convinced.',
    'Four things need to come through, wherever somebody happens to enter:',
  ],
  points: [
    'It is mostly about seeing how colleagues work, and much less about finding mistakes.',
    'It works because people keep a say in what happens to their recording.',
    'It takes time, most of it from a few people, and they have to be given that time.',
    'There is good reason to do it, and there are things nobody has measured yet. We say both.',
  ],
};

/** Why each group of questions is there. */
export const WHY = {
  'Is it worth it?': 'What a colleague who isn’t sure asks. The story makes somebody curious; this has to hold up when they doubt it.',
  'How is it done?': 'Three of the story’s eight, each from its short answer onwards.',
  'Is everybody all right with it?': 'Everything about consent, privacy and safety in one place, because one worry leads to the next.',
  'Shall we?': 'For whoever decides, whoever starts, and the unit that has been doing it for a while.',
};

export const NOTES = {
  'to-decide': {
    plain: 'Whoever comes here has a few minutes and a decision to make.',
  },
  'a-session': {
    check: 'Was this session acted out for the film, in part or whole? If so, the page should say it.',
    plain: 'It has the real people. Drawn ones beside them would look like a comment on them.',
  },
  'we-debrief': {
    draw: 1,
    after: 1,
    board: ['Four people round a table. Over each head the same moment, and it is a different one each time.', 'The recording is put on. Three of the four pictures change a little.', 'The fourth points at something just outside the edge of the screen. The others turn to look there.'],
  },
  'does-it-work': {
    plain: 'Numbers and a reservation. A picture would make it look more certain than it is.',
  },
  'what-it-costs': {
    draw: 2,
    after: 1,
    board: ['A fortnight as a calendar. One small block for everybody.', 'A larger block appears in front of it, with one person carrying it.', 'Next fortnight somebody else picks that block up.'],
  },
  'a-mistake': {
    plain: 'The film never shows care going wrong (DIRECTION.md), and this is the last place to begin with that.',
  },
  'being-recorded': {
    draw: 1,
    after: 1,
    board: ['Somebody is offered the camera, and holds it at arm’s length.', 'They sit at the back of a session. A colleague moves a bag off the next seat for them.', 'They watch their own recording with one other person, first leaning back, then forward.'],
  },
  'what-is-recorded': {
    draw: 1,
    after: 2,
    board: ['One moment at a bed, from above: five people, and what each is doing.', 'The same moment from somebody’s forehead: two hands, and nothing of the others.', 'The same moment with the monitor in the picture: the hand squeezes, the line goes up.', 'They walk off, content. The camera was never switched on.'],
  },
  'the-first-look': {
    draw: 3,
    after: 2,
    board: ['Two people before a screen. One looks through their fingers.', 'A little later the hands are down, and they point at something.', 'They write down a question.'],
  },
  'the-room': {
    draw: 1,
    after: 1,
    board: ['A row of seats: fourteen doctors, and one nurse at the end. The nurse looks along the row.', 'The clock on the wall is moved. Half the doctors go, seven nurses come in, and the one at the end makes room.', 'Somebody stands up and points at a colleague. Everybody sits very still.', 'The chair raises a hand. The same person now points at the screen, and the colleague leans forward to look.'],
  },
  'the-staffs-say': {
    plain: 'The story shows this answer already, and the one who hesitates is drawn at “I have been asked to be recorded”.',
  },
  'the-familys-say': {
    check: 'Vienna: its page says opt-out, paper 6 says consent beforehand. To ask Vienna.',
    plain: 'The story shows it for each unit. Here the reader wants to compare, and has to be able to look things up.',
  },
  'kept-for': {
    plain: 'As the family’s: the story has the calendars, and here it is about the terms.',
  },
  'the-family-sees-it': {
    draw: 2,
    after: 3,
    board: ['Two parents at the edge of a busy room, behind everybody’s backs.', 'Later, on a sofa with a nurse, they watch the same moment.', 'The next time: one of the people at that table turns round to the parents.'],
  },
  'what-changed': {
    draw: 1,
    after: 0,
    page: 'what-changed.html',
    board: ['Done: eight scenes on the page itself.'],
  },
  'like-ours': {
    plain: 'It compares four situations, and the story has drawn all four. A map or a table would invite picking a winner.',
  },
  'how-to-begin': {
    draw: 3,
    after: 3,
    board: ['Three people from different professions, and one phone between them.', 'The phone stands against a box of gloves, filming.', 'The same three watch it. One waves a fourth over.'],
  },
  'two-units': {
    draw: 2,
    after: 2,
    board: ['Two rooms side by side, each with the other on its screen.', 'The same step on both sides, done differently.', 'Both look down at their own hands.'],
  },
  elsewhere: {
    plain: 'Nobody outside neonatal care has told us how it went. A picture would suggest that somebody has.',
  },
};
