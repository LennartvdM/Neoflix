/**
 * sheets.js — what somebody takes along: one page each, to print or to copy. Node-safe, plain data.
 * New wording after the toolbox pages in `from` (docs-content/ itself is never edited). Same voice as places.js, but shorter:
 * somebody is holding this while doing something else.
 * `lines` are things to do or ask; `fill` are gaps the hospital fills in itself, with what to think of.
 */
import { OWN_SHEETS } from './own-sheets.js';
import { UNIT_SHEETS } from './units.js';

export const SHEETS = {
  overview: {
    title: 'The whole of it on one page',
    use: 'What happens and in which order, from telling the team to seeing whether something changed. To hang up, or to bring to a first meeting.',
    parts: [
      { name: '1. Before you record', lines: [
        'Tell the team what it’s for, how consent is asked, where recordings are kept and when they’re deleted.',
        'Choose a procedure, and equipment that is easy to use. Whether to record is up to the people doing it.',
        'Ask the staff who will be in it. Agree beforehand on how families are told or asked.',
      ] },
      { name: '2. When something has been recorded', lines: [
        'Take the recording off the equipment and put it on a protected server.',
        'Find out who is in it, and check that all of them had agreed to be recorded. If not, it isn’t used.',
        'Watch it with them.',
        'Ask each of them whether it can be shown in a session. If one says no, it isn’t.',
        'The chair prepares the session together with them.',
      ] },
      { name: '3. The session', lines: [
        'Make it part of the ordinary work, at a time when both doctors and nurses can come. The people in the recording are invited too.',
        'The chair says what it’s about, and keeps it safe to speak. Everybody keeps to the rules for feedback.',
      ] },
      { name: '4. What comes out of it', lines: [
        'If a protocol or equipment has to change, it goes to the doctors’ staff meeting and to the management of the nursing team. They decide together, and everybody hears about it.',
        'A useful tip goes to everybody, by email, newsletter or poster.',
        'Something to do more often goes into training or teaching material.',
        'A question nobody can answer goes to a researcher or an expert, and what they find comes back to the unit.',
        'Look at the next recordings to see whether it changed. If it didn’t, go round again.',
      ] },
    ],
    note: 'After the guideline that Leiden made for its own unit and published in 2024, in our words. What it says about families is ours: the guideline’s own overview doesn’t mention them.',
    from: ['level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks'],
  },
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
        'We record to learn from how we work. We won’t use a recording for appraisal, assessment or discipline.',
        'A court or an inspectorate may be able to demand a recording. If that happens we tell you first, if we’re allowed to. Nobody else gets it for another purpose.',
        'Taking part is voluntary. We ask before we record, once you’ve seen it, and before a session. You can say no in private, to somebody who isn’t your manager.',
        'You see a recording first if you’re in it. If one of you says no, we don’t show it and we delete it, unless the legal department says it has to be kept. Then it’s locked away, and you know who can open it.',
        'Parents may ask to see a recording of their child, and may have a right to. You know that before you’re recorded.',
        'We don’t repeat who said what in a session. If it turns out that a child was harmed, or could have been, it’s reported in the usual way, and we tell you first.',
      ] },
      { name: 'For us to fill in', fill: [['Who can open a recording', 'names or roles, IT included'], ['When it is deleted', 'a moment that everybody can check'], ['After an incident', 'who decides whether it’s kept, agreed with the legal department'], ['Who to go to', 'to say no in private, or if this agreement isn’t kept'], ['Signed by', 'the head of department, the nurse manager and somebody on behalf of the staff'], ['We look at it again on', 'a date']] },
    ],
    note: 'It builds on the guideline from Leiden and on the old toolbox, but much of it is ours. Have your legal department read it, and ask whether the works council or a union has to agree.',
    from: ['level-1-fundamentals/3.-safe-simple-and-small/3.1-safe', 'level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations', 'level-2-in-action/11.-lets-neoflix/11.2-a-safe-learning-environment'],
  },
  parents: {
    title: 'What you can tell a parent',
    use: 'For whoever is at the bedside. Something to start from, in your own words, and only what is true in your hospital.',
    parts: [
      { name: 'If there’s time beforehand', lines: [
        '“We sometimes record what we do, so that we can look back later at how we worked together. It’s about us, but your child will be in the picture.”',
        '“We use it within our own team, and delete it after [the time you’ve agreed]. If there’s a complaint or an investigation, it may be kept longer and others may see it.”',
        '“If you’d rather not, tell us, and we don’t record. It makes no difference to the care.”',
      ] },
      { name: 'If it has already been recorded', lines: [
        '“We recorded those minutes, and there was no time to tell you. You don’t have to decide anything now.”',
        '“If you say no, we won’t use it to learn from. I’ll find out whether it can be deleted, and let you know.”',
        '“If you want to see it, I’ll ask who can look at it with you.”',
      ] },
      { name: 'What they may ask', fill: [['Did something go wrong?', 'don’t answer this from the recording; ask the doctor to go through with them what happened'], ['Who gets to see it?', 'agree on this beforehand, IT included'], ['Can we have a copy?', 'don’t say no at the bedside; ask your privacy officer, since parents may have a right to it'], ['Can you delete it?', 'agree on who decides, and who they can call']] },
    ],
    note: 'These words are ours, and as far as we know no unit has used them yet. Go through them with your privacy officer, and with a parent.',
    from: ['level-1-fundamentals/3.-safe-simple-and-small/3.1-safe', 'welcome/quick-start/faqs'],
  },
  proposal: {
    title: 'A proposal for your management',
    use: 'For a trial with one procedure. The text is there to be adapted. What’s open is for your own hospital to decide, before the first recording.',
    parts: [
      { name: 'What we want to do', lines: ['We would like to record a procedure, watch the recording with the people who were there, and discuss it in a short session with doctors and nurses. The aim is to learn from how we work. Recordings will not be used to assess anybody.'] },
      { name: 'How it goes', lines: ['Everybody in the team is told about it beforehand, and taking part is voluntary.', 'We ask the staff before recording. If one of them would rather not, we don’t record.', 'We tell parents about it, beforehand where we can. If they’d rather not, we don’t record, or don’t use it.', 'The people in the recording see it first, and decide whether it can be shown.', 'A session takes half an hour, at a time that suits doctors and nurses.', 'What comes out of it is written down, and somebody follows it up.', 'If something goes wrong during a procedure, it is reported in the usual way, whether or not there is a recording.'] },
      { name: 'What it takes, and what is known', lines: ['In Leiden a session takes about eleven hours of staff time: half an hour for some seventeen people, and two to three hours for the chair. Following up what comes out of it is extra.', 'After weekly review had begun there, the guideline was followed more often at resuscitations, 77 instead of 63 percent (Root and others, Frontiers in Pediatrics 2019). Whether patients do better hasn’t been shown.'] },
      { name: 'For us to fill in', fill: [['Procedure', 'one we do often and know well'], ['For how long', 'and when we decide about going on'], ['When we stop', 'for instance if a recording is used for anything else, or if nobody volunteers any more'], ['Who starts', 'names, from more than one profession'], ['Who chairs, and the time for it', 'two to three hours per session in Leiden'], ['Equipment', 'a camera, or a phone that IT has set up for this: locked, nothing to the cloud, and emptied after each transfer']] },
      { name: 'To settle with legal, privacy and IT', fill: [['Patients and families', 'on what legal ground do we record, do we need consent, and what if they can be recognised?'], ['Privacy', 'do we have to assess the risks first? In the EU you probably do (a DPIA)'], ['Where recordings are kept', 'and who can open them'], ['When they are deleted', 'and whether they are part of the medical record'], ['An incident on a recording', 'do we have to keep it?'], ['Other uses', 'teaching and research have rules of their own']] },
    ],
    note: 'After an example that Leiden made for asking permission for a trial, shortened. What that said about consent followed Dutch rules, so here it’s left open, for you to settle.',
    from: ['level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks', 'welcome/quick-start/README'],
  },
  ...OWN_SHEETS, // after a census of what the old toolbox was still needed for (own-sheets.js)
  ...UNIT_SHEETS, // how each of the four units does it (units.js)
};
