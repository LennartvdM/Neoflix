/**
 * alt.js — what a scene beside a text shows, for whoever can't see it (the owner, 2026-12-29: "alt text and accessibility features"). One sentence, plain, about what is in the picture, and no more than is in it:
 * what it means is in the text beside it. Node-safe: scripts/figures-check.mjs reads it, and fails if a scene has none. By the name of the figure (where.js).
 *
 * Not in here: figures that say it themselves (a list, a table, an `aria-label` of their own), and drawings that only repeat the words right beside them. Those are hidden, on purpose: `aria-hidden`.
 */
export const ALT = {
  curtain: 'A doctor and a nurse on either side of a curtain, with a line of tape on the floor.',
  acted: 'Somebody lies on the floor, a nurse bends towards them, and a phone on a stand records it. Above them six ticks, for six times.',
  alike: 'Two doctors: one has seen a recording of themselves, the other has only talked about it. Between them a sign for “about the same”.',
  patient: 'A doctor and a patient who sits on an examination table. They both have a question.',
  chair: 'A doctor hands a chair over to a nurse.',
  behind: 'A nurse looks out from behind a doctor who stands in front.',
  again: 'A nurse marks the same day of every week on a calendar.',
  knowing: 'In the view of a camera, a nurse and a doctor stand neatly with their hands folded. Right outside it, a colleague stands with a cup of coffee.',
  alone: 'Somebody at a small table with two cups of coffee. The other chair is still empty.',
  deleted: 'Somebody looks with a magnifying glass at a screen on which there is no recording any more.',
  beforehand: 'Two people watch a recording together, seen from behind. One has a hand on the other’s shoulder.',
  known: 'On a screen somebody’s face is hidden behind squares, but not the hair, dark and in a bun. Of the two who are watching, one has the same hair.',
  tally: 'Somebody keeps count on a board, in strokes of five.',
  few: 'Four chairs in a row. Only the two in the middle are taken, by a nurse and a doctor.',
  blur: 'A nurse holds a sheet of squares in front of a doctor’s face.',
  two: 'Two people side by side behind one laptop.',
  legal: 'A doctor holds out a recording at the desk of somebody from the legal department, who sits behind a pile of books.',
  later: 'A nurse and a doctor sit across from each other. On the table between them lies a laptop, closed.',
  glass: 'Somebody looks at a doctor from very close by, through a magnifying glass.',
  narrow: 'A doctor looks only at the baby. The two colleagues beside them, and the clock on the wall, have faded.',
  'ask-first': 'A nurse in front of a camera holds up a list of questions that reaches the floor.',
  speaks: 'A nurse at the bedside says something, and the doctor across the bed listens.',
  beyond: 'A nurse and a doctor hold their papers side by side. Above them is a recording.',
  cover: 'A nurse puts the cap on a camera.',
  presented: 'Somebody gives a presentation. All three in the audience have a question.',
  keep: 'Two new colleagues watch a short recording, in which a doctor asks something clearly and a nurse confirms it.',
  guidelines: 'Somebody has laid two guidelines next to each other on a table. One line isn’t the same in both.',
  three: 'Somebody holds a card with three things on it: a recording, a colleague, and a date.',
  write: 'Somebody writes at a table, and a letter is on its way already.',
  cases: 'Somebody opens a drawer in a wall of files. There are only two folders in it.',
  rehearsed: 'A colleague lies on a bed, plays the patient and says that all is well. A doctor stands beside it, and a phone on a stand records it.',
  whose: 'A recording lies on a table, with a label that has a question mark on it. Around it are a parent, a doctor and the hospital.',
  unseen: 'Somebody points at a recording with the monitor in it. On the other recording there is only the baby, with a question mark above it.',
  which: 'Somebody points at one recording out of five.',
  newcomer: 'A nurse in front of a new device that still has a ribbon round it. Beside it lies a very thick manual.',
  small: 'Somebody holds up a stopwatch at half an hour while a colleague is still talking.',
};
