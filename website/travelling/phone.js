/**
 * phone.js — the story as a phone tells it. (The owner, 2026-12-29: "Mobile site still feels quite hectic. And im starting to think that maybe it needs
 * its own prose and cadence"; and then: "It's not just about shortening the text, it needs more space and beats, spacing it out".)
 *
 * A big window says a place's headline, its answer and what goes with it at once, beside the picture. On a phone each of those is a beat of its own: one
 * thought, alone, with room round it; a swipe brings the next one, in the same scene; after the last the story walks on. Nobody arrives at words either:
 * first there is the place, then what is said there (`BREATH`).
 *
 * The keys are the places' ids (places.js, STORY), all of them. One sentence a beat, two short ones at most, the way one would say it to a colleague.
 * What is a fact there is a fact here, and there is nothing here that isn't there. Node-safe (first.js).
 */
export const PHONE = {
  moment: ['You’ve done this many times before.', 'By now you hardly think about how you do it.', 'And the people beside you can’t see that.'],
  beside: ['You’d like to just hand it over.', 'But once you put it into words, it gets blurry.'],
  offer: ['Then one of them has an idea.', '“Would you wear this?”'],
  rounds: ['It’s a small camera.', 'It sees what you see, wherever you go.'],
  film: ['Say what you’re doing as you go.', 'Then all of it is on film.', 'Your hands, your words, and how you are with a patient.'],
  desk: ['Nobody else has seen it yet.', 'So take your time.'],
  notes: ['Write down what you notice.', 'What you show to anybody else is up to you.'],
  peer: ['Start with one colleague.', 'Can they follow what you did?', 'If they can’t, you explain it once more.'],
  plan: ['Then you’d like a few more people to see it.', 'Finding a time that suits everyone may take a while.'],
  together: ['But then you’re watching it together.', 'They can ask about what they see.', 'And this time you can show them.'],
  packet: ['Keep what you learned from it.', 'Then people who weren’t there can use it too.'],
  wider: ['It doesn’t have to be surgery.', 'It could be a talk at the bedside.', 'Or learning to walk again.', 'Or everyday care.'],
  teach: ['After a while somebody else wants to try it.', 'You show them how, and it starts again.'],
  units: ['Four units already work this way.', 'Leiden, Vienna, Philadelphia and Melbourne.', 'Each does it a little differently.'],
  fork: ['Here are eight questions you could ask them. Start with any you like.'],
  yours: ['Now you’re not the only one who knows.', 'What else do only you know?', 'Pick something routine, agree on it with the others, and use a phone.'],
};
/** So many seconds after one has come somewhere the first beat is said. */
export const BREATH = 0.9;
/** What the film does at a beat, where it can: at `wider` each beat has its room, and that one opens. */
export const OPENS_AT = { wider: [null, 0, 1, 2] };

/**
 * A page's paragraph as a phone sets it: the same words, a thought or two at a time, with room between them. Sentence by sentence into pieces of about
 * `most` words; a last bit that would stand there alone stays with the one before it. Never for what is quoted word for word (Page.jsx, `passage`).
 */
export function paced(text, most = 26) {
  const count = (bit) => bit.replace(/\]\([^)]*\)/g, ']').split(/\s+/).length;
  const whole = (bit) => bit.split('[').length === bit.split(']').length && bit.split('(').length === bit.split(')').length;
  const says = [];
  text.split(/(?<=[.?!][”’)]?)\s+(?=[A-Z“‘[])/).forEach((bit) => (says.length && !whole(says.at(-1)) ? says.push(`${says.pop()} ${bit}`) : says.push(bit)));
  const out = [];
  says.forEach((bit, n) => {
    const was = out.at(-1);
    const alone = n === says.length - 1 && count(bit) < 6;
    if (was && (alone || count(was) + count(bit) <= most)) out[out.length - 1] = `${was} ${bit}`;
    else out.push(bit);
  });
  return out;
}
