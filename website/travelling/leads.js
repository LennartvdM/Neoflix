/**
 * leads.js — what in the picture leads where. Node-safe, plain data.
 *
 * The owner, 2026-12-28: "Assets in the story movie should be clickable (like the globe, being an obvious candidate) that should take the
 * visitor the corresponding text section." The brief, and the list of all that could: film/CLICKS.md.
 *
 * Per scene, or per scene and unit (`kept:1`), in the order one sees them. A scene that has both gives what both say.
 *
 *   thing   its name in the scene (film/pointing.js, `leads(o, name)`)
 *   page    the page (wider/content/places.js), and
 *   part    the name of the part of it (wider/content/more.js), or
 *   sheet   what is to take along (sheets.js) on the page it stands on
 *   says    where it goes, in a few words: the label, and the link's own name
 *   reel    the real film (reel/) from second `at`, in place of the page, once the site has one of its own; `says` with it
 *   first   under a finger one of them shows itself, once (Leads.jsx): this one. Else the first in the row.
 *
 * scripts/travelling-leads.mjs (in build.sh) fails on a page, a part or a sheet that isn't there, and on a thing no scene has.
 */
export const LEADS = {
  moment: [{ thing: 'thought', page: 'we-debrief', part: 'What people remember afterwards', says: 'What people remember afterwards' }],
  beside: [{ thing: 'cloud', page: 'we-debrief', part: 'What you get from each', says: 'In words, or on a recording' }],
  offer: [{ thing: 'camera', page: 'what-is-recorded', part: 'The equipment', says: 'Which camera to use' }],
  onfilm: [{ thing: 'recording', page: 'does-it-work', part: 'What we know so far', says: 'What we know so far', reel: { at: 0, says: 'See a real one' } }],
  desk: [{ thing: 'recording', page: 'the-first-look', part: 'Ruben looks back', says: 'How Ruben looked back' }],
  notes: [{ thing: 'note', page: 'the-first-look', sheet: 'first-look', says: 'Questions for a first look' }],
  peer: [{ thing: 'notion', page: 'other-uses', part: 'Coaching in Melbourne', says: 'Coaching, one to one' }],
  plan: [{ thing: 'board', page: 'what-it-costs', part: 'The hours in Leiden', says: 'The hours it takes' }],
  together: [{ thing: 'recording', page: 'a-session', part: 'Half an hour, from beginning to end', says: 'What happens in that half hour' }],
  packet: [
    { thing: 'group', page: 'two-units', part: 'How they went about it', says: 'Two units that did this' },
    { thing: 'globe', page: 'elsewhere', part: 'Where else it has been done', says: 'Elsewhere in the world', first: true },
    { thing: 'cabinet', page: 'kept-for', part: 'How long, where, and for whom', says: 'Where to keep it' },
  ],
  teach: [{ thing: 'board', page: 'other-uses', part: 'For teaching', says: 'Recordings in teaching' }],
  units: [
    { thing: 'recording', page: 'like-ours', part: 'Which one looks like yours?', says: 'Which one looks like yours?' },
    { thing: 'screen', page: 'like-ours', part: 'Side by side', says: 'The four, side by side' },
  ],
  yours: [
    { thing: 'phone', page: 'what-is-recorded', part: 'On the day', says: 'Recording, on the day itself' },
    { thing: 'camera', page: 'how-to-begin', part: 'Step by step', says: 'How to begin, step by step' },
  ],
  // ── the eight questions, per unit ──
  recorded: [
    { thing: 'camera', page: 'what-is-recorded', part: 'The equipment', says: 'The cameras, compared' },
    { thing: 'monitor', page: 'what-is-recorded', part: 'What the units use', says: 'What each unit uses' },
  ],
  'firstlook:0': [{ thing: 'recording', page: 'the-first-look', part: 'From the recording to the session', says: 'From here to the session' }],
  'firstlook:1': [{ thing: 'recording', page: 'the-first-look', part: 'How the units arrange it', says: 'Who can see it, in each unit' }],
  'firstlook:2': [{ thing: 'recording', page: 'the-first-look', part: 'How the units arrange it', says: 'Who can see it, in each unit' }],
  'firstlook:3': [{ thing: 'recording', page: 'other-uses', part: 'Coaching in Melbourne', says: 'How they coach one to one' }],
  'room:0': [{ thing: 'recording', page: 'the-room', part: 'Who comes, and how often', says: 'Who comes, and how often' }],
  'room:1': [{ thing: 'recording', page: 'the-room', part: 'Who comes, and how often', says: 'Who comes, and how often' }],
  'room:2': [{ thing: 'calendar', page: 'the-room', part: 'Who comes, and how often', says: 'Who comes, and how often' }],
  'room:3': [{ thing: 'recording', page: 'the-room', part: 'What staff in Melbourne said', says: 'What the staff there said' }],
  'staff:0': [
    { thing: 'ticks', page: 'the-staffs-say', part: 'Asking three times, as in Leiden', says: 'Asking three times' },
    { thing: 'blind', page: 'the-staffs-say', part: 'If somebody says no', says: 'If somebody says no' },
  ],
  'staff:1': [{ thing: 'blind', page: 'the-staffs-say', part: 'If somebody says no', says: 'If somebody says no' }],
  'staff:2': [{ thing: 'megaphone', page: 'the-staffs-say', part: 'What people were hesitant about', says: 'What people were hesitant about' }],
  'staff:3': [
    { thing: 'blind', page: 'the-staffs-say', part: 'If somebody says no', says: 'If somebody says no' },
    { thing: 'clipboard', page: 'the-staffs-say', sheet: 'agreement', says: 'An agreement to use' },
  ],
  'family:0': [{ thing: 'clipboard', page: 'the-familys-say', part: 'What a family will want to know', says: 'What a family will want to know' }],
  'family:1': [{ thing: 'clipboard', page: 'the-familys-say', sheet: 'parents', says: 'What you can tell a parent' }],
  'family:2': [
    { thing: 'clipboard', page: 'the-familys-say', sheet: 'parents', says: 'What you can tell a parent' },
    { thing: 'calendar', page: 'the-familys-say', part: 'What the units ask', says: 'What the four units ask' },
  ],
  'family:3': [{ thing: 'suitcase', page: 'other-uses', part: 'Before any other use', says: 'Before it’s used elsewhere' }],
  'kept:0': [{ thing: 'cabinet', page: 'kept-for', part: 'How long, where, and for whom', says: 'Where it’s kept' }],
  'kept:1': [{ thing: 'lock', page: 'kept-for', part: 'To arrange with IT', says: 'What to arrange with IT' }],
  'kept:2': [{ thing: 'calendar', page: 'kept-for', part: 'How long, where, and for whom', says: 'How long, and where' }],
  'kept:3': [{ thing: 'calendar', page: 'kept-for', part: 'How long, where, and for whom', says: 'How long, and where' }],
  'shown:0': [{ thing: 'copy', page: 'the-family-sees-it', part: 'What parents can see in Leiden', says: 'What they can see, and keep' }],
  'shown:1': [{ thing: 'recording', page: 'the-family-sees-it', part: 'To agree on before you offer it', says: 'What to agree on beforehand' }],
  'shown:2': [{ thing: 'recording', page: 'the-family-sees-it', part: 'To agree on before you offer it', says: 'What to agree on beforehand' }],
  'shown:3': [{ thing: 'recording', page: 'the-family-sees-it', part: 'To agree on before you offer it', says: 'What to agree on beforehand' }],
  'changed:0': [
    { thing: 'gloves', page: 'what-changed', part: 'The gloves by the sink', says: 'The gloves by the sink' },
    { thing: 'command', page: 'what-changed', part: 'One command, two meanings', says: 'One command, two meanings' },
    { thing: 'timeout', page: 'what-changed', part: 'How it came to a time-out', says: 'How it came to a time-out' },
  ],
  'changed:1': [{ thing: 'things', page: 'two-units', part: 'Seven differences', says: 'What they found: seven differences' }],
  'changed:2': [{ thing: 'recording', page: 'what-changed', part: 'How a point is followed up', says: 'How a point is followed up' }],
  'changed:3': [{ thing: 'doll', page: 'other-uses', part: 'For teaching', says: 'Recordings in teaching' }],
};

const none = [];
export const leadsAt = (scene, unit = 0) => {
  const [all, own] = [LEADS[scene], LEADS[`${scene}:${unit}`]];
  return all && own ? [...all, ...own] : own || all || none;
};
