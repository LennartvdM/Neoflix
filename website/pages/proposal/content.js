/**
 * /proposal — every word of the form with which a unit asks its hospital for
 * permission to start, and of the proposal that comes out of it.
 *
 * What other units do is what the toolbox says about them (Learning from
 * success stories; Philadelphia is two hospitals there). The questions are
 * its Safe, Simple & Small and its sample protocol (Resources). The figures
 * are in doi 10.1136/bmjoq-2023-002588. Change it there too when it changes
 * here.
 *
 * Nothing in here says what the law is: that differs per country, and it is
 * the hospital's own privacy officer who says it. Keep it that way.
 *
 * The Studio edits these lists by name (site.pages.js). `id`s are kept in the
 * files people save, so they stay what they are.
 */
export const PROPOSAL_PAGE = {
  heading: 'Ask for permission to start',
  lede: 'Your hospital will want to know what you record, who sees it and when it is deleted. Answer what you can. What you leave empty comes on the proposal as something to decide together.',
  private:
    'What you fill in stays in this tab until you close it. It isn’t sent anywhere. To keep it, save it to a file. This is a way to prepare the conversation, not legal advice: the rules differ per country and per hospital.',
};

/** The proposal's first page. `about` and `evidence` are printed as they are. */
export const PROPOSAL_TEXT = {
  about:
    'We would like to record care on our unit and watch it back together, to learn from what goes well and from the differences between us. It isn’t meant to judge anyone. Taking part is voluntary for staff, and they can say no at three moments: before recording, afterwards, and before the recording is shown to colleagues.',
  evidence:
    'In a study at the neonatal intensive care unit of the Leiden University Medical Center, 17 people came to a session on average, both nurses and doctors. Of the 179 questionnaires that were filled in, 177 were positive about the sessions. Nobody who had been recorded refused to have the recording used, and no medicolegal issues came up during the study.',
  source: 'BMJ Open Quality, doi.org/10.1136/bmjoq-2023-002588',
};

/** `long`: an answer of more than a line. */
export const PROPOSAL_PLAN = [
  { id: 'unit', ask: 'Which unit?', hint: '', long: false },
  { id: 'lead', ask: 'Who leads it?', hint: 'The toolbox advises people from different professions, such as a nurse and a doctor.', long: false },
  { id: 'record', ask: 'What do you want to record?', hint: 'Start small: one procedure, one place.', long: true },
  { id: 'learn', ask: 'What do you hope to learn?', hint: '', long: true },
  { id: 'trial', ask: 'How long is the trial, and when do you decide whether to go on?', hint: '', long: false },
  { id: 'worked', ask: 'How will you know that it worked?', hint: 'For example how many people come, what they say on the feedback form, and what changed on the unit.', long: true },
  { id: 'equipment', ask: 'What do you need to buy or borrow?', hint: 'Melbourne does it with one camera.', long: true },
];

/**
 * What a privacy officer asks. `short` is its name in the printed table;
 * leiden … melbourne is what is arranged there, empty where it isn't known.
 */
export const PROPOSAL_PRIVACY = [
  {
    id: 'seen',
    short: 'Who can be recognised',
    ask: 'Who can be seen or heard in the recording?',
    hint: 'Think of the patient, the staff, and family who walk in.',
    leiden: 'Some recordings only show the patient and the hands of staff, without sound. In others the staff can be seen and heard, and family if they come in.',
    philadelphia: 'Patients and staff can be recognised.',
    vienna: 'The baby and the staff can be recognised, with sound.',
    melbourne: 'The baby, and the hands, arms and voices of staff.',
  },
  {
    id: 'patient',
    short: 'Patient and family',
    ask: 'How are the patient and family told, and are they asked?',
    hint: '',
    leiden: 'Not asked when it is only for quality of care. If family can be seen, they are asked before it is used in a session.',
    philadelphia: 'Asked with the consent for admission, and they can opt out.',
    vienna: 'Not asked beforehand. They get a form on which they can opt out.',
    melbourne: 'Not asked for teaching and quality of care, under a waiver. Asked with a standard form for conferences and publications.',
  },
  {
    id: 'staff',
    short: 'Staff',
    ask: 'How do staff agree, and how can they say no?',
    hint: 'The toolbox advises asking three times: before recording, afterwards, and before it is shown.',
    leiden: 'Asked three times for recordings in which they can be recognised.',
    philadelphia: 'In one hospital: told about it, and asked when a recording is used outside the hospital.',
    vienna: 'Asked in person.',
    melbourne: 'Asked before recording, and again before it is used in a session.',
  },
  {
    id: 'stored',
    short: 'Where it is kept, and who can open it',
    ask: 'Where are recordings kept, and who can open them?',
    hint: 'Also how they get there from the camera, and whether the camera is emptied afterwards.',
    leiden: 'A protected server in the hospital, for a few named people.',
    philadelphia: 'A secure server. In one hospital all staff of the unit can open it, in the other only people a committee has approved.',
    vienna: 'A computer with a password, for the study team.',
    melbourne: 'A secure place with a password.',
  },
  {
    id: 'deleted',
    short: 'When it is deleted',
    ask: 'When is a recording deleted, and who does that?',
    hint: '',
    leiden: 'After use, if staff can be recognised.',
    philadelphia: 'After 28 days in one hospital and 45 in the other, unless there is consent to keep it longer.',
    vienna: '',
    melbourne: 'Kept for 7 years, as the state requires.',
  },
  {
    id: 'file',
    short: 'Medical record',
    ask: 'Is it part of the patient’s medical record?',
    hint: 'Ask what follows from it: who may see it, and how long it has to be kept.',
    leiden: 'Only the recordings in which nobody can be recognised.',
    philadelphia: 'No.',
    vienna: 'No.',
    melbourne: 'No.',
  },
  {
    id: 'parents',
    short: 'Watching it back as patient or family',
    ask: 'Can the patient or family see it?',
    hint: '',
    leiden: 'Yes. Parents can watch it, and ask for a copy of what is in the medical record.',
    philadelphia: 'In one hospital: no.',
    vienna: 'Yes, parents can watch it.',
    melbourne: 'It isn’t shared with parents.',
  },
  {
    id: 'incident',
    short: 'If something went wrong',
    ask: 'What happens when a recording shows that something went wrong?',
    hint: 'A mistake is reported the usual way, recorded or not. Agree beforehand on the rest: whether it still may be deleted, who decides, and that it isn’t used to assess or discipline staff.',
    leiden: '',
    philadelphia: '',
    vienna: '',
    melbourne: '',
  },
  {
    id: 'else',
    short: 'Any other use',
    ask: 'Will it be used for anything else?',
    hint: 'Such as research, a conference, or teaching outside your unit. That usually needs permission of its own.',
    leiden: 'Recordings in the medical record can be used for research.',
    philadelphia: 'Teaching outside the hospital: only with extra consent.',
    vienna: '',
    melbourne: 'Research: only after a separate ethics application.',
  },
];

export const PROPOSAL_PLACES = [
  { id: 'leiden', name: 'Leiden' },
  { id: 'philadelphia', name: 'Philadelphia' },
  { id: 'vienna', name: 'Vienna' },
  { id: 'melbourne', name: 'Melbourne' },
];

/** Who has to agree, and what to ask them. */
export const PROPOSAL_PEOPLE = [
  { id: 'heads', who: 'The heads of the unit, nursing and medical', ask: 'Do staff get the time for it, and will you say publicly that you support it?' },
  { id: 'privacy', who: 'Privacy officer', ask: 'Is a formal privacy assessment needed before we start, and who writes it?' },
  { id: 'legal', who: 'Legal department', ask: 'May we still delete a recording when there is a complaint or a claim?' },
  { id: 'it', who: 'IT and medical technology', ask: 'Which camera and which storage are allowed, and who looks after them?' },
  { id: 'council', who: 'Staff council, or whoever speaks for staff', ask: 'Do you have to agree before staff can be recorded at work?' },
  { id: 'parents', who: 'Patient or parent council', ask: 'What would you want to know if this were you, or your child?' },
];
