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
const GUIDELINE = publicationSlugs.practicalguidance;

export const SOURCE_PLACES = {
  [GUIDELINE]: {
    paper: 'practicalguidance',
    title: 'The guideline',
    text: `${intro('practicalguidance')}

[The whole of it on one page](/sheets/overview) is there to print, and [How do we start?](/questions/how-to-begin) goes through it step by step.`,
    open: 'Whether care got better because of it. The authors want to study that next.',
    from: ['BMJ Open Quality 2024'],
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
  [GUIDELINE]: [
    itself('practicalguidance'),
    {
      kind: 'table', name: 'In numbers', heads: ['', 'Nine months in Leiden'],
      rows: [
        ['Sessions', 'Eighteen: six about stabilisation at birth, six about intubation or surfactant, and six about line insertions.'],
        ['Who came', 'Seventeen people on average, of whom eight were nurses and seven doctors or other medical staff. In the study before this one it had been fourteen medical staff and one nurse.'],
        ['Who took part', 'Of the 125 members of staff, 101 came at least once and 80 recorded a procedure.'],
        ['Who said no', 'Nobody, to having a recording used.'],
        ['What they thought of it', 'Of the 179 questionnaires 177 were positive. At 297 attendances, about four in ten weren’t filled in.'],
        ['Safe enough to speak', '173 of the 179 thought so. What held people back most was feeling inexperienced.'],
        ['Preparing a session', 'Two to three hours for the chair, with watching it beforehand included.'],
      ],
      from: ['BMJ Open Quality 2024'],
    },
    quote('Although no one objected to the use of their recordings for the review sessions, we are not sure whether participants felt duty-bound. Further studies are needed to investigate this.', 'on the fact that nobody refused', 'BMJ Open Quality 2024'),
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
      from: ['BMJ Open Quality 2024'],
    },
    quote('The viewing of a video with the participants prior to the session gave the necessary context and was considered a success factor and an important precondition for a safe learning environment.', 'on watching it first', 'BMJ Open Quality 2024'),
    {
      kind: 'list', name: 'What to bear in mind',
      lines: [
        'It’s one unit, where people were used to recordings already. Sound, recognisable faces and mixed sessions were new to everybody, though.',
        'Recording was voluntary, so the procedures that were recorded may not be typical.',
        'The questionnaires say what people thought of the sessions, and not what the sessions did for patients.',
        'The people who evaluated the sessions had set them up as well. That’s why everybody could also answer anonymously.',
      ],
      from: ['BMJ Open Quality 2024'],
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
      kind: 'table', name: 'What people asked them', source: 'FAQ', heads: ['', 'What Leiden answered'],
      rows: [
        ['What if a mistake is recorded?', 'Report it as you would without a recording. Ask a legal expert whether it could be used in court, since that differs by region. Recordings are for learning and for improving care, and for nothing else.'],
        ['Could staff get into legal trouble?', 'They don’t know whether a recording can be used in a legal case. It hadn’t happened since they began in 2014.'],
        ['How do you meet the privacy rules?', 'Explain what it’s for, how it’s used and protected, and that people have a right to see it or have it deleted. Ask for consent in writing, and go to your data protection officer if you need to.'],
        ['What if there’s no time to ask?', 'The law allows for exceptions in an emergency. Which ones differs, so ask a legal adviser or an ethics committee where you work.'],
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
export const SOURCE_HOMES = [['together', GUIDELINE], ['offer', ADVICE]];
export const isSource = (slug) => Object.hasOwn(SOURCE_PLACES, slug);
/** Of a paper's page, where it was published, for a tag at a link to it: “BMJ Open Quality, 2024”. */
export const publishedIn = (slug) => { const it = publicationRecords[SOURCE_PLACES[slug]?.paper]; return it ? `${it.journal}, ${it.year}` : null; };

/** Where a source is named: [[page, [names of parts]]], in the order of the pages; '' is the page's own answer. */
const named = (source, { places, more }) => Object.keys(places).filter((slug) => !isSource(slug)).map((slug) => [slug, [
  ...new Set((more[slug] || []).filter((part) => part.from?.includes(source)).map((part) => part.name || '').concat(places[slug].from.includes(source) ? [''] : [])),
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
      const source = { practicalguidance: 'Paper 4' }[paper];
      const rows = named(source, here).map(([page, its]) => [places[page].title, linked(page, its, 'The answer itself')]);
      return [slug, [...parts, { kind: 'table', name: 'Where we’ve used it', own: true, uses: true, heads: ['On the page', 'Under'], rows }]];
    }
    return [slug, parts.map(({ source, note, ...part }) => {
      const used = named(source, here).map(([page, its]) => linked(page, its, places[page].title)).join(', ');
      return { ...part, own: true, of: source, note: `${note ? `${note} ` : ''}We’ve used this under: ${used}.` };
    })];
  }));
}
