/**
 * threads.js — what runs through the pages (THREADS.md). Plain data, node-safe.
 *
 * The owner, 2026-12-28: "the slides are silo'd which is ironically the thing Neoflix seeks to solve ... the substance is okay but the mesh isn't." A page answers one question; a thread is a hospital or
 * a subject that comes back on many of them. Its stops are sections: the page, the section's name in wider/content/more.js, and where that name alone doesn't say it, what it says there about this: one
 * line, out of that section and nowhere else. In the order of the site (scripts/travelling-check.mjs sees to it, and that each section is there).
 * `unit`: the hospital it is, so that the film can go to that floor. The subjects are a draft, given by hand.
 */
const stops = (...all) => all.map(([page, part, says]) => ({ page, part, says: says ?? part }));
export const THREADS = [
  {
    id: 'leiden', name: 'Leiden', unit: 0,
    stops: stops(
      ['being-recorded', 'What happens, in Leiden'],
      ['what-it-costs', 'The hours in Leiden', 'Two to three hours for the chair, each session'],
      ['a-session', 'Half an hour, from beginning to end'],
      ['two-units', 'What a guideline doesn’t show', 'Learned about comfort from Vienna'],
      ['like-ours', 'Which one looks like yours?', 'Half an hour every other week'],
      ['what-is-recorded', 'The sound in Leiden', 'Wireless microphones, to hear their voices'],
      ['the-first-look', 'How the units arrange it', 'First the people in it, with the chair'],
      ['the-room', 'Who comes, and how often', 'About as many nurses as doctors'],
      ['the-room', 'What had to be adjusted', '68 points about the sessions themselves'],
      ['the-staffs-say', 'Asking three times, as in Leiden'],
      ['the-familys-say', 'What the units ask', 'Family is asked if they can be seen'],
      ['kept-for', 'How long, where, and for whom', 'Until it has been used'],
      ['the-family-sees-it', 'How it was for parents in Leiden'],
      ['what-changed', 'Where the 120 points went'],
      ['how-to-begin', 'What Leiden ran into'],
      ['how-to-begin', 'How it grew in Leiden'],
      ['to-keep-going', 'What helps, according to Leiden'],
    ),
  },
  {
    id: 'vienna', name: 'Vienna', unit: 1,
    stops: stops(
      ['what-it-costs', 'Where it took a lot of time', 'Five meetings with Leiden, and a lot to organise'],
      ['two-units', 'What a guideline doesn’t show', 'More attention to keeping the baby comfortable'],
      ['two-units', 'Seven differences', 'What changed there after watching with Leiden'],
      ['like-ours', 'Which one looks like yours?', 'Procedures on the unit, not only births'],
      ['what-is-recorded', 'What the units use', 'Fixed cameras, and glasses'],
      ['the-first-look', 'How the units arrange it', 'On a computer with a password'],
      ['the-room', 'Who comes, and how often', 'Part of the weekly routine'],
      ['the-familys-say', 'What the units ask', 'Consent, to watch with another hospital'],
      ['kept-for', 'How long, where, and for whom', 'Without names'],
    ),
  },
  {
    id: 'philadelphia', name: 'Philadelphia', unit: 2,
    stops: stops(
      ['what-it-costs', 'Where it took a lot of time', 'The glasses in particular take time'],
      ['like-ours', 'Which one looks like yours?', 'Arranged for everybody at once'],
      ['what-is-recorded', 'What the units use', 'A view from above the bed, and a wide one'],
      ['what-is-recorded', 'What gets missed', 'When it’s unexpected, nobody may press the button'],
      ['the-first-look', 'How the units arrange it', 'At one of the two, everybody on the unit can watch'],
      ['the-room', 'Who comes, and how often', 'Six times a year, with the whole unit'],
      ['the-familys-say', 'What the units ask', 'Keeping it longer needs consent again'],
      ['kept-for', 'How long, where, and for whom', '28 or 45 days'],
      ['to-keep-going', 'When there’s less room for it', 'Six sessions a year is also a rhythm'],
    ),
  },
  {
    id: 'melbourne', name: 'Melbourne', unit: 3,
    stops: stops(
      ['we-debrief', 'What people remember afterwards', 'Under stress you see little more than your own task'],
      ['a-mistake', 'If it ended badly', 'Some would rather not see it'],
      ['a-session', 'How it goes in Melbourne', 'Shown once without stopping, and then again'],
      ['other-uses', 'Coaching in Melbourne', 'Looking back with one other person'],
      ['like-ours', 'Which one looks like yours?', 'One camera, held by magnets'],
      ['what-is-recorded', 'What the units use', 'Hands and arms in the picture, and the voices'],
      ['the-first-look', 'How the units arrange it', 'Whoever led it can decide not to show it'],
      ['the-room', 'Who comes, and how often', 'Most sessions are for junior doctors'],
      ['the-room', 'What staff in Melbourne said', 'They get to see more resuscitations this way'],
      ['the-familys-say', 'What the units ask', 'A case report needs consent'],
      ['kept-for', 'How long, where, and for whom', 'Seven years, because of the rules in Victoria'],
    ),
  },
  {
    id: 'feeling-safe', name: 'Feeling safe',
    stops: stops(
      ['we-debrief', 'What people remember afterwards', 'It took away some of the self-criticism'],
      ['a-mistake', 'If it ended badly', 'It can be harder on a colleague than on you'],
      ['a-mistake', 'Two ways of looking', 'Not only at what went wrong'],
      ['a-mistake', 'What to watch for', 'Looking for somebody to blame'],
      ['does-it-work', 'Knowing you’re recorded'],
      ['the-first-look', 'Ruben looks back'],
      ['the-room', 'When somebody is worried', 'About what was done, and not about who did it'],
      ['the-room', 'What people said afterwards', 'Safe enough to voice an opinion'],
      ['the-room', 'What staff in Melbourne said', 'Some were afraid of being judged'],
      ['the-staffs-say', 'What people were hesitant about', 'They forgot about the camera once they were working'],
      ['the-staffs-say', 'If somebody says no', 'It has no consequences for them'],
      ['the-staffs-say', 'In a team that was new to it', 'Less discomfort after a year'],
    ),
  },
  {
    id: 'asking-first', name: 'Asking first',
    stops: stops(
      ['being-recorded', 'What you could ask first'],
      ['two-units', 'How they went about it', 'Asked again, to show it to another hospital'],
      ['elsewhere', 'If your patient can speak for themselves'],
      ['other-uses', 'Before any other use'],
      ['the-first-look', 'How the units arrange it', 'What staff are asked, by hospital'],
      ['the-staffs-say', 'Asking three times, as in Leiden'],
      ['the-staffs-say', 'If somebody says no'],
      ['the-staffs-say', 'What people asked in Toronto'],
      ['the-familys-say', 'What the units ask', 'What parents are asked, by hospital'],
      ['the-familys-say', 'What a family will want to know'],
      ['the-familys-say', 'In the United States', 'Asking parents, in the United States'],
      ['the-family-sees-it', 'To agree on before you offer it'],
    ),
  },
  {
    id: 'who-sees-it', name: 'Who can see it',
    stops: stops(
      ['a-mistake', 'To ask your legal department'],
      ['a-mistake', 'What courts have said'],
      ['what-is-recorded', 'What the units use', 'Who can be recognised, by hospital'],
      ['the-first-look', 'From the recording to the session'],
      ['the-familys-say', 'In the United States', 'Asking parents, in the United States'],
      ['kept-for', 'How long, where, and for whom'],
      ['kept-for', 'To arrange with IT'],
      ['the-family-sees-it', 'What parents can see in Leiden'],
    ),
  },
  {
    id: 'doctors-and-nurses', name: 'Doctors and nurses',
    stops: stops(
      ['being-recorded', 'What Leiden got out of it', 'Hearing why a nurse, or a doctor, does it that way'],
      ['a-session', 'How it goes in Melbourne', 'Mostly a session each'],
      ['the-room', 'Who comes, and how often'],
      ['the-room', 'What had to be adjusted', 'Doctors and nurses take turns as the chair'],
      ['the-room', 'What staff in Melbourne said', 'Some nurses would like a nurse to lead as well'],
      ['what-changed', 'How it came to a time-out'],
      ['what-changed', 'One command, two meanings'],
      ['how-to-begin', 'Who you need'],
      ['to-keep-going', 'Once in a while, together'],
    ),
  },
  {
    id: 'time-and-money', name: 'Time and money',
    stops: stops(
      ['what-it-costs', 'The hours in Leiden'],
      ['what-it-costs', 'What to put in a budget'],
      ['what-it-costs', 'What keeps it small'],
      ['what-it-costs', 'Where it took a lot of time'],
      ['a-session', 'If your first one is this week'],
      ['like-ours', 'With hardly any means'],
      ['how-to-begin', 'What holds other units back'],
      ['to-keep-going', 'Where it stopped'],
      ['to-keep-going', 'When there’s less room for it'],
      ['to-decide', 'What there is to decide'],
    ),
  },
  {
    id: 'does-it-help', name: 'Does it help?',
    stops: stops(
      ['we-debrief', 'Even with a stopwatch'],
      ['we-debrief', 'What you get from each', 'Debriefing, and a recording beside it'],
      ['does-it-work', 'What we know so far'],
      ['does-it-work', 'What the studies found'],
      ['does-it-work', 'What seems to matter'],
      ['does-it-work', 'Knowing you’re recorded', 'Whether people work differently when recorded'],
      ['elsewhere', 'Where it made little difference'],
      ['elsewhere', 'Where else it has been done'],
      ['what-changed', 'Where the 120 points went'],
      ['what-changed', 'The gloves by the sink'],
      ['what-changed', 'How a point is followed up'],
      ['to-keep-going', 'What you could keep count of'],
    ),
  },
  {
    id: 'other-departments', name: 'Other departments',
    stops: stops(
      ['a-mistake', 'What courts have said', 'Two court cases about trauma teams'],
      ['elsewhere', 'An open ward in Sydney'],
      ['elsewhere', 'A protocol that was acted out first'],
      ['elsewhere', 'Where else it has been done'],
      ['the-staffs-say', 'In a team that was new to it', 'A trauma team, before and a year later'],
      ['the-staffs-say', 'What people asked in Toronto', 'What a trauma team asked, in Toronto'],
      ['how-to-begin', 'Ask the trauma bay'],
      ['to-keep-going', 'Where it stopped', 'Trauma centres that gave it up'],
    ),
  },
  {
    id: 'your-own-ward', name: 'On your own ward',
    stops: stops(
      ['we-debrief', 'On your own ward', 'Ask everybody how long one thing took'],
      ['a-session', 'If your first one is this week'],
      ['two-units', 'On your own ward', 'Lay your guideline beside another hospital’s'],
      ['elsewhere', 'In your own department', 'Act it out first, and record that'],
      ['other-uses', 'On your own ward', 'Keep two minutes for new colleagues'],
      ['like-ours', 'If you write to one of them'],
      ['what-is-recorded', 'The equipment'],
      ['what-is-recorded', 'On the day'],
      ['what-changed', 'On your own ward', 'Take one point, and write down three things'],
      ['how-to-begin', 'Step by step'],
      ['how-to-begin', 'If you’re the only one so far'],
      ['how-to-begin', 'Ask the trauma bay'],
    ),
  },
];
export const threadOf = (id) => THREADS.find((thread) => thread.id === id);
/** The threads through one section: [{ thread, n }], `n` which of its stops that is. */
export const through = (page, part) => THREADS.map((thread) => ({ thread, n: thread.stops.findIndex((stop) => stop.page === page && (!part || stop.part === part)) })).filter(({ n }) => n >= 0);
const isHospital = ({ thread }) => thread.unit != null;
const on = (thread, page) => thread.stops.filter((stop) => stop.page === page).length;
/**
 * What there is elsewhere about what one is reading: { rows, hospitals }. `rows`: { thread, stops }, together up to `most` stops, each on another page. The ones that have most in common with this section
 * come first (the threads they share), then the nearest, on from here before back. Where the hospitals stand side by side it is not about one of them: there they are only names to follow (`hospitals`, that have the room of `names` stops), and
 * the rows are the subject's. A section without a thread has those of its page, the ones it says most about first.
 */
export function elsewhere(page, part, order, most, names = 1) {
  const own = part ? through(page, part) : [];
  const ofPage = through(page).sort((a, b) => on(b.thread, page) - on(a.thread, page));
  const all = own.length ? own : ofPage;
  const compares = all.filter(isHospital).length > 2;
  const subjects = all.filter((x) => !isHospital(x));
  const few = compares ? (subjects.length ? subjects : ofPage.filter((x) => !isHospital(x))) : own.length ? [...all].sort((a, b) => a.thread.stops.length - b.thread.stops.length) : all;
  const at = order.indexOf(page);
  const far = (stop) => { const d = order.indexOf(stop.page) - at; return d > 0 ? d : 0.5 - d * 1.5; };
  const common = (stop) => through(stop.page, stop.part).filter(({ thread }) => all.some((x) => x.thread === thread)).length;
  const rows = few.slice(0, 3).map(({ thread }) => ({ thread, stops: [], left: thread.stops.map((stop, n) => ({ ...stop, n })).filter((stop) => stop.page !== page).sort((a, b) => common(b) - common(a) || far(a) - far(b)) }));
  const taken = new Set();
  let room = Math.max(1, compares ? most - names : most);
  for (let turn = 0; turn < 3; turn += 1) {
    rows.forEach((row) => {
      const stop = room > 0 && row.left.find((x) => !taken.has(x.page));
      if (!stop) return;
      row.left.splice(row.left.indexOf(stop), 1);
      taken.add(stop.page);
      row.stops.push(stop);
      room -= 1;
    });
  }
  return { rows: rows.filter((row) => row.stops.length).map(({ thread, stops: some }) => ({ thread, stops: some.sort((a, b) => a.n - b.n) })), hospitals: compares ? all.filter(isHospital).map(({ thread }) => thread) : [] };
}
