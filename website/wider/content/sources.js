/**
 * sources.js — the pages that the sources lead to (wider/SOURCE-PAGES.md): a page for each paper, and one for what the team in Leiden advises. Plain data, node-safe.
 *
 * Like the FAQ (faq.js) they are pages as any other: an answer in places.js, parts in more.js, so they have an address, a peek, a printed version, a row in Framer and a place in the search by themselves.
 * What is particular to them is worked out here and never written by hand: what a paper is called and where it can be read (pages/publications/records.js), and which pages rest on it (`uses`).
 *
 * The introduction to a paper is papers.js. A passage is word for word, and only from the four papers with an open licence; of the other two everything is in our own words.
 */
import { doiUrl, publicationRecords, publicationSlugs } from '../../pages/publications/records.js';
import { PAPERS } from './papers.js';

export const ADVICE = 'advice-from-leiden';
/** A page of the old toolbox that is named as a source, and the part of the advice page that has it now. */
export const ADVISED = {
  'Toolbox 1.1': 'A way of looking at safety',
  'Toolbox 1.2': 'Teaching and research',
  'Toolbox 2.1': 'Who goes first',
  'Toolbox 2.3': 'An example of a trial',
  'Toolbox 3.1': 'Making it safe',
  'Toolbox 3.2': 'Storing it, and editing',
  'Toolbox 3.3': 'Sound',
  'Toolbox 5.1': 'Asking staff three times',
  'Toolbox 5.3': 'Asking staff three times',
  'Toolbox 6': 'Choosing a camera',
  'Toolbox 7.2': 'Sound',
  'Toolbox 8.2': 'Picture',
  'Toolbox 8.3': 'While you’re recording',
  'Toolbox 9': 'Storing it, and editing',
  'Toolbox 9.2': 'Storing it, and editing',
  'Toolbox 10': 'Watching it first',
  'Toolbox 10.1': 'Watching it first',
  'Toolbox 11.1': 'Chairing a session',
  'Toolbox 11.3': 'Chairing a session',
  'Toolbox 15': 'Teaching and research',
  'Toolbox 17': 'Going on with it',
};

const intro = (id) => PAPERS.find((paper) => paper.id === id).text;
const LICENCE = {
  'CC BY': 'Open access (CC BY). You can pass it on and use parts of it, if you name the authors.',
  'CC BY-NC': 'Open access (CC BY-NC). You can pass it on and use parts of it if you name the authors, but not for commercial purposes.',
};
/** The papers we may hand out ourselves, each with its file (public/papers/). The other two are read at the publisher's. */
export const PDF = {
  narrative: '/papers/narrative-review-frontiers-2022.pdf',
  practicalguidance: '/papers/practical-guidance-bmj-open-quality-2024.pdf',
  drivingresearch: '/papers/driving-research-resuscitation-2024.pdf',
  internationalcollab: '/papers/international-collaboration-children-2026.pdf',
};
/** The journal's own address of a paper, by that file: for where the file itself isn't (Framer before it has gone up, a preview). */
export const journalOf = (file) => doiUrl(publicationRecords[Object.keys(PDF).find((id) => PDF[id] === file)]);
/** What it is, by whom, and where it can be read. */
const itself = (id) => {
  const { title, authors, journal, year, licence } = publicationRecords[id];
  return {
    kind: 'table', name: 'The paper itself', own: true, heads: ['', 'As it was published'],
    rows: [
      ['Title', title],
      ['Authors', authors.join(', ')],
      ['Published in', `${journal}, ${year}`],
      ['Licence', LICENCE[licence] || 'The publisher’s. It’s better to pass on the link than the PDF.'],
      ['To read it', `[At the journal](${doiUrl(publicationRecords[id])})${PDF[id] ? `, or [as a PDF](${PDF[id]})` : ''}`],
    ],
  };
};

const AUTHORS = 'Veerle Heesters and colleagues';
const quote = (text, where, from) => ({ kind: 'passage', text, who: `${AUTHORS}, ${where}`, from: [from] });

/** (On its own page a paper is its own source, under its journal's name: that leads to the journal, and not to where one is.) */
const { narrative: REVIEW, providers: INTERVIEWS, recordreflectrefine: POINTS, practicalguidance: GUIDELINE, drivingresearch: CORDS, internationalcollab: TOGETHER } = publicationSlugs;
/** What a paper is called as its own source: “Pediatric Research 2024”. */
const own = (id) => `${publicationRecords[id].journal} ${publicationRecords[id].year}`;
/** And where that leads, and what it says there: for LINKS and NAMES (places.js). */
export const JOURNALS = Object.keys(publicationSlugs).map((id) => ({ name: own(id), to: doiUrl(publicationRecords[id]), title: `The paper, in ${publicationRecords[id].journal} (${publicationRecords[id].year})`, id }));

export const SOURCE_PLACES = {
  [REVIEW]: {
    paper: 'narrative', as: 'Paper 1',
    title: 'The review of the literature',
    text: `${intro('narrative')}

The studies themselves are under [Does it work?](/questions/does-it-work#What the studies found), each with what to bear in mind.`,
    open: 'How to make the changes last, which hadn’t been studied yet, and what it does for patients.',
    from: [own('narrative')],
  },
  [INTERVIEWS]: {
    paper: 'providers', as: 'Paper 2',
    title: 'The interviews with staff',
    text: `${intro('providers')}

If you’ve been asked to be recorded yourself, [there’s a page for you](/questions/being-recorded).`,
    open: 'Whether it would go the same way in another unit. The authors say that it still has to be tried.',
    from: [own('providers')],
  },
  [POINTS]: {
    paper: 'recordreflectrefine', as: 'Paper 3',
    title: 'Record, reflect and refine',
    text: `${intro('recordreflectrefine')}

What the points were about, and what became of them, is under [What changed because of it?](/questions/what-changed).`,
    open: 'Whether procedures went better because of it, or the babies did.',
    from: [own('recordreflectrefine')],
  },
  [GUIDELINE]: {
    paper: 'practicalguidance', as: 'Paper 4',
    title: 'The guideline',
    text: `${intro('practicalguidance')}

[The whole of it on one page](/sheets/overview) is there to print, and [How do we start?](/questions/how-to-begin) goes through it step by step.`,
    open: 'Whether care got better because of it. The authors want to study that next.',
    from: [own('practicalguidance')],
  },
  [CORDS]: {
    paper: 'drivingresearch', as: 'Paper 5',
    title: 'The vocal cords',
    text: `${intro('drivingresearch')}

It’s the only one of the six that isn’t about recording and review itself. Here it’s [an example](/questions/other-uses#From a recording to a study) of a question that could be answered by looking closely.`,
    open: 'Whether it helps to synchronise ventilation with the infant’s own breaths.',
    from: [own('drivingresearch')],
  },
  [TOGETHER]: {
    paper: 'internationalcollab', as: 'Paper 6',
    title: 'Leiden and Vienna together',
    text: `${intro('internationalcollab')}

[Can two units watch together?](/questions/two-units) goes through how they did it.`,
    open: 'Whether the changes lasted, and whether it works for units that have only just begun.',
    from: [own('internationalcollab')],
  },
  [ADVICE]: {
    title: 'Advice from the team in Leiden',
    text: `Most of what’s on these pages comes from a paper or another study. Some of it is advice, from the team in Leiden that began with Neoflix. They wrote it down for colleagues who wanted to try it as well.

It’s what they would tell you if you asked them, and it hasn’t been tested. Where [their guideline](/questions/${GUIDELINE}) or another study says something about it too, we’ve tried to name that beside it.

Here it is by subject, in our words, with the places where we’ve used it.`,
    from: [],
  },
};

const PARTS = {
  [REVIEW]: [
    itself('narrative'),
    {
      kind: 'list', name: 'What it found',
      lines: [
        'People often deviate from guidelines in emergency care. A recording shows what is really done, next to what the guideline assumes.',
        'Several studies found that guidelines were followed better after review, and that documentation or teamwork improved.',
        'It’s considered most effective together with skills training or an improvement programme.',
        'What is in the medical file about a newborn’s resuscitation often differs from the recording, as one study found.',
        'People who know that they’re being recorded may behave differently, though that’s usually a change for the better.',
        'It isn’t part of the routine in most places.',
      ],
      note: 'Each with its studies: [What the studies found](/questions/does-it-work#What the studies found), [Even with a stopwatch](/questions/we-debrief#Even with a stopwatch) and [Knowing you’re recorded](/questions/does-it-work#Knowing you’re recorded).',
      from: [own('narrative')],
    },
    {
      kind: 'table', name: 'Two ways to use a recording', heads: ['', 'Looking back at your own work', 'Looking together at how the work is done'],
      rows: [
        ['In the paper', 'Reflection', 'Reflexivity'],
        ['What it’s about', 'What somebody did, often next to the guideline', 'The situation they work in together, and how everybody deals with it'],
        ['What can come of it', 'Following a guideline more closely, or a skill that improves', 'A change in the way of working that people have thought of together'],
      ],
      from: [own('narrative')],
    },
    quote('Where reflection is personal and focused on specific aspects of caregivers own conduct, reflexivity is broader and focused on how implications of learning can impact the context in which they work together.', 'on the difference between the two', own('narrative')),
    {
      kind: 'table', name: 'What it depends on', heads: ['', 'What the review says', 'More about it'],
      rows: [
        ['Trust', 'People can feel exposed, and fear negative comments. It helps to involve them in what it’s for.', '[What people were hesitant about](/questions/the-staffs-say#What people were hesitant about)'],
        ['Consent', 'Staff are nearly always asked. Asking the patient is often difficult in an emergency, and the rules differ by country and by hospital.', '[What the units ask](/questions/the-familys-say#What the units ask)'],
        ['Confidentiality', 'Recordings are only for those who are allowed to see them, and only watched where that has been agreed.', '[How long, where, and for whom](/questions/kept-for#How long, where, and for whom)'],
        ['Equipment', 'It has to work, and there has to be somewhere to store it. Every hospital finds its own way.', '[The equipment](/questions/what-is-recorded#The equipment)'],
        ['Time', 'Preparing a session takes a lot of it.', '[The hours in Leiden](/questions/what-it-costs#The hours in Leiden)'],
      ],
      from: [own('narrative')],
    },
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'It includes what had been published up to 7 October 2021.',
        'It’s a narrative review: one researcher chose the articles, and the results weren’t combined into one figure.',
        'Most of the studies looked at guidelines and skills. What it does for patients was still being studied.',
        'The authors work with recordings themselves. The last part is about their own unit, and about what they wanted to do next.',
      ],
      from: [own('narrative')],
    },
  ],
  [INTERVIEWS]: [
    itself('providers'),
    {
      kind: 'table', name: 'Who was asked', heads: ['', 'The interviews'],
      rows: [
        ['Who', '28 people in six different roles, chosen so that experience and profession varied.'],
        ['Recorded themselves', '21 of them. The other seven had only attended.'],
        ['When', 'Between December 2021 and September 2022, while eighteen sessions were held.'],
        ['How a session went', 'Half an hour every two weeks, with one of five trained chairs, doctors as well as nurses.'],
      ],
      from: [own('providers')],
    },
    {
      kind: 'table', name: 'What they said', heads: ['', 'In short', 'More about it'],
      rows: [
        ['What you get out of it', 'They saw things they hadn’t been aware of, and how long something really took. Some could use a tip straight away.', '[What Leiden got out of it](/questions/being-recorded#What Leiden got out of it)'],
        ['Doctors and nurses together', 'They heard why the others work the way they do.', '[Who comes, and how often](/questions/the-room#Who comes, and how often)'],
        ['Being recorded', 'Some were nervous. All of them said that they forgot the camera once they were working.', '[Does it get in the way?](/questions/being-recorded#Does it get in the way?)'],
        ['Agreeing to it', 'It was easier with colleagues they trusted. Nurses in particular had more confidence in it after they had attended a few sessions.', '[What people were hesitant about](/questions/the-staffs-say#What people were hesitant about)'],
        ['The chair', 'Above all somebody who keeps it respectful, brings in the quieter ones, and steps in when the tone changes.', '[For the chair](/sheets/chair)'],
        ['Joining online', 'It was difficult to take part that way.', '[What had to be adjusted](/questions/the-room#What had to be adjusted)'],
        ['Why it was sometimes not recorded', 'Too little time, forgetting it, or not knowing the equipment well.', '[What gets missed](/questions/what-is-recorded#What gets missed)'],
      ],
      note: 'In our own words. The paper is under its publisher’s licence, so we don’t quote from it.',
      from: [own('providers')],
    },
    {
      kind: 'list', name: 'What they advise, and what worked for them',
      lines: [
        'Let people attend a few sessions before you ask them to be recorded.',
        'Keep it voluntary. In Leiden people were asked twice, for the recording and for showing it, and they valued that.',
        'Prepare each session with the people in the recording.',
        'Have a chair who guides the discussion and steps in if necessary. In Leiden the chairs were trained, and there were rules for feedback.',
        'Keep to a fixed time.',
        'Keep an eye on whether people feel safe, also when you’ve been doing it for longer.',
      ],
      from: [own('providers')],
    },
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'It’s one unit, which had been reviewing recordings since 2014 without any legal trouble.',
        'The interviewer was part of the team that organised the sessions.',
        'It says what people thought of it. Whether care improved wasn’t measured.',
      ],
      from: [own('providers')],
    },
  ],
  [POINTS]: [
    itself('recordreflectrefine'),
    {
      kind: 'table', name: 'In numbers', heads: ['', 'Nine months in Leiden'],
      rows: [
        ['Sessions', 'Eighteen, with seventeen people on average.'],
        ['Procedures', 'Three: stabilisation at birth, intubation or surfactant, and sterile line insertion. One a month, so that each came round again after three.'],
        ['Points', '120. Nearly half of them came from the line insertions.'],
        ['Differences between colleagues', '84 points, passed on as tips.'],
        ['Training', '20 points.'],
        ['A protocol or equipment', '10 points.'],
        ['A question', '6 points, for research or for an expert.'],
        ['More than one round', '25 points came back on a later recording.'],
      ],
      from: [own('recordreflectrefine')],
    },
    {
      kind: 'table', name: 'Three that came back', heads: ['', 'What happened', 'More about it'],
      rows: [
        ['Sterile gloves by the sink', 'They weren’t to be put down there any more, which only happened after a reminder in the newsletter.', '[The gloves by the sink](/questions/what-changed#The gloves by the sink)'],
        ['A light that has to go into a sterile bag', 'Tips on how to do it weren’t enough. Larger bags were ordered, and a film showed them in use.', '[When once wasn’t enough](/questions/what-changed#When once wasn’t enough)'],
        ['Giving clear instructions, and answering them', 'After several rounds it became a time-out before procedures, which took up to six months.', '[How it came to a time-out](/questions/what-changed#How it came to a time-out)'],
      ],
      from: [own('recordreflectrefine')],
    },
    {
      kind: 'list', name: 'How they kept hold of it',
      lines: [
        'After every session a small group from all professions went through the notes, and through what people had written down anonymously.',
        'Each point went one of four ways, depending on what it needed.',
        'A change in a protocol went to a larger staff meeting first, because only part of the team is at any session.',
        'When the same procedure came round again, they looked whether it had changed.',
      ],
      note: '[How a point is followed up](/questions/what-changed#How a point is followed up) has this step by step, and there’s [a form](/sheets/points) to write a point down on.',
      from: [own('recordreflectrefine')],
    },
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'It counts points, and what was done with them. It doesn’t measure whether the babies were better off.',
        'The group that followed up on the points also chose which remarks became one.',
        'Whether a change had held was judged from later recordings and discussions, which leaves room for bias.',
        'It’s one centre. The authors would like to see it tried elsewhere, and followed for longer.',
      ],
      from: [own('recordreflectrefine')],
    },
  ],
  [GUIDELINE]: [
    itself('practicalguidance'),
    {
      kind: 'table', name: 'In numbers', heads: ['', 'Nine months in Leiden'],
      rows: [
        ['Sessions', 'Eighteen: six about stabilisation at birth, six about intubation or surfactant, and six about line insertions.'],
        ['Who came', 'Seventeen people on average, of whom eight were nurses and seven doctors or other medical staff. In the study before this one it had been fourteen medical staff and one nurse.'],
        ['Who took part', 'Of the 125 members of staff, 101 came at least once and 80 were recorded at least once.'],
        ['Who said no', 'Nobody, to having a recording used.'],
        ['What they thought of it', 'Of the 179 questionnaires 177 were positive. At 297 attendances, about four in ten weren’t filled in.'],
        ['Safe enough to speak', '173 of the 179 thought so. What held people back most was feeling inexperienced.'],
        ['Preparing a session', 'Two to three hours for the chair, with watching it beforehand included.'],
      ],
      from: [own('practicalguidance')],
    },
    quote('Although no one objected to the use of their recordings for the review sessions, we are not sure whether participants felt duty-bound. Further studies are needed to investigate this.', 'on the fact that nobody refused', own('practicalguidance')),
    {
      kind: 'table', name: 'What made it work', heads: ['', 'What they did', 'More about it'],
      rows: [
        ['Telling the team', 'Everybody heard beforehand what it was for and what the rules were.', '[What you can tell the team](/sheets/team)'],
        ['Making it easy to record', 'Short manuals with the equipment, a reminder at the morning handover, and no more than one or two cameras. Separate microphones came later, because the sound wasn’t good enough.', '[On the day](/questions/what-is-recorded#On the day)'],
        ['Asking for consent', 'A fixed order in which people are asked, so that everybody knew that nothing would be shown without their agreement.', '[Asking three times](/questions/the-staffs-say#Asking three times, as in Leiden)'],
        ['Watching it first', 'The people in a recording went through it with the chair before the session.', '[From the recording to the session](/questions/the-first-look#From the recording to the session)'],
        ['Keeping it safe', 'Three rules for feedback, and a chair who is trusted on the ward. Several doctors and nurses were trained for it and took turns.', '[For the chair](/sheets/chair)'],
        ['A time that suits both', 'Half an hour in the afternoon, when doctors and nurses could come. Others joined online.', '[Finding a time](/questions/what-it-costs#Finding a time)'],
        ['Doing something with it', 'A round at the end to sum up, a newsletter, and a fixed way to go on with each kind of point.', '[How a point is followed up](/questions/what-changed#How a point is followed up)'],
      ],
      from: [own('practicalguidance')],
    },
    quote('The viewing of a video with the participants prior to the session gave the necessary context and was considered a success factor and an important precondition for a safe learning environment.', 'on watching it first', own('practicalguidance')),
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'It’s one unit, where people were used to recordings already. Sound, recognisable faces and mixed sessions were new to everybody, though.',
        'Recording was voluntary, so the procedures that were recorded may not be typical.',
        'The questionnaires say what people thought of the sessions, and not what the sessions did for patients.',
        'The people who evaluated the sessions had set them up as well. That’s why everybody could also answer anonymously.',
      ],
      from: [own('practicalguidance')],
    },
  ],
  [CORDS]: [
    itself('drivingresearch'),
    {
      kind: 'table', name: 'In numbers', heads: ['', 'What was measured'],
      rows: [
        ['Infants', 'Twenty, born before 30 weeks. The parents had given consent before the birth.'],
        ['With ultrasound at birth', 'Possible in all twenty, without getting in the way of the stabilisation.'],
        ['Not breathing, on ventilation', 'Eight infants. The cords were closed for a median of 93 percent of the time.'],
        ['Breathing, on CPAP', 'Twelve infants. The cords were closed for a median of 57 percent of the time, between breaths and during breath holds.'],
        ['One hour after birth', 'Fourteen infants could be measured. It was 46 percent of the time then.'],
        ['What went in', 'The expired tidal volume was 3.5 mL/kg on average with the cords closed, and 5.7 with the cords open.'],
      ],
      from: [own('drivingresearch')],
    },
    quote('We found that VCs are closed during apnoea, in between breaths and during breath holds, impairing the effect of non-invasively applied iPPV.', 'in the conclusion. VCs are vocal cords, and iPPV is ventilation with intermittent positive pressure', own('drivingresearch')),
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'The group was small, because the first aim was to see whether it could be done at all. The findings were much the same from one infant to the next.',
        'There are no measurements from right after birth, because the cord was clamped first. The first reliable ones were made after about two minutes.',
        'It took place in one centre.',
      ],
      from: [own('drivingresearch')],
    },
  ],
  [TOGETHER]: [
    itself('internationalcollab'),
    {
      kind: 'table', name: 'In numbers', heads: ['', 'The five sessions'],
      rows: [
        ['When', 'Between December 2022 and March 2024.'],
        ['About what', 'Intubation, surfactant through a thin catheter, an umbilical line, a long line, and cord clamping at birth.'],
        ['How long', 'Half an hour to an hour, online.'],
        ['Who came', 'Eight people from each unit on average. It varied from two to twenty, and there were more from Leiden.'],
        ['Differences', 'Nineteen that both found relevant.'],
        ['Changes', 'Seven of those led to a change or a new insight, in one unit or in both.'],
      ],
      note: '[Seven differences](/questions/two-units#Seven differences) says which, and [And some that stayed](/questions/two-units#And some that stayed) has others.',
      from: [own('internationalcollab')],
    },
    quote('we identified interhospital variations that had not been detected during a preliminary review of local guidelines, such as the varying focus on non-pharmacological comfort measures during MIST/LISA.', 'on what the guidelines didn’t show', own('internationalcollab')),
    {
      kind: 'table', name: 'What made it possible', heads: ['', 'What they did', 'More about it'],
      rows: [
        ['Something to compare', 'Two units with similar patients, and for each session one procedure that both do often.', '[How they went about it](/questions/two-units#How they went about it)'],
        ['A list beforehand', 'Made from both guidelines, and added to during the session.', '[What a guideline doesn’t show](/questions/two-units#What a guideline doesn’t show)'],
        ['Consent for this use', 'The staff in a recording were told which one would be shown, and could say no. Parents were asked too, except in Leiden for recordings in which nobody can be recognised.', '[Asking three times](/questions/the-staffs-say#Asking three times, as in Leiden)'],
        ['Nothing that leaves the hospital', 'What could identify a patient was blurred or cut out, and the recordings were only shown on a shared screen.', '[To arrange with IT](/questions/kept-for#To arrange with IT)'],
        ['A chair from each side', 'They introduced the case, kept the time, and explained what was being said.', '[For the chair](/sheets/chair)'],
      ],
      from: [own('internationalcollab')],
    },
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'The units chose the recordings themselves, so they may show the work at its best.',
        'Some of the people already knew each other.',
        'Both units had years of experience with their own sessions. For a unit that is new to it, it may go differently.',
        'The two researchers who chaired the sessions also wrote down what came out of them. Only what the participants had agreed on was included.',
        'It took a great deal of organising, and fewer nurses from Vienna could come.',
      ],
      from: [own('internationalcollab')],
    },
  ],
  [ADVICE]: [
    {
      kind: 'steps', name: 'Starting, in short', source: 'Quick-start',
      steps: [
        { title: 'Plan it', text: 'Decide what you’d like to get out of it. Explain that to colleagues and to management, in more than one meeting, and get permission. Write down how consent, storage and access are arranged.' },
        { title: 'Try it out', text: 'Begin with a few people who are willing to go first. Take a routine procedure with little at stake, and a smartphone. Watch it with those who were involved, with attention for what went well.' },
        { title: 'Hold a first session', text: 'Agree on rules for feedback: be specific, talk about behaviour and not about the person, and describe without judging. Say that it’s for learning, thank the people who were recorded, and sum up at the end.' },
        { title: 'Look back, and then go further', text: 'Ask the team what they learned and whether it felt safe. Use that for guidelines of your own, before you do more.' },
      ],
      note: '[How do we start?](/questions/how-to-begin) goes through this at greater length.',
    },
    {
      kind: 'list', name: 'Who goes first', source: 'Toolbox 2.1',
      lines: [
        'A few people whom colleagues trust, and whose work is respected.',
        'From different professions, so that everybody has somebody they’d go to with a question.',
        'They’re the first to be recorded, help to set it up, and support the others.',
        'Agree on who looks after the recordings and who chairs.',
        'Take concerns seriously, and answer them honestly.',
      ],
      note: 'In Leiden these were Veerle Heesters, Ruben Witlox, Henriette van Zanten, Arjan te Pas and Veerle Heijstek.',
    },
    {
      kind: 'table', name: 'An example of a trial', source: 'Toolbox 2.3', heads: ['', 'What it says'],
      rows: [
        ['Beforehand', 'Management tells doctors and nurses about the trial. They also hear about it in a newsletter, at handovers and in meetings.'],
        ['Before the procedure', 'Everybody in the team is asked, and if possible the patient or the family as well, although the example doesn’t make that compulsory. If somebody says no, it isn’t recorded. Agree on who records, and where the camera goes.'],
        ['Afterwards', 'Debrief as usual, and ask whether the recording can be used. It’s stored on a protected server, for those who are allowed to see it.'],
        ['Watching it first', 'The people in it watch it, and say whether it can be shown in a session.'],
        ['The session', 'Two to three weeks later, for half an hour at the most. During the nurses’ handover, with the doctors invited.'],
        ['After the session', 'The recording is deleted, and what people learned is used to improve care.'],
      ],
      note: 'They wrote it as an example, to ask management for permission. It has a legal part as well, which isn’t here because the rules differ. There’s [a proposal](/sheets/proposal) that you can fill in yourself.',
    },
    {
      kind: 'table', name: 'Making it safe', source: 'Toolbox 3.1', heads: ['', 'What to find out in your own hospital'],
      rows: [
        ['Where to look', 'The hospital’s own policies, human resources, the legal or risk department, and the head of your department.'],
        ['For families', 'When and how they’re informed, and whether they have to give consent. Whether they can refuse, see the recording, or have it deleted. Who they can contact with a question.'],
        ['For staff', 'When and how they’re informed, and whether they have to give consent. Whether somebody can refuse to be recorded, or to have it reviewed, and can change their mind at any time.'],
        ['What it’s used for', 'For improving care and for teaching, for instance. Rule out explicitly that recordings are used to punish anybody.'],
        ['After an incident or a claim', 'What happens to the recording then, and whether it has to be kept.'],
        ['For research', 'Whether that needs separate approval.'],
      ],
      note: 'Their own way is to [ask staff three times](/questions/the-staffs-say#Asking three times, as in Leiden).',
    },
    {
      kind: 'steps', name: 'Asking staff three times', source: ['Toolbox 5.1', 'Toolbox 5.3'],
      steps: [
        { title: 'Before the procedure', text: 'Explain briefly what the recording is for, and that it’s voluntary. If somebody has doubts, see whether there’s another way. Otherwise don’t record.' },
        { title: 'After the procedure', text: 'Let them look at it in private, and ask whether it may be used.' },
        { title: 'Before the session', text: 'Ask again. They can still say no, also if they agreed earlier.' },
      ],
      note: 'In their papers it’s two moments, for the recording and for showing it. Here they advise asking a third time. Saying no has no consequences. They can look at the recording by themselves instead, which can be useful too. The team advises writing down both consent and refusal.',
    },
    {
      kind: 'table', name: 'Choosing a camera', source: 'Toolbox 6', heads: ['', 'What’s good about it', 'What’s less good'],
      rows: [
        ['A fixed camera', 'It can show the whole room, always from the same side, so that recordings can be compared.', 'There may be corners it can’t see, it doesn’t follow something unexpected, it has to be installed, and it can cost more at the start.'],
        ['A phone or tablet', 'There usually is one, it’s easy to use, and the picture is good.', 'Put it on a stand, or the picture will be shaky. Switch off calls and notifications. It can’t be somebody’s own.'],
        ['An action camera', 'It’s sturdy, has a wide view, and can be fixed almost anywhere.', 'The waterproof housing makes the sound worse, and the battery may not last.'],
        ['Eye-tracking glasses', 'They show small work from the point of view of the person who does it, and leave the hands free.', 'Switching them on takes several steps, and the picture can be shaky. They cost 10,000 to 20,000, without a currency being mentioned.'],
        ['The respiratory function monitor', 'It tells you how the infant is doing.', 'It has to be synchronised with the recording, and not every unit has one.'],
      ],
      note: 'Above all, use what is there and easy to operate, and give people a short instruction. What you see matters more than how sharp it is.',
    },
    {
      kind: 'list', name: 'Picture', source: 'Toolbox 8.2',
      lines: [
        'The highest resolution that your storage allows: preferably 1080p, and at least 720p.',
        'At least thirty frames a second, or sixty for quick movements.',
        'White balance and exposure set by hand for the room, if that’s possible.',
        'Zoom set beforehand, and not changed much during the procedure.',
      ],
    },
    {
      kind: 'list', name: 'Sound', source: ['Toolbox 7.2', 'Toolbox 3.3'],
      lines: [
        'You need it if you want to learn from how people communicate.',
        'A separate microphone is much better than the one in a phone or camera. Put it close to whoever speaks most.',
        'Check the level beforehand, and keep background noise down.',
        'People can be recognised by their voices, so ask staff for explicit consent for the sound.',
        'Delete the sound afterwards if you don’t need it. You could also begin without it.',
      ],
    },
    {
      kind: 'list', name: 'While you’re recording', source: 'Toolbox 8.3',
      lines: [
        'Say beforehand that it’s being recorded, briefly and clearly, also to a patient who is awake.',
        'Keep to what has to be said for the care, without commenting for the recording.',
        'Begin early enough to have the preparation and the time-out on it.',
        'Keep recording if something unexpected happens, unless it’s safer for the patient to stop.',
        'A complication is reported in any case.',
        'If the patient isn’t comfortable with it, talk about it, or stop.',
        'With a conversation, choose an angle and sound that respect the patient’s privacy.',
      ],
    },
    {
      kind: 'table', name: 'Storing it, and editing', source: ['Toolbox 9', 'Toolbox 9.2', 'Toolbox 3.2'], heads: ['', 'What they advise'],
      rows: [
        ['From the camera to the server', 'Over the hospital’s network and encrypted, rather than with a USB stick.'],
        ['Where it’s kept', 'In a protected place on the hospital’s network, with backups.'],
        ['Who can open it', 'Only people who are allowed to, and with a record of who did.'],
        ['Finding it again', 'Fixed names for the files, and a few details with each, such as the procedure and the date.'],
        ['How long', 'Decide that beforehand, by how useful it still is and what the rules are.'],
        ['Cutting', 'Take off the beginning and the end if they aren’t needed. Use a program that IT agrees with.'],
        ['Words in the picture', 'The time for instance, or something that needs explaining.'],
        ['Making people harder to recognise', 'Blur faces or change voices, particularly when it goes to people outside the team. They still have to give consent.'],
      ],
    },
    {
      kind: 'list', name: 'Watching it first', source: ['Toolbox 10', 'Toolbox 10.1'],
      lines: [
        'The people in the recording can say what worries them, before others see it.',
        'They can explain what you can’t see, such as how busy it was.',
        'It becomes clear what the session should be about.',
      ],
      note: 'The questions they ask are on [the sheet for a first look](/sheets/first-look).',
    },
    {
      kind: 'table', name: 'Chairing a session', source: ['Toolbox 11.1', 'Toolbox 11.3'], heads: ['', 'What they advise'],
      rows: [
        ['When', 'At a time that suits both doctors and nurses, for about half an hour. Send the invitation well in advance.'],
        ['Who', 'Everybody who provides hands-on care, and if at all possible the people in the recording.'],
        ['Preparing it', 'Check that they all agree. Choose fragments of about fifteen minutes altogether, around one subject or for an open discussion.'],
        ['Opening', 'Say that it’s for learning and not about perfection. Go through the feedback rules, thank the people who were recorded, and introduce the case.'],
        ['During', 'Ask for everybody’s view, and step in if somebody doesn’t keep to the rules.'],
        ['The last five minutes', 'Sum up, ask for final comments, and ask what we can conclude from this session.'],
      ],
      note: '[The list for the chair](/sheets/chair) has all of this to take along.',
    },
    {
      kind: 'table', name: 'A way of looking at safety', source: 'Toolbox 1.1', heads: ['', 'What they say about it'],
      rows: [
        ['Counting errors', 'Many studies look for fewer errors, or fewer departures from the guideline. That can make people worry that they’ll be blamed.'],
        ['Seeing how it usually goes right', 'They prefer this one. You look at how people adapt to the situation, and learn from the differences.'],
        ['When something does go wrong', 'That’s discussed too, without looking for somebody to blame.'],
      ],
      note: 'The idea comes from Hollnagel and others, who call the two Safety-I and Safety-II.',
    },
    {
      kind: 'list', name: 'Teaching and research', source: ['Toolbox 1.2', 'Toolbox 15'],
      lines: [
        'Trainees can record themselves, for instance during elective intubations, and look at it with a specialist and each other.',
        'For research you need approval from the ethics committee and a good arrangement for consent, perhaps from everybody who can be seen: the patient, the staff, and others in the room.',
        'Blur or change what people can be recognised by.',
        'Begin with a clear question, and work with researchers and IT.',
      ],
    },
    {
      kind: 'list', name: 'Going on with it', source: 'Toolbox 17',
      lines: [
        'Keep count of what came out of it, such as changes in protocols, tips, training and questions for research.',
        'Ask what people think of it before you begin, and keep asking, also whether they feel safe.',
        'Look at how it’s going every now and then with the group that set it up, and celebrate what went well.',
        'Ask the team what else they’d like to record.',
        'Try another place for the camera, such as the nurse’s side or the patient’s.',
      ],
    },
    {
      kind: 'table', name: 'What people asked them', source: 'FAQ', heads: ['', 'What Leiden answered'],
      rows: [
        ['What if a mistake is recorded?', 'Report it as you would without a recording. Ask a legal expert whether it could be used in court, since that differs by region. Recordings are for learning and for improving care. In Leiden those of a resuscitation are also in the patient’s file, so that patients can see them.'],
        ['Could staff get into legal trouble?', 'They don’t know whether a recording can be used in a legal case. It hadn’t happened since they began in 2014.'],
        ['How do you meet the privacy rules?', 'Explain what it’s for, how it’s used and protected, and that people have a right to see it or have it deleted. Ask for consent in writing, and go to your data protection officer if you need to.'],
        ['What if there’s no time to ask the patient or the parents?', 'The law allows for exceptions in an emergency. Which ones differs, so ask a legal adviser or an ethics committee where you work.'],
        ['Can parents see it, or have a copy?', 'Discuss that with your team. If they can, agree on what may be done with it, social media included, and point out that anonymising can fail.'],
        ['What does it cost?', 'Equipment, people’s time, and possibly help from IT. There may be a grant, or money within the hospital.'],
        ['What’s difficult about it?', 'Getting people to switch the camera on. It becomes more of a habit, but it remains an extra step, sometimes when things are urgent.'],
        ['How fast should it grow?', 'As fast as the staff want it to. It shouldn’t feel imposed. Once they see the value of it, they come up with ideas of their own.'],
        ['How do you keep it going?', 'Share it among several people, keep the work around it simple, and celebrate what goes well.'],
        ['What are the dangers?', 'Looking for somebody to blame, attending too much to whether it was done perfectly, and commenting on every small thing.'],
        ['How much have you recorded?', 'In about two years from August 2021: 58 sessions, and 113 recordings of nine different procedures.'],
      ],
    },
  ],
};

/** In the order of the contents: [the place of the story whose picture stands beside it, the page] (travelling/site.js). */
export const SOURCE_HOMES = [['film', REVIEW], ['rounds', INTERVIEWS], ['teach', POINTS], ['together', GUIDELINE], ['wider', CORDS], ['packet', TOGETHER], ['offer', ADVICE]];
export const isSource = (slug) => Object.hasOwn(SOURCE_PLACES, slug);
/** Of a paper's page, where it was published, for a tag at a link to it: “BMJ Open Quality, 2024”. */
export const publishedIn = (slug) => { const it = publicationRecords[SOURCE_PLACES[slug]?.paper]; return it ? `${it.journal}, ${it.year}` : null; };

/** Where a source is named: [[page, [names of parts]]], in the order of the pages; '' is the page's own answer. */
const named = (sources, { places, more }, all = [].concat(sources)) => Object.keys(places).filter((slug) => !isSource(slug)).map((slug) => [slug, [
  ...new Set((more[slug] || []).filter((part) => part.from?.some((name) => all.includes(name))).map((part) => part.name || '').concat(places[slug].from.some((name) => all.includes(name)) ? [''] : [])),
]]).filter(([, parts]) => parts.length);
const linked = (slug, parts, title) => {
  const all = parts.filter(Boolean);
  return all.length ? all.map((part) => `[${part}](/questions/${slug}#${part})`).join(', ') : `[${title}](/questions/${slug})`;
};

/** The parts of the source pages, with at the end of each what rests on it here. `uses` marks that list: the search doesn't look in it, or every name on the site would be found twice. */
export function sourceParts(places, more) {
  const here = { places, more };
  return Object.fromEntries(Object.entries(PARTS).map(([slug, parts]) => {
    const { paper } = SOURCE_PLACES[slug];
    if (paper) {
      const rows = named(SOURCE_PLACES[slug].as, here).map(([page, its]) => [places[page].title, linked(page, its, 'The answer itself')]);
      return [slug, [...parts, { kind: 'table', name: 'Where we’ve used it', own: true, uses: true, heads: ['On the page', 'The parts that rest on it'], rows }]];
    }
    return [slug, parts.map(({ source, note, ...part }) => {
      const used = named(source, here).map(([page, its]) => linked(page, its, places[page].title)).join(', ');
      return { ...part, own: true, of: source, note: [note, used && `We’ve used this under: ${used}.`].filter(Boolean).join(' ') };
    })];
  }));
}
