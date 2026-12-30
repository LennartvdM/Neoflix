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
  moment: ['You’ve done this many times before.', 'By now you hardly think about how you do it.', 'And the best of it stays in your head.', 'So nobody else ever sees it.'],
  beside: ['You can explain it.', 'But once you put it into words, it gets blurry.', 'Then it has to be shown.'],
  offer: ['One of them has an idea.', 'A camera, then.'],
  rounds: ['Yes, a small one.', 'It sees what you see, wherever you go.', 'But not the thinking behind it.'],
  film: ['You say that part out loud.', 'Then all of it is on film.', 'Your hands, your words, and how you are with a patient.', 'It takes some nerve to show that.'],
  desk: ['You see it first.', 'So take your time.', 'What is there to look for?'],
  notes: ['Write down what went well.', 'And what didn’t.', 'Not all of that is for everyone.'],
  peer: ['That’s up to you.', 'You could start with one colleague.', 'If they can’t follow it, others can’t either.'],
  plan: ['Then it’s worth showing the whole team.', 'They’re never all free at once.'],
  together: ['It may take a while.', 'But then you’re watching it together.', 'They can ask about what they see, and you can show them.', 'They see things you’ve stopped noticing.'],
  packet: ['Keep what you learned from it.', 'Then others can use it too.', 'Does it work outside surgery?'],
  wider: ['Yes. Film anything you want to pass on.', 'It could be a talk at the bedside.', 'Or learning to walk again.', 'Or everyday care.', 'That’s a lot for one person.'],
  teach: ['At first.', 'Then you show others how, and it starts again.', 'Easier said than done.'],
  units: ['Four units do it already.', 'Leiden, Vienna, Philadelphia and Melbourne.', 'Each in its own way.', 'Then they’ll know what to watch out for.'],
  fork: ['Ask them. Here are eight questions, start with any you like.'],
  yours: ['Start small.', 'Pick something routine, agree on it with the others, and use a phone.', 'Then it’s in more heads than yours.', 'And there’s more where that came from.'],
};
/** It is a conversation here too (places.js, `IT IS A CONVERSATION`). The second voice, in blue, has the last beat of a place, with the same words as in a window; the next place goes into that. (At the fork the eight questions are what it says.) */
export const replies = (id, n) => id !== 'fork' && n === PHONE[id].length - 1;
/** So many seconds after one has come somewhere the first beat is said. */
export const BREATH = 0.9;
/** What the film does at a beat, where it can: at `wider` each beat has its room, and that one opens. */
export const OPENS_AT = { wider: [null, 0, 1, 2, null] };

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
