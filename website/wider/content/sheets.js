/**
 * sheets.js — what somebody takes along: one page each, to print or to copy. Node-safe, plain data.
 * New wording after the toolbox pages in `from` (docs-content/ itself is never edited). Same voice as places.js, but shorter:
 * somebody is holding this while doing something else.
 * `lines` are things to do or ask; `fill` are gaps the hospital fills in itself, with what to think of.
 */
export const SHEETS = {
  'first-look': {
    title: 'Questions for a first look',
    use: 'For the chair, with the people in the recording. Watch it once without stopping, then go through these. You don’t need all of them.',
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
      { name: 'Beforehand', lines: ['Watch the recording with the people in it, and ask for their agreement.', 'Choose the fragments: fifteen minutes at most, so that half the time is left to talk.', 'Decide whether you want to focus on something, or leave it open.', 'Make sure the people in the recording can be there.', 'Send the invitation in time, to doctors and nurses both.'] },
      { name: 'Opening', lines: ['Say what it is for: learning from how we work. It isn’t an assessment.', 'Go through the three rules: be specific, describe without judging, talk about what was done and not about the person.', 'Thank the people who let themselves be recorded.', 'Describe the situation in a few sentences, or let them do it.'] },
      { name: 'During', lines: ['Begin with what went well.', 'Ask people who haven’t spoken yet what they saw.', 'If a remark gets personal, step in straight away and ask for it to be put as an observation or a question.'] },
      { name: 'The last five minutes', lines: ['Sum up what was said.', 'Ask what we can conclude from this.', 'Agree on who takes each point further.', 'Ask everybody to fill in the questions afterwards, before they leave.'] },
    ],
    note: 'If you remember one thing: people should be willing to come back, and to be recorded again.',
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
    note: 'Compare what people say they learned with what you thought the session was about. A low score on the first question deserves attention even if it comes from one person.',
    from: ['level-2-in-action/11.-lets-neoflix/11.4-unlocking-insights'],
  },
  proposal: {
    title: 'A proposal for your management',
    use: 'For a trial with one procedure. The text can go in as it is; what is left open is for your own hospital to decide, and it is better to settle that now than after the first recording.',
    parts: [
      { name: 'What we want to do', lines: ['We would like to record a procedure, watch the recording with the people who were there, and discuss it in a short session with doctors and nurses. The aim is to learn from how we work. Recordings will not be used to assess anybody.'] },
      { name: 'How it goes', lines: ['Everybody in the team is told about it beforehand, and taking part is voluntary.', 'We ask before recording. If somebody would rather not, we don’t record.', 'The people in the recording see it first, and decide whether it can be shown.', 'A session takes half an hour, at a time that suits doctors and nurses.', 'What comes out of it is written down, and somebody follows it up.', 'If something goes wrong during a procedure, it is reported in the usual way, whether or not there is a recording.'] },
      { name: 'For us to fill in', fill: [['Procedure', 'one we do often and know well'], ['For how long', 'and when we decide about going on'], ['Who starts', 'names, from more than one profession'], ['Who chairs, and the time for it', 'two to three hours per session in Leiden'], ['Equipment', 'a phone or camera that belongs to the ward']] },
      { name: 'To settle with legal, privacy and IT', fill: [['Patients and families', 'do we need their consent for quality improvement, and what if they can be recognised?'], ['Where recordings are kept', 'and who can open them'], ['When they are deleted', 'and whether they are part of the medical record'], ['An incident on a recording', 'do we have to keep it?'], ['Other uses', 'teaching and research have rules of their own']] },
    ],
    note: 'The toolbox has a longer example. Dutch rules are behind some of what it says about consent, so don’t copy that part without checking.',
    from: ['level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks', 'welcome/quick-start/README'],
  },
};
