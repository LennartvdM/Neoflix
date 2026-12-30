/**
 * units.js — how each of the four units does it, whole, one sheet each: what somebody went to the old toolbox's four unit pages for. Node-safe, plain
 * data; sheets.js takes them in, so each has its own address (/sheets/leiden), prints as a page, and is found by looking something up.
 *
 * Everything a unit wrote about itself is here, in our words, in the order of the story's questions and with the same headings for all four, so that two
 * can be laid side by side. Nothing is added: where another source says more or something else, the note says so. What a unit doesn't mention is
 * named as not described. The units' own text stays in docs-content/ (`from`), and is never edited.
 */
const F = 'level-1-fundamentals/4.-learning-from-success-stories/';
export const UNIT_SHEETS = {
  leiden: {
    title: 'How Leiden does it',
    use: 'The neonatal intensive care unit of Leiden University Medical Center, in the Netherlands.',
    parts: [
      { name: 'What they record', lines: [
        'Births, when a baby is being stabilised, with two fixed cameras. On the unit intubation, giving surfactant and sterile procedures, among others, with a camera that somebody wears.',
        'On one kind of recording people can be recognised: you see and hear the staff, you see the baby, and family may be in the picture if they come into the room.',
        'On the other kind there are only the baby and the hands, without sound.',
      ] },
      { name: 'With what', lines: [
        'A GoPro for the whole delivery room, with a Rode microphone, and eye-tracking glasses (Tobii Pro).',
        'For the hands a webcam (Microsoft LifeCam), together with the respiratory function monitor (Polybench).',
      ] },
      { name: 'What staff are asked', lines: [
        'If they can be recognised, they’re asked three times: before recording, afterwards, and before it’s used in a session.',
        'About the recordings of hands they’ve been informed, and they can choose not to have one made or used. It has become part of ordinary care, and nearly every stabilisation is recorded.',
      ] },
      { name: 'What families are asked', lines: [
        'No consent for the recordings of hands, which are part of the medical record.',
        'None either for the others, since they’re only made to improve care. But if family can be seen, they’re asked before it’s reviewed.',
      ] },
      { name: 'Can parents see them?', lines: [
        'Yes, and they can ask for a copy or a still.',
        'Recordings of the first minutes after birth are also watched with parents, to hear what they felt and needed. That comes back in the sessions.',
      ] },
      { name: 'Who looks at them', lines: [
        'Doctors and nurses together, about seventeen people, for half an hour every other week.',
        'The emphasis is on a safe setting to learn in, and what comes up is turned into something that can be done.',
      ] },
      { name: 'Where they’re kept, and how long', lines: [
        'On a protected server of the hospital, which only designated members of the team can open.',
        'If people can be recognised, a recording is removed after use. The recordings of hands stay in the medical record, and can be used for research.',
      ] },
      { name: 'What they say about it themselves', lines: [
        'Good: urgent procedures can be recorded, staff decide for themselves, and sharing recordings with parents makes it more open.',
        'Difficult: the baby can be seen, and sometimes family. What has been deleted can’t be used for research later on. And because it’s voluntary, not every procedure is recorded.',
      ] },
      { name: 'To ask them something', lines: ['neoflix@lumc.nl, or r.witlox@lumc.nl'] },
    ],
    note: 'This is the unit’s own account, written for the old Neoflix toolbox, in our words. It doesn’t say when it was written, and we haven’t checked whether the addresses still hold.',
    from: [`${F}nicu-in-leiden-the-netherlands`],
  },
  vienna: {
    title: 'How Vienna does it',
    use: 'The neonatal intensive care unit of the Medical University of Vienna, in Austria.',
    parts: [
      { name: 'What they record', lines: [
        'In the delivery room: the care right after birth, also when the baby is still on the cord.',
        'On the unit: respiratory support, surfactant through a thin catheter (LISA), central, umbilical and long lines, punctures of an Ommaya reservoir, chest drains, lumbar punctures and surgery.',
        'The baby and the staff can be seen and heard, and recognised.',
      ] },
      { name: 'With what', lines: [
        'Fixed cameras, among them a GoPro, and cameras that somebody wears: eye-tracking glasses (Tobii Pro 2 and 3) and glasses from ViewPoint System (VPS 19).',
      ] },
      { name: 'What staff are asked', lines: ['Their consent, by word of mouth. At which point isn’t described.'] },
      { name: 'What families are asked', lines: [
        'They aren’t asked for consent, but they do get a form with which they can opt out.',
      ] },
      { name: 'Can parents see them?', lines: [
        'Yes, recordings are also watched with parents.',
      ] },
      { name: 'Who looks at them', lines: ['Staff from more than one discipline, to improve care. It’s part of the weekly routine, according to the paper with Leiden. How a session goes isn’t described.'] },
      { name: 'Where they’re kept, and how long', lines: [
        'Without names, on a computer of the study team with a password, which only they can open.',
        'They aren’t part of the medical record. How long they’re kept isn’t described.',
      ] },
      { name: 'What they say about it themselves', lines: [
        'Good: it’s a new way of improving care, and staff accept it well.',
        'Difficult: getting approval for privacy, and arranging consent.',
      ] },
      { name: 'To ask them something', lines: ['michael.b.wagner@meduniwien.ac.at'] },
    ],
    note: 'This is the unit’s own account, written for the old Neoflix toolbox, in our words. It doesn’t say when it was written, and we haven’t checked whether the address still holds. For the sessions with Leiden, consent was obtained before recording, according to the paper about those. So it’s worth asking them how it is now.',
    from: [`${F}nicu-in-vienna-austria`],
  },
  philadelphia: {
    title: 'How Philadelphia does it',
    use: 'Two hospitals in the United States: the Hospital of the University of Pennsylvania, and the Children’s Hospital of Philadelphia. Heidi Herrick and Liz Foglia oversee it.',
    parts: [
      { name: 'What they record', lines: [
        'Resuscitations in the delivery room, at both. The University hospital also records on the unit.',
        'At the University hospital the baby and the staff can be recognised. At the Children’s Hospital the wide angle shows the faces of the staff.',
      ] },
      { name: 'With what', lines: [
        'University hospital: one view from above the bed, one of the room for caesarean sections, a wide angle, and the monitor, with sound. On the unit mobile cameras and eye-tracking glasses (LiveCapture and Tobii Pro 2).',
        'Children’s Hospital: resuscitation rooms with one view from above the bed, a wide angle and the monitor, with sound (LiveCapture).',
      ] },
      { name: 'What staff are asked', lines: [
        'University hospital: they are informed. They’re only asked for consent if a recording is going to be used for education elsewhere.',
        'Children’s Hospital: not described.',
      ] },
      { name: 'What families are asked', lines: [
        'At both it’s part of the consent on admission, and they can opt out.',
        'They’re asked again if a recording is to be kept longer, and at the University hospital also for education elsewhere.',
      ] },
      { name: 'Can parents see them?', lines: [
        'Not at the University hospital. The Children’s Hospital doesn’t mention it.',
      ] },
      { name: 'Who looks at them', lines: [
        'University hospital: the fellows lead a session for the whole unit six times a year, and staff can watch recordings by themselves.',
        'It uses them for quality improvement, education and research.',
      ] },
      { name: 'Where they’re kept, and how long', lines: [
        'University hospital: 28 days, on a secure server that everybody who works on the unit can open, also from outside the hospital.',
        'Children’s Hospital: 45 days, on a secure server with a login, for those with permission from the audiovisual committee.',
        'At neither are they part of the medical record.',
      ] },
      { name: 'What they say about it themselves', lines: [
        'Good: the sessions with several professions are very well attended, and people from different professions talk to each other.',
        'Difficult: the beginning is sometimes missing at the University hospital, because nobody had pressed the button yet, or a recording was stopped too early. That’s rare, they say.',
        'Reviewing takes time. The mobile set-up is hard to get into place quickly and sometimes doesn’t give a good view, and the glasses take long to set up and to analyse.',
      ] },
      { name: 'To ask them something', lines: ['herrickh@chop.edu'] },
    ],
    note: 'This is their own account, written for the old Neoflix toolbox, in our words. It doesn’t say when it was written, and we haven’t checked whether the address still holds.',
    from: [`${F}nicu-in-philadelphia-pennsylvania-usa`],
  },
  melbourne: {
    title: 'How Melbourne does it',
    use: 'The neonatal intensive care unit of Monash Health, with the Ritchie Centre of Monash University, in Australia.',
    parts: [
      { name: 'What they record', lines: [
        'Resuscitations at birth: 108 between September 2019 and January 2024.',
        'You see the baby, and hands and arms of the staff, and you hear their voices clearly.',
      ] },
      { name: 'With what', lines: [
        'One GoPro, fixed to the resuscitator with magnets. An extra wide lens brings the whole room and the breathing parameters into one picture.',
        'It sometimes overheats.',
      ] },
      { name: 'What staff are asked', lines: [
        'Before recording, to agree by word of mouth. Before a session more formally, in person, by email or by text message.',
        'Usually that’s the fellow who manages the airway and the nurse in charge of the monitoring, and others depending on how closely they were involved. For all the consultants there’s a standing consent.',
        'At a session everybody signs in on a sheet, and agrees with that to the rules: everyone in the room and on the recording is smart, well trained, trying their best and wants to improve, and everything stays confidential.',
      ] },
      { name: 'What families are asked', lines: [
        'Nothing, for teaching and quality: since 2019 there has been a waiver for that.',
        'For a conference, a case report or a publication they are asked, with the hospital’s own form. Research goes to the ethics committee separately.',
      ] },
      { name: 'Can parents see them?', lines: [
        'No.',
      ] },
      { name: 'Who looks at them', lines: [
        'In 64 sessions: 37 for junior doctors, nine for nurses, eight for mixed groups and ten one to one. They counted 408 participants altogether, and 37 recordings were formally reviewed.',
        'Highlights became a film of 45 minutes, since August 2020 part of the hospital’s advanced resuscitation training. It has been shown on sixteen training days, to an estimated 380 people.',
        'Now and then a working group looks at a recording. In 2024 they were also studying what one-to-one coaching brings junior doctors and nurses.',
      ] },
      { name: 'Where they’re kept, and how long', lines: [
        'Seven years, as the state of Victoria requires, in a secure place with a password. They try to leave names out, and use a project number instead.',
        'They aren’t part of the medical record.',
      ] },
      { name: 'What they say about it themselves', lines: [
        'Good: urgent procedures can be recorded, staff can choose, and one camera is enough.',
        'Difficult: the baby can be seen, and family may be. And recordings aren’t shared with parents.',
      ] },
      { name: 'To ask them something', lines: ['doug.blank@monash.edu'] },
    ],
    note: 'This is the unit’s own account, written for the old Neoflix toolbox, in our words. Its numbers go up to January 2024, and we haven’t checked whether the address still holds.',
    from: [`${F}nicu-in-melbourne-australia`],
  },
};
