/**
 * phone-pages.js — pages of the site as a phone tells them, next to phone.js, which does so for the story. (The owner, 2026-12-29: "maybe it needs its own prose and cadence".)
 *
 * A page without words here has those of the large window, cut at its sentences (`paced`). A page with words here is told: one thing at a time, in the order in which one would tell a colleague,
 * with the pauses speech has: a new line is a short one, within a thought, and a line of white a long one, before the next. Nothing is left out that somebody would need to judge it (how many, where, who was asked), and there is nothing here that isn't in
 * wider/content/: `phoneFaults` holds every number and every link against that, in scripts/travelling-check.mjs. What is quoted word for word is never told again.
 *   text   the page's opening
 *   parts  by the name of a part: its text, or for steps the text of each
 */
export const PAGES = {
  'we-debrief': {
    text: `Keep doing that. A recording doesn’t replace it.

It adds something where people remember it differently. Or where they didn’t see it, because they were busy with something else.

The notes often don’t settle that.
When notes were compared with recordings of the same resuscitations, they turned out to be inaccurate quite often.

With the recording on the screen you can look it up.
When ventilation was started, for instance, or who was talking to whom while you were watching the monitor.

There’s some evidence that this helps.
In one trauma centre, guideline adherence improved more after video review than after verbal feedback alone.
In a small study of newborn resuscitations [the teamwork improved somewhat](/questions/does-it-work#What the studies found).

But among new doctors in Sydney, who were learning to put on protective clothing, it made [no clear difference](/questions/elsewhere#Where it made little difference) whether they looked at a recording or only talked it over.

A recording leaves things out as well.
It doesn’t show how full the unit was, or what had been agreed in the corridor just before.
So you’d still want [the people who were there](/questions/the-first-look#From the recording to the session) in the discussion.`,
    parts: {
      'What people remember afterwards': `In Melbourne, 22 doctors and nurses were interviewed about looking back at resuscitations of newborns.

Under stress, many of them said, they sometimes see little more than their own task.
Then they have only a limited idea of what else is going on.

Afterwards they often didn’t remember it very well either.
How long something had taken was especially hard to say.

The recording and the discussion helped them with that, they said.
Those who had seen themselves felt they could judge better how they had done.
And it took away some of the self-criticism they had been left with.

They had all been to a session and chose to take part, and the consultant who runs the sessions was one of the researchers.
So it may sound somewhat more favourable than it would elsewhere.`,
      'Even with a stopwatch': `In a hospital in Uganda, midwives were asked to time how long they ventilated a newborn.
They had a stopwatch, and wrote it down.

Afterwards the researchers timed the same thing on the recordings.
They compared 48 of them.

In 44 the recording showed a longer time than the form.
In more than half of all 48 it was at least a quarter longer.
In five it was at least twice as long.

The researchers found the written times too inaccurate to use in their first article.

The paper doesn’t say how it came about.
But somebody who is ventilating a baby has other things to do than to watch a clock.
So a time in the file may well be off with you too, without anybody having been careless.`,
      'Doing both': [
        `Straight after the procedure, with whoever was there.

If somebody has had a hard time, that’s when you want to hear it, and not in three weeks.`,
        `Those who were in it say so themselves.

If one of them would rather not, you’ve still had your debriefing.`,
        `The people in the recording, with the chair.

What was said at the debriefing is useful here. It tells you [what to look for](/questions/the-first-look#Three more questions, and why).`,
        `Then colleagues who weren’t there can learn from it as well, and say how they would do it.

At a debriefing with only the team you wouldn’t hear that.`,
      ],
      'On your own ward': `If your debriefings go well, there’s no need to change them.
You could find out what they leave open, though.

The next time, ask everybody how long one thing took.
The time until the tube was in, for instance.
Ask before anybody looks it up.

Then see whether it can be looked up anywhere, on the monitor for example.
The time in the notes was written down by somebody who was busy too, so that may be off as well.

If the answers are close together, you may not need a recording for it.
If they’re far apart, and it can’t be looked up either, that would be [a good first thing to record](/questions/how-to-begin#Step by step).

Keep it to the time something took, so that nobody has to feel they were wrong. This is our own suggestion.`,
    },
  },
};

/** A page's opening and its parts as a phone tells them, or as they are. */
export function asPhone(slug, { text, more }) {
  const page = PAGES[slug];
  if (!page) return { text, more };
  return {
    text: page.text || text,
    more: more?.map((part) => {
      const own = page.parts?.[part.name];
      if (!own) return part;
      return part.steps ? { ...part, steps: part.steps.map((step, n) => ({ ...step, text: own[n] })) } : { ...part, text: own };
    }),
  };
}

const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'half', 'quarter', 'twice'];
const counts = (words) => (words.toLowerCase().replace(/\]\([^)]*\)/g, ']').match(/\d+(?:[.,]\d+)*|[a-z]+/g) || []).filter((word) => /\d/.test(word) || (NUMBERS.includes(word) && word !== 'one'));
const links = (words) => [...words.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1]).sort().join(' ');
/** What a phone says that the page doesn't, or leaves out: numbers and links. */
export function phoneFaults(places, pages) {
  const faults = [];
  const holds = (where, own, was) => {
    if (own === undefined || was === undefined) return faults.push(`${where}: that isn't on the page`);
    const [has, had] = [counts(own), counts(was)];
    has.filter((word) => !had.includes(word)).forEach((word) => faults.push(`${where}: “${word}” isn't in the page's own words`));
    had.filter((word) => !has.includes(word)).forEach((word) => faults.push(`${where}: “${word}” is left out`));
    if (links(own) !== links(was)) faults.push(`${where}: its links are ${links(own) || 'none'}, on the page ${links(was) || 'none'}`);
    return undefined;
  };
  Object.entries(PAGES).forEach(([slug, page]) => {
    if (page.text) holds(slug, page.text, places[slug]?.text);
    Object.entries(page.parts || {}).forEach(([name, own]) => {
      const part = pages[slug]?.find((x) => x.name === name);
      if (!part) faults.push(`${slug}: there is no “${name}”`);
      else if (part.steps) part.steps.forEach((step, n) => holds(`${slug}, ${name}, ${n + 1}`, own[n], step.text));
      else holds(`${slug}, ${name}`, own, part.text);
    });
  });
  return faults;
}
