// Where a toolbox page used to live → where it lives now.
//
// A page's address is its file path under docs-content/. Until 2026-12
// those paths carried GitBook's typed numbers
// (level-2-in-action/6.-recording-equipment/6.2-mobile-cameras) and sat
// flat under their level, while the course itself (SUMMARY.md) had
// moved on: numbers are counted, not typed, and Record / Reflect /
// Refine are real containers. The files were moved to say what the
// tree says (in-action/record/recording-equipment/mobile-cameras).
//
// Every old address is out in the world — printed QR codes, LinkedIn
// posts, bookmarks, search results — so each one keeps working:
// scripts/build-route-html.mjs writes this table into _redirects as
// 301s, and resolveSlug() in docsIndex.js follows it for links clicked
// inside the app. studio/test/toolbox-addresses.test.mjs checks that
// every row lands on a page that exists.
//
// **Moving or renaming a page's file means adding a row here** (old
// slug → new slug), and pointing any earlier row that led to the old
// slug at the new one, so nothing redirects twice. Rows are never
// removed: an address that was public once stays answered. (Only when a
// page lives there again does its row go.)
//
// Node-safe (the build script imports it): plain data, no imports.
export const MOVED_PAGES = {
  // Level 1 · Fundamentals
  'level-1-fundamentals/level-1-fundamentals':
    'fundamentals',
  'level-1-fundamentals/1.-preproduction':
    'fundamentals/preproduction',
  'level-1-fundamentals/1.-preproduction/1.1-beyond-the-procedure':
    'fundamentals/preproduction/beyond-the-procedure',
  'level-1-fundamentals/1.-preproduction/1.2-use-cases':
    'fundamentals/preproduction/use-cases',
  'level-1-fundamentals/1.-preproduction/1.3-history-of-videorecording-in-healthcare':
    'fundamentals/preproduction/history-of-videorecording-in-healthcare',
  'level-1-fundamentals/1.-preproduction/1.4-unburdening-the-process':
    'fundamentals/preproduction/unburdening-the-process',
  'level-1-fundamentals/2.-planning-your-initiative':
    'fundamentals/planning-your-initiative',
  'level-1-fundamentals/2.-planning-your-initiative/2.1-pioneer-team':
    'fundamentals/planning-your-initiative/pioneer-team',
  'level-1-fundamentals/2.-planning-your-initiative/2.2-gaining-team-buy-in':
    'fundamentals/planning-your-initiative/gaining-team-buy-in',
  'level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks':
    'fundamentals/planning-your-initiative/resources',
  'level-1-fundamentals/3.-safe-simple-and-small':
    'fundamentals/safe-simple-and-small',
  'level-1-fundamentals/3.-safe-simple-and-small/3.1-safe':
    'fundamentals/safe-simple-and-small/safe',
  'level-1-fundamentals/3.-safe-simple-and-small/3.2-simple':
    'fundamentals/safe-simple-and-small/simple',
  'level-1-fundamentals/3.-safe-simple-and-small/3.3-small':
    'fundamentals/safe-simple-and-small/small',
  'level-1-fundamentals/4.-learning-from-success-stories':
    'fundamentals/learning-from-success-stories',
  'level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa':
    'fundamentals/learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa',
  'level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria':
    'fundamentals/learning-from-success-stories/nicu-in-vienna-austria',
  'level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia':
    'fundamentals/learning-from-success-stories/nicu-in-melbourne-australia',
  'level-1-fundamentals/4.-learning-from-success-stories/nicu-in-leiden-the-netherlands':
    'fundamentals/learning-from-success-stories/nicu-in-leiden-the-netherlands',
  'level-1-fundamentals/4.-learning-from-success-stories/4.1-share-your-experience':
    'fundamentals/learning-from-success-stories/share-your-experience',

  // Level 2 · In Action
  'level-2-in-action/level-2-in-action':
    'in-action',
  'level-2-in-action/record':
    'in-action/record',
  'level-2-in-action/5.-preparation-and-consent':
    'in-action/record/preparation-and-consent',
  'level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent':
    'in-action/record/preparation-and-consent/obtain-consent',
  'level-2-in-action/5.-preparation-and-consent/5.2-case-selection':
    'in-action/record/preparation-and-consent/case-selection',
  'level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations':
    'in-action/record/preparation-and-consent/privacy-considerations',
  'level-2-in-action/6.-recording-equipment':
    'in-action/record/recording-equipment',
  'level-2-in-action/6.-recording-equipment/6.1-fixed-cameras':
    'in-action/record/recording-equipment/fixed-cameras',
  'level-2-in-action/6.-recording-equipment/6.2-mobile-cameras':
    'in-action/record/recording-equipment/mobile-cameras',
  'level-2-in-action/6.-recording-equipment/6.3-wearable-cameras':
    'in-action/record/recording-equipment/wearable-cameras',
  'level-2-in-action/6.-recording-equipment/6.4-patient-monitoring-systems':
    'in-action/record/recording-equipment/patient-monitoring-systems',
  'level-2-in-action/6.-recording-equipment/6.5-motion-detecting-cameras':
    'in-action/record/recording-equipment/motion-detecting-cameras',
  'level-2-in-action/7.-creating-footage':
    'in-action/record/creating-footage',
  'level-2-in-action/7.-creating-footage/7.1-steady-footage':
    'in-action/record/creating-footage/steady-footage',
  'level-2-in-action/7.-creating-footage/7.2-clear-audio':
    'in-action/record/creating-footage/clear-audio',
  'level-2-in-action/7.-creating-footage/7.3-lighting':
    'in-action/record/creating-footage/lighting',
  'level-2-in-action/8.-recording-during-the-intervention':
    'in-action/record/recording-during-the-intervention',
  'level-2-in-action/8.-recording-during-the-intervention/8.1-positioning':
    'in-action/record/recording-during-the-intervention/positioning',
  'level-2-in-action/8.-recording-during-the-intervention/8.2-settings':
    'in-action/record/recording-during-the-intervention/settings',
  'level-2-in-action/8.-recording-during-the-intervention/8.3-during-recording':
    'in-action/record/recording-during-the-intervention/during-recording',
  'level-2-in-action/9.-after-the-intervention':
    'in-action/record/after-the-intervention',
  'level-2-in-action/9.-after-the-intervention/9.1-file-transfer-and-backup':
    'in-action/record/after-the-intervention/file-transfer-and-backup',
  'level-2-in-action/9.-after-the-intervention/9.2-simple-video-editing':
    'in-action/record/after-the-intervention/simple-video-editing',
  'level-2-in-action/9.-after-the-intervention/9.3-metadata-and-archiving':
    'in-action/record/after-the-intervention/metadata-and-archiving',
  'level-2-in-action/reflect':
    'in-action/reflect',
  'level-2-in-action/10.-previewing':
    'in-action/reflect/previewing',
  'level-2-in-action/10.-previewing/10.1-questions-to-ask-during-previewing':
    'in-action/reflect/previewing/questions-to-ask-during-previewing',
  'level-2-in-action/11.-lets-neoflix':
    'in-action/reflect/lets-neoflix',
  'level-2-in-action/11.-lets-neoflix/11.1-getting-the-most-out-of-your-neoflix-session':
    'in-action/reflect/lets-neoflix/getting-the-most-out-of-your-neoflix-session',
  'level-2-in-action/11.-lets-neoflix/11.2-a-safe-learning-environment':
    'in-action/reflect/lets-neoflix/a-safe-learning-environment',
  'level-2-in-action/11.-lets-neoflix/11.3-tasks-of-the-chair':
    'in-action/reflect/lets-neoflix/tasks-of-the-chair',
  'level-2-in-action/11.-lets-neoflix/11.4-unlocking-insights':
    'in-action/reflect/lets-neoflix/unlocking-insights',
  'level-2-in-action/refine':
    'in-action/refine',
  'level-2-in-action/12.-improving-care-through-the-neoflix-approach':
    'in-action/refine/improving-care-through-the-neoflix-approach',
  'level-2-in-action/13.1-the-neoflix-approach':
    'in-action/refine/the-neoflix-approach',
  'level-2-in-action/13.1-the-neoflix-approach/13.1-protocol-or-equipment-adjustment':
    'in-action/refine/the-neoflix-approach/protocol-or-equipment-adjustment',
  'level-2-in-action/13.1-the-neoflix-approach/13.2-input-for-research':
    'in-action/refine/the-neoflix-approach/input-for-research',
  'level-2-in-action/13.1-the-neoflix-approach/13.3-learning-from-variety-or-best-practices':
    'in-action/refine/the-neoflix-approach/learning-from-variety-or-best-practices',
  'level-2-in-action/13.1-the-neoflix-approach/13.4-development-of-training-programs-or-educational-material':
    'in-action/refine/the-neoflix-approach/development-of-training-programs-or-educational-material',
  'level-2-in-action/14.-education-and-training':
    'in-action/refine/education-and-training',
  'level-2-in-action/15.-recordings-for-research':
    'in-action/refine/recordings-for-research',
  'level-2-in-action/16.-tool-for-implementing-new-practices':
    'in-action/refine/tool-for-implementing-new-practices',

  // Level 3 · Growth
  'level-3-growth/level-3-growth':
    'growth',
  'level-3-growth/17.-continuous-improvement':
    'growth/continuous-improvement',
  'level-3-growth/18.-expanding-your-video-program':
    'growth/expanding-your-video-program',
  'level-3-growth/18.-expanding-your-video-program/18.1-revolutionize-reflection-in-medical-care-join-the-network':
    'growth/expanding-your-video-program/join-the-network',
};

export default MOVED_PAGES;
