/**
 * tools.js — what there is to use, by the moment somebody needs it: the toolbox, as a way into the pages (the owner, 2026-12-27: "we may need a
 * new toolbox"). Plain data, node-safe. Nothing is told here: every line is a part of a page (its `name` in more.js) or a sheet (sheets.js), and leads there.
 * `as`: what it is called here, where its own name only says something on its page. scripts/wider-more.mjs checks that each is there.
 */
export const TOOLS = [
  {
    name: 'Before you begin',
    of: [
      { sheet: 'overview' },
      { sheet: 'proposal' },
      { page: 'how-to-begin', part: 'If you’re the only one so far' },
      { page: 'to-decide', part: 'What there is to decide' },
      { page: 'how-to-begin', part: 'Who you need' },
      { sheet: 'team' },
      { sheet: 'agreement' },
      { page: 'the-familys-say', part: 'What a family will want to know' },
      { page: 'a-mistake', part: 'To ask your legal department', as: 'What to ask your legal department' },
      { page: 'kept-for', part: 'To arrange with IT', as: 'What to arrange with IT' },
      { page: 'what-it-costs', part: 'What to put in a budget' },
      { page: 'elsewhere', part: 'In your own department', as: 'Trying it out without a patient' },
    ],
  },
  {
    name: 'To record',
    of: [
      { page: 'what-is-recorded', part: 'The equipment', as: 'The equipment compared' },
      { page: 'what-is-recorded', part: 'On the day', as: 'Recording, step by step' },
      { page: 'what-is-recorded', part: 'Settings', as: 'Camera settings' },
      { page: 'the-staffs-say', part: 'Asking three times, as in Leiden', as: 'Asking staff for consent, three times' },
      { page: 'the-staffs-say', part: 'If somebody says no' },
      { sheet: 'parents' },
      { page: 'being-recorded', part: 'What you could ask first', as: 'What to ask if you’re going to be recorded' },
    ],
  },
  {
    name: 'For a session',
    of: [
      { page: 'a-session', part: 'If your first one is this week', as: 'What has to be there for a first session' },
      { sheet: 'first-look' },
      { page: 'the-first-look', part: 'From the recording to the session' },
      { page: 'the-first-look', part: 'Which recording to show' },
      { page: 'the-first-look', part: 'Cutting and blurring', as: 'Cutting and blurring a recording' },
      { sheet: 'chair' },
      { page: 'the-room', part: 'When somebody is worried', as: 'When a remark gets personal, an example' },
      { page: 'a-mistake', part: 'If it ended badly', as: 'When a resuscitation ended badly' },
      { sheet: 'afterwards' },
    ],
  },
  {
    name: 'Afterwards',
    of: [
      { sheet: 'points' },
      { page: 'what-changed', part: 'How a point is followed up' },
      { page: 'to-keep-going', part: 'Once in a while, together', as: 'How are we doing? Questions for once in a while' },
      { page: 'to-keep-going', part: 'When there’s less room for it', as: 'What to do when there’s less time for it' },
      { page: 'to-keep-going', part: 'What you could keep count of' },
      { page: 'what-changed', part: 'When once wasn’t enough', as: 'What to try when a tip didn’t help' },
      { page: 'other-uses', part: 'Introducing something new' },
      { page: 'other-uses', part: 'Before any other use', as: 'Before you use a recording for something else' },
      { page: 'two-units', part: 'How they went about it', as: 'Watching together with another unit, step by step' },
    ],
  },
  {
    name: 'To look something up',
    of: [
      { page: 'like-ours', part: 'Which one looks like yours?', as: 'Which of the four units looks like yours' },
      { page: 'like-ours', part: 'Side by side', as: 'The four units side by side' },
      { sheet: 'leiden' },
      { sheet: 'vienna' },
      { sheet: 'philadelphia' },
      { sheet: 'melbourne' },
      { page: 'like-ours', part: 'If you write to one of them', as: 'What to ask one of the four units' },
      { page: 'does-it-work', part: 'What the studies found' },
      { page: 'what-it-costs', part: 'The hours in Leiden' },
      { page: 'kept-for', part: 'How long, where, and for whom', as: 'How long each unit keeps recordings' },
      { page: 'the-familys-say', part: 'What the units ask', as: 'When to ask a family for consent' },
      { page: 'two-units', part: 'Seven differences', as: 'Seven differences between Leiden and Vienna' },
    ],
  },
];
