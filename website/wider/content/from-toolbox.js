/**
 * from-toolbox.js — for every page of the published toolbox: where its question is answered now. The old page stays as it is, at its own
 * address (docs-content/ is a mirror); it only gets a line that leads here. smoke-check.mjs fails when a page is missing.
 *
 * `null`: nothing here takes its place, and the page says nothing about it. (The units' own pages were that until each had its sheet, units.js.)
 * '' is the contents: a page that was itself a heading, or an introduction.
 */
const F = 'level-1-fundamentals/';
const A = 'level-2-in-action/';
const of = (to, pages) => Object.fromEntries(pages.map((p) => [p, to]));

export const NOW = {
  ...of('', ['', 'welcome/who-is-this-for', 'welcome/neoflix', 'welcome/neoflix/how-it-works', `${F}level-1-fundamentals`, `${A}level-2-in-action`, `${A}record`, `${A}reflect`, `${A}refine`, 'level-3-growth/level-3-growth']),
  ...of('advice-from-leiden', ['welcome/quick-start/faqs']),
  ...of('how-to-begin', ['welcome/quick-start', `${F}1.-preproduction`, `${F}2.-planning-your-initiative`, `${F}2.-planning-your-initiative/2.1-pioneer-team`, `${F}2.-planning-your-initiative/2.3-tips-and-tricks`, `${F}3.-safe-simple-and-small`, `${F}4.-learning-from-success-stories/4.1-share-your-experience`]),
  ...of('to-keep-going', ['level-3-growth/17.-continuous-improvement']),
  ...of('other-uses', [`${F}1.-preproduction/1.2-use-cases`, `${A}13.1-the-neoflix-approach/13.2-input-for-research`, `${A}14.-education-and-training`, `${A}15.-recordings-for-research`, `${A}16.-tool-for-implementing-new-practices`]),
  ...of('like-ours', [`${F}4.-learning-from-success-stories`]),
  ...of('we-debrief', ['welcome/neoflix/make-every-clinical-encounter-a-learning-opportunity']),
  ...of('does-it-work', [`${F}1.-preproduction/1.4-unburdening-the-process`]),
  ...of('a-mistake', [`${F}1.-preproduction/1.1-beyond-the-procedure`, `${A}8.-recording-during-the-intervention/8.3-during-recording`]),
  ...of('elsewhere', [`${F}1.-preproduction/1.3-history-of-videorecording-in-healthcare`]),
  ...of('what-is-recorded', [`${F}3.-safe-simple-and-small/3.3-small`, `${A}6.-recording-equipment`, ...['6.1-fixed-cameras', '6.2-mobile-cameras', '6.3-wearable-cameras', '6.4-patient-monitoring-systems', '6.5-motion-detecting-cameras'].map((p) => `${A}6.-recording-equipment/${p}`), `${A}7.-creating-footage`, ...['7.1-steady-footage', '7.2-clear-audio', '7.3-lighting'].map((p) => `${A}7.-creating-footage/${p}`), `${A}8.-recording-during-the-intervention`, `${A}8.-recording-during-the-intervention/8.1-positioning`, `${A}8.-recording-during-the-intervention/8.2-settings`]),
  ...of('the-first-look', [`${A}10.-previewing`, `${A}10.-previewing/10.1-questions-to-ask-during-previewing`]),
  ...of('the-room', ['welcome/neoflix/streamlining-neonatal-care-a-success-story', `${A}5.-preparation-and-consent/5.2-case-selection`, `${A}11.-lets-neoflix`, ...['11.1-getting-the-most-out-of-your-neoflix-session', '11.2-a-safe-learning-environment', '11.3-tasks-of-the-chair', '11.4-unlocking-insights'].map((p) => `${A}11.-lets-neoflix/${p}`)]),
  ...of('the-staffs-say', [`${F}2.-planning-your-initiative/2.2-gaining-team-buy-in`, `${F}3.-safe-simple-and-small/3.1-safe`, `${A}5.-preparation-and-consent`, `${A}5.-preparation-and-consent/5.1-obtain-consent`, `${A}5.-preparation-and-consent/5.3-privacy-considerations`]),
  ...of('kept-for', [`${F}3.-safe-simple-and-small/3.2-simple`, `${A}9.-after-the-intervention`, ...['9.1-file-transfer-and-backup', '9.2-simple-video-editing', '9.3-metadata-and-archiving'].map((p) => `${A}9.-after-the-intervention/${p}`)]),
  ...of('what-changed', [`${A}12.-improving-care-through-the-neoflix-approach`, `${A}13.1-the-neoflix-approach`, ...['13.1-protocol-or-equipment-adjustment', '13.3-learning-from-variety-or-best-practices', '13.4-development-of-training-programs-or-educational-material'].map((p) => `${A}13.1-the-neoflix-approach/${p}`)]),
  ...of('two-units', ['level-3-growth/18.-expanding-your-video-program', 'level-3-growth/18.-expanding-your-video-program/18.1-revolutionize-reflection-in-medical-care-join-the-network']),
  ...of('like-ours', ['nicu-in-philadelphia-pennsylvania-usa', 'nicu-in-vienna-austria', 'nicu-in-melbourne-australia', 'nicu-in-leiden-the-netherlands'].map((p) => `${F}4.-learning-from-success-stories/${p}`)),
};
