// Map from the old `PascalDashCase` slugs used in legacy toolbox links
// (routes like /toolbox/Beyond-The-Procedure) to today's path-based
// slugs, which mirror docs-content/ (fundamentals/preproduction/beyond-the-procedure).
// The values are always a page's CURRENT address: when a file moves,
// the row here moves with it (movedPages.js keeps the address in
// between alive), so no old link is redirected twice.
//
// toolboxPages.js carries the same 89 rows as GitBook URLs; if a slug
// is added or corrected here, correct it there too (renderMarkdown's
// legacy-URL rewriting reads that file).
const legacySlugMap = {
  // Welcome
  'Welcome': '',
  'Who-Is-This-For': 'welcome/who-is-this-for',
  'Quick-Start': 'welcome/quick-start',
  'FAQs': 'welcome/quick-start/faqs',
  'Neoflix': 'welcome/neoflix',
  'Every-Clinical-Encounter': 'welcome/neoflix/make-every-clinical-encounter-a-learning-opportunity',
  'Success-Story': 'welcome/neoflix/streamlining-neonatal-care-a-success-story',
  'How-It-Works': 'welcome/neoflix/how-it-works',

  // Level 1: Fundamentals
  'Level-1-Fundamentals': 'fundamentals',
  'Preproduction': 'fundamentals/preproduction',
  'Beyond-The-Procedure': 'fundamentals/preproduction/beyond-the-procedure',
  'Use-Cases': 'fundamentals/preproduction/use-cases',
  'History-Of-Video': 'fundamentals/preproduction/history-of-videorecording-in-healthcare',
  'Unburdening-The-Process': 'fundamentals/preproduction/unburdening-the-process',
  'Planning-Your-Initiative': 'fundamentals/planning-your-initiative',
  'Pioneer-Team': 'fundamentals/planning-your-initiative/pioneer-team',
  'Gaining-Team-Buy-In': 'fundamentals/planning-your-initiative/gaining-team-buy-in',
  'Resources': 'fundamentals/planning-your-initiative/resources',
  'Safe-Simple-Small': 'fundamentals/safe-simple-and-small',
  'Safe': 'fundamentals/safe-simple-and-small/safe',
  'Simple': 'fundamentals/safe-simple-and-small/simple',
  'Small': 'fundamentals/safe-simple-and-small/small',
  'Learning-From-Success-Stories': 'fundamentals/learning-from-success-stories',
  'NICU-Philadelphia': 'fundamentals/learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa',
  'NICU-Vienna': 'fundamentals/learning-from-success-stories/nicu-in-vienna-austria',
  'NICU-Melbourne': 'fundamentals/learning-from-success-stories/nicu-in-melbourne-australia',
  'NICU-Leiden': 'fundamentals/learning-from-success-stories/nicu-in-leiden-the-netherlands',
  'Share-Your-Experience': 'fundamentals/learning-from-success-stories/share-your-experience',

  // Level 2: In Action
  'Level-2-In-Action': 'in-action',
  'Record': 'in-action/record',
  'Preparation-And-Consent': 'in-action/record/preparation-and-consent',
  'Obtain-Consent': 'in-action/record/preparation-and-consent/obtain-consent',
  'Case-Selection': 'in-action/record/preparation-and-consent/case-selection',
  'Privacy-Considerations': 'in-action/record/preparation-and-consent/privacy-considerations',
  'Recording-Equipment': 'in-action/record/recording-equipment',
  'Fixed-Cameras': 'in-action/record/recording-equipment/fixed-cameras',
  'Mobile-Cameras': 'in-action/record/recording-equipment/mobile-cameras',
  'Wearable-Cameras': 'in-action/record/recording-equipment/wearable-cameras',
  'Patient-Monitoring-Systems': 'in-action/record/recording-equipment/patient-monitoring-systems',
  'Motion-Detecting-Cameras': 'in-action/record/recording-equipment/motion-detecting-cameras',
  'Creating-Footage': 'in-action/record/creating-footage',
  'Steady-Footage': 'in-action/record/creating-footage/steady-footage',
  'Clear-Audio': 'in-action/record/creating-footage/clear-audio',
  'Lighting': 'in-action/record/creating-footage/lighting',
  'Recording-During-Intervention': 'in-action/record/recording-during-the-intervention',
  'Positioning': 'in-action/record/recording-during-the-intervention/positioning',
  'Settings': 'in-action/record/recording-during-the-intervention/settings',
  'During-Recording': 'in-action/record/recording-during-the-intervention/during-recording',
  'After-The-Intervention': 'in-action/record/after-the-intervention',
  'File-Transfer-And-Backup': 'in-action/record/after-the-intervention/file-transfer-and-backup',
  'Simple-Video-Editing': 'in-action/record/after-the-intervention/simple-video-editing',
  'Metadata-And-Archiving': 'in-action/record/after-the-intervention/metadata-and-archiving',
  'Reflect': 'in-action/reflect',
  'Previewing': 'in-action/reflect/previewing',
  'Questions-During-Previewing': 'in-action/reflect/previewing/questions-to-ask-during-previewing',
  'Lets-Neoflix': 'in-action/reflect/lets-neoflix',
  'Getting-The-Most-Out': 'in-action/reflect/lets-neoflix/getting-the-most-out-of-your-neoflix-session',
  'Safe-Learning-Environment': 'in-action/reflect/lets-neoflix/a-safe-learning-environment',
  'Tasks-Of-The-Chair': 'in-action/reflect/lets-neoflix/tasks-of-the-chair',
  'Unlocking-Insights': 'in-action/reflect/lets-neoflix/unlocking-insights',
  'Refine': 'in-action/refine',
  'Improving-Care': 'in-action/refine/improving-care-through-the-neoflix-approach',
  'Neoflix-Approach': 'in-action/refine/the-neoflix-approach',
  'Protocol-Or-Equipment-Adjustment': 'in-action/refine/the-neoflix-approach/protocol-or-equipment-adjustment',
  'Input-For-Research': 'in-action/refine/the-neoflix-approach/input-for-research',
  'Learning-From-Variety': 'in-action/refine/the-neoflix-approach/learning-from-variety-or-best-practices',
  'Training-Programs': 'in-action/refine/the-neoflix-approach/development-of-training-programs-or-educational-material',
  'Education-And-Training': 'in-action/refine/education-and-training',
  'Recordings-For-Research': 'in-action/refine/recordings-for-research',
  'Implementing-New-Practices': 'in-action/refine/tool-for-implementing-new-practices',

  // Level 3: Growth
  'Level-3-Growth': 'growth',
  'Continuous-Improvement': 'growth/continuous-improvement',
  'Expanding-Your-Video-Program': 'growth/expanding-your-video-program',
  'Join-The-Network': 'growth/expanding-your-video-program/join-the-network',
};

// Accept lowercase lookups for case-insensitive resolveSlug()
const ci = {};
for (const [k, v] of Object.entries(legacySlugMap)) ci[k.toLowerCase()] = v;
Object.assign(legacySlugMap, ci);

export default legacySlugMap;
