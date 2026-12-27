/**
 * sheets.js — what somebody takes along: one page each, to print or to copy. Node-safe, plain data.
 * New wording after the toolbox pages in `from` (docs-content/ itself is never edited). Same voice as places.js, but shorter:
 * somebody is holding this while doing something else.
 * `lines` are things to do or ask; `fill` are gaps the hospital fills in itself, with what to think of.
 */
export const SHEETS = {
  'first-look': {
    title: 'Questions for a first look',
    use: 'For the chair, with the people in the recording. Watch it once without stopping first. You won’t need all of these.',
    parts: [
      { name: 'While you watch', lines: ['What stands out to you?', 'What went well?', 'Is there anything you hadn’t noticed at the time?'] },
      { name: 'What the camera missed', lines: ['What was going on that we can’t see here? How busy was it, what time of day, who had just left?'] },
      { name: 'Looking ahead', lines: ['Is there something you would do differently, or would like to try?', 'What would you like to ask your colleagues about this?', 'Which part should we show?'] },
      { name: 'Before you get up', lines: ['Is it all right with you if we show this in a session? You can still change your mind.', 'Can you be there yourself?'] },
    ],
    note: 'Ask everybody who is in the recording, also those who only walk through it. If one of them says no, it isn’t shown.',
    from: ['level-2-in-action/10.-previewing/10.1-questions-to-ask-during-previewing', 'level-2-in-action/11.-lets-neoflix/11.3-tasks-of-the-chair'],
  },
  chair: {
    title: 'For the chair',
    ticks: true, // things to do, one after another; the others are to ask or to read
    use: 'A session of half an hour, from the week before to the last five minutes.',
    parts: [
      { name: 'Beforehand', lines: ['Watch the recording with the people in it, and ask for their agreement.', 'Choose the fragments: about fifteen minutes altogether, so that half the time is left to talk.', 'Decide whether you want to focus on something, or leave it open.', 'Make sure the people in the recording can be there.', 'Send the invitation in time, to doctors and nurses both.'] },
      { name: 'Opening', lines: ['Say what it is for: learning from how we work. It isn’t an assessment.', 'Go through the three rules: be specific, describe without judging, talk about what was done and not about the person.', 'Thank the people who let themselves be recorded.', 'Describe the situation in a few sentences, or let them do it.'] },
      { name: 'During', lines: ['Begin with what went well.', 'Ask people who haven’t spoken yet what they saw.', 'If a remark gets personal, step in straight away and ask for it to be put as an observation or a question.'] },
      { name: 'The last five minutes', lines: ['Sum up what was said.', 'Ask what we can conclude from this.', 'Agree on who takes each point further.', 'Ask everybody to fill in the questions afterwards, before they leave.'] },
    ],
    note: 'Ask afterwards whether they’d do it again.',
    from: ['level-2-in-action/11.-lets-neoflix/11.3-tasks-of-the-chair', 'level-2-in-action/11.-lets-neoflix/11.2-a-safe-learning-environment', 'level-2-in-action/11.-lets-neoflix/11.1-getting-the-most-out-of-your-neoflix-session'],
  },
  afterwards: {
    title: 'The questions afterwards',
    use: 'Anonymous, and filled in on the spot. Leiden shows a QR code at the end and takes a moment for it.',
    parts: [
      { name: 'Who you are', lines: ['Nurse, doctor, or something else?'] },
      { name: 'From 1 (not at all) to 5 (completely)', lines: ['I felt safe enough to say what I thought.', 'I had enough opportunity to speak.', 'We kept to the rules for feedback.'] },
      { name: 'In your own words', lines: ['What did you learn from this session?', 'What went well, and what could be better?', 'What would you like to see next time?'] },
    ],
    note: 'Compare what people say they learned with what you thought the session was about. If anybody gives a low score on safety, bring it up with the group before the next session.',
    from: ['level-2-in-action/11.-lets-neoflix/11.4-unlocking-insights'],
  },
  agreement: {
    title: 'An agreement with the staff',
    use: 'To agree on before the first recording, and to be signed by whoever is in charge of the unit. Change what doesn’t fit.',
    parts: [
      { name: 'What we agree', lines: [
        'We record to learn from how we work. A recording isn’t used for appraisal, for assessment or in a disciplinary matter.',
        'If somebody asks for a recording for another purpose, they don’t get it, unless the law obliges us to give it.',
        'Taking part is voluntary. We ask before we record, and again before anything is shown.',
        'The people in a recording see it first. If one of them says no, it isn’t used, and that has no consequences for anybody.',
        'What is said in a session stays there. What we learn from it is passed on without names.',
        'If something goes wrong during a procedure, it’s reported in the usual way, whether or not there is a recording.',
      ] },
      { name: 'For us to fill in', fill: [['Who can open a recording', 'names or roles'], ['When it is deleted', 'a moment that everybody can check'], ['What happens to it after an incident', 'agreed with the legal department'], ['Who to go to', 'if this agreement isn’t kept, and not the chair'], ['Signed by', 'the head of department and the nurse manager'], ['We look at it again on', 'a date']] },
    ],
    note: 'Most of this follows the guideline from Leiden and the toolbox. What is said about other purposes, and about who to go to, is our addition. Have your legal department read it.',
    from: ['level-1-fundamentals/3.-safe-simple-and-small/3.1-safe', 'level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations', 'level-2-in-action/11.-lets-neoflix/11.2-a-safe-learning-environment'],
  },
  parents: {
    title: 'What you can tell a parent',
    use: 'For whoever is at the bedside. Something to start from, in your own words, and only what is true in your hospital.',
    parts: [
      { name: 'If there’s time beforehand', lines: [
        '“We sometimes record what we do, so that we can look back later at how we worked together. It’s about us, but your child will be in the picture.”',
        '“Only people from our own team see it, and we don’t keep it longer than we’ve agreed.”',
        '“If you’d rather not, tell us. It makes no difference to the care.”',
      ] },
      { name: 'If it has already been recorded', lines: [
        '“It went too fast to ask you first. There’s a recording of those minutes, and we’d like to learn from it. Is that all right with you?”',
        '“If you want to see it, one of us can look at it with you.”',
      ] },
      { name: 'What they may ask, for you to agree on', fill: [['Did something go wrong?', 'we also record when everything goes as usual; if something had gone wrong, the doctor would tell them, recording or not'], ['Who gets to see it?', 'the team, and who else?'], ['Can we have a copy?', 'in Leiden they can, of the recordings that only show hands'], ['Can you delete it?', 'who decides, and who do they call?']] },
    ],
    note: 'These words are ours, and as far as we know no unit has used them yet. Show them to your privacy officer, and to a parent.',
    from: ['level-1-fundamentals/3.-safe-simple-and-small/3.1-safe', 'welcome/quick-start/faqs'],
  },
  proposal: {
    title: 'A proposal for your management',
    use: 'For a trial with one procedure. Use the text as it is. What’s open is for your own hospital to decide, before the first recording.',
    parts: [
      { name: 'What we want to do', lines: ['We would like to record a procedure, watch the recording with the people who were there, and discuss it in a short session with doctors and nurses. The aim is to learn from how we work. Recordings will not be used to assess anybody.'] },
      { name: 'How it goes', lines: ['Everybody in the team is told about it beforehand, and taking part is voluntary.', 'We ask before recording. If somebody would rather not, we don’t record.', 'The people in the recording see it first, and decide whether it can be shown.', 'A session takes half an hour, at a time that suits doctors and nurses.', 'What comes out of it is written down, and somebody follows it up.', 'If something goes wrong during a procedure, it is reported in the usual way, whether or not there is a recording.'] },
      { name: 'What it takes, and what is known', lines: ['In Leiden a session takes at least eleven hours of staff time: half an hour for some seventeen people, and two to three hours for the chair. Following up what comes out of it is extra.', 'After weekly review had begun there, the guideline was followed more often at resuscitations, 77 instead of 63 percent (Root and others, Frontiers in Pediatrics 2019). Whether patients do better hasn’t been shown.'] },
      { name: 'For us to fill in', fill: [['Procedure', 'one we do often and know well'], ['For how long', 'and when we decide about going on'], ['When we stop', 'for instance if a recording is used for anything else, or if nobody volunteers any more'], ['Who starts', 'names, from more than one profession'], ['Who chairs, and the time for it', 'two to three hours per session in Leiden'], ['Equipment', 'a phone or camera that belongs to the ward']] },
      { name: 'To settle with legal, privacy and IT', fill: [['Patients and families', 'do we need their consent for quality improvement, and what if they can be recognised?'], ['Where recordings are kept', 'and who can open them'], ['When they are deleted', 'and whether they are part of the medical record'], ['An incident on a recording', 'do we have to keep it?'], ['Other uses', 'teaching and research have rules of their own']] },
    ],
    note: 'The toolbox has a longer example. Dutch rules are behind some of what it says about consent, so don’t copy that part without checking.',
    from: ['level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks', 'welcome/quick-start/README'],
  },
};
