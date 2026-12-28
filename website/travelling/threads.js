/**
 * threads.js — what runs through the pages (THREADS.md). Plain data, node-safe.
 *
 * The owner, 2026-12-28: "the slides are silo'd which is ironically the thing Neoflix seeks to solve ... the substance is okay but the mesh isn't." A page answers one question; a thread is a hospital or
 * a subject that comes back on many of them. Its stops are sections (`part`: the name in wider/content/more.js), in the order of the site, each with what it says there about this: one line, out of
 * that section and nowhere else. `unit`: the hospital it is, so that the film can go to that floor.
 *
 * Two to try it with, one of each kind, that cross each other twice.
 */
export const THREADS = [
  {
    id: 'melbourne', name: 'Melbourne', unit: 3,
    stops: [
      { page: 'we-debrief', part: 'What people remember afterwards', says: 'Under stress you see little more than your own task' },
      { page: 'a-mistake', part: 'If it ended badly', says: 'Some would rather not see it' },
      { page: 'a-session', part: 'How it goes in Melbourne', says: 'Shown once without stopping, and then again' },
      { page: 'other-uses', part: 'Coaching in Melbourne', says: 'Looking back with one other person' },
      { page: 'like-ours', part: 'Which one looks like yours?', says: 'One camera, held by magnets' },
      { page: 'what-is-recorded', part: 'What the units use', says: 'Hands and arms in the picture, and the voices' },
      { page: 'the-first-look', part: 'How the units arrange it', says: 'Whoever led it can decide not to show it' },
      { page: 'the-room', part: 'Who comes, and how often', says: 'Most sessions are for junior doctors' },
      { page: 'the-room', part: 'What staff in Melbourne said', says: 'They get to see more resuscitations this way' },
      { page: 'the-familys-say', part: 'What the units ask', says: 'A case report needs consent' },
      { page: 'kept-for', part: 'How long, where, and for whom', says: 'Seven years, because of the rules in Victoria' },
    ],
  },
  {
    id: 'feeling-safe', name: 'Feeling safe',
    stops: [
      { page: 'we-debrief', part: 'What people remember afterwards', says: 'It took away some of the self-criticism' },
      { page: 'a-mistake', part: 'If it ended badly', says: 'It can be harder on a colleague than on you' },
      { page: 'a-mistake', part: 'What to watch for', says: 'Looking for somebody to blame' },
      { page: 'the-room', part: 'When somebody is worried', says: 'About what was done, and not about who did it' },
      { page: 'the-room', part: 'What had to be adjusted', says: 'About a third of the points were about safety' },
      { page: 'the-room', part: 'What staff in Melbourne said', says: 'Some were afraid of being judged' },
      { page: 'the-staffs-say', part: 'What people were hesitant about', says: 'They forgot about the camera once they were working' },
      { page: 'the-staffs-say', part: 'If somebody says no', says: 'It has no consequences for them' },
      { page: 'the-staffs-say', part: 'In a team that was new to it', says: 'Less discomfort after a year' },
    ],
  },
];
export const threadOf = (id) => THREADS.find((thread) => thread.id === id);
/** The threads through one section: [{ thread, n }], `n` which of its stops that is. */
export const through = (page, part) => THREADS.map((thread) => ({ thread, n: thread.stops.findIndex((stop) => stop.page === page && stop.part === part) })).filter(({ n }) => n >= 0);
