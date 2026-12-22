/**
 * session/content.js — the words of /session, where the chair of a video
 * review session prepares it. The page is off until PARTS.session is on
 * (site.parts.js).
 *
 * What it asks and advises is what the toolbox says, brought together: the
 * consents (Obtain Consent), the questions (Questions to ask during
 * previewing), the rules, the programme and the 15 minutes of video (Tasks of
 * the chair), the form (Unlocking Insights) and what happens with what came
 * up (The Neoflix approach, and the guideline in doi 10.1136/bmjoq-2023-002588).
 * Change it there too when it changes here. How the programme's half hour is
 * divided is ours: the toolbox only gives the whole and the last five minutes.
 *
 * The Studio edits these lists by name (site.pages.js). `id`s are kept in the
 * files people save, so they stay what they are.
 */
export const SESSION_PAGE = {
  heading: 'Prepare a session',
  lede: 'For whoever chairs the next video review. Fill in what you know, print what you need on the day, and take what is still open to the next session.',
  private:
    'What you fill in stays in this tab until you close it. It isn’t sent anywhere. To keep it, save it to a file, in a place your hospital allows. Leave out anything that points to a patient.',
  invitation:
    'Hello everyone,\n\nOn {date} at {time} we’ll watch and discuss a recording: {what}. You’ll find us here: {place}. It takes half an hour.\n\nThe people in the recording have agreed to this. We watch to learn from each other, not to judge. Everyone involved in the care is welcome, whatever your role.',
};

/** The page's parts, in order. Their order and ids are fixed in SessionPage.jsx. */
export const SESSION_STEPS = [
  { id: 'session', title: 'The session', text: 'Choose a time when both nurses and doctors can come, and keep it to half an hour.' },
  { id: 'consent', title: 'Consent', text: 'If anyone says no, at any moment, the recording isn’t used. Then you choose another one.' },
  { id: 'preview', title: 'Watch it first with the people in it', text: 'They know what the camera didn’t see. Your notes aren’t printed unless you ask for it below.' },
  { id: 'fragments', title: 'What you’ll show', text: 'Choose short pieces, 15 minutes in all at most, so there is time to talk.' },
  { id: 'programme', title: 'On the day', text: 'This is on the printed sheet, with the feedback rules.' },
  { id: 'found', title: 'What came up', text: 'Fill this in together at the end, or write it on the printed sheet. Each point gets someone who takes it further, and a session where you look at it again.' },
];

export const SESSION_CONSENT = [
  { id: 'recorded', text: 'Everyone in the recording agreed to being recorded.' },
  { id: 'watched', text: 'Everyone in the recording has been able to watch it back, and still agrees.' },
  { id: 'shown', text: 'Everyone in the recording agrees that it is shown in this session.' },
  { id: 'patient', text: 'What our hospital asks for the patient or family has been arranged.' },
];

export const SESSION_QUESTIONS = [
  { id: 'first', text: 'What stands out to you when you watch it?' },
  { id: 'well', text: 'What went particularly well?' },
  { id: 'other', text: 'Is there anything you would do differently?' },
  { id: 'new', text: 'Do you see something you didn’t notice at the time?' },
  { id: 'unseen', text: 'What isn’t in the picture, but did matter?' },
  { id: 'ask', text: 'What would you like to ask your colleagues?' },
];

export const SESSION_RULES = [
  { id: 'specific', text: 'Be specific and to the point.' },
  { id: 'behaviour', text: 'Talk about what someone does, not about who they are.' },
  { id: 'judge', text: 'Describe what you see without judging it.' },
];

export const SESSION_PROGRAMME = [
  { id: 'open', title: 'Welcome', minutes: 5, text: 'Thank the people in the recording. Say that this is about learning, not about perfection. Read the feedback rules aloud.' },
  { id: 'watch', title: 'Watch and discuss', minutes: 20, text: 'Let the people in the recording go first. Ask who hasn’t spoken yet. Step in when a rule is broken.' },
  { id: 'close', title: 'Close', minutes: 5, text: 'Sum up what was said. Ask: what can we conclude from this session? Hand out the feedback form.' },
];

export const SESSION_KINDS = [
  { id: 'protocol', title: 'Protocol or equipment', text: 'Bring it to the staff meeting. Decide together, then tell everyone.' },
  { id: 'tips', title: 'Tip or good example', text: 'Share it by e-mail, in the newsletter or on a poster.' },
  { id: 'training', title: 'Training', text: 'Make it part of a training or of teaching material.' },
  { id: 'research', title: 'Question for research', text: 'Ask a researcher or an expert, and share the answer with the team.' },
];

/** kind: 'scale' (1 to 5), 'role' (nurse, doctor, other) or 'open' (room to write). */
export const SESSION_FEEDBACK = [
  { id: 'role', kind: 'role', text: 'What is your position in the team?' },
  { id: 'learned', kind: 'open', text: 'What did you learn from this session?' },
  { id: 'safe', kind: 'scale', text: 'I felt safe enough to give my opinion.' },
  { id: 'speak', kind: 'scale', text: 'I had enough opportunity to speak.' },
  { id: 'rules', kind: 'scale', text: 'The feedback rules were used well enough.' },
  { id: 'next', kind: 'open', text: 'What went well, and what could be better next time?' },
];
