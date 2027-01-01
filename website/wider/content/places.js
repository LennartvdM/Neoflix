/**
 * places.js — what the second layer says, place by place. The one home of its text (node-safe, plain data).
 *
 * THE VOICE (the owner, 2026-12-25): "a casual business yet conversational tone for prose. No quirks or forced comedy", "the dry but
 * warm grounding". And on what came of it (2026-12-26): "The prose is quite jarring and inhumane."
 * And the same day: "you're talking to medical professionals who have some hesitant interest. You're not offering them a SAS".
 * "They're peers. They're academic and medical colleagues. They're Roby or Dana from the pitt. They have no time for tech startup bravado."
 * And on 2026-12-26 about "Leiden hasn't measured it and says it will": "a correct sentence but also one that is typical claude prose ...
 * it often overdoes it on points that aren't important enough to earn the resoluteness". So: weight follows importance. A minor fact
 * leans on another sentence (although, since, so, for instance); only what matters gets a sentence of its own. No row of short verdicts,
 * no paragraph that ends on one.
 * So: the answer first, then what they'd ask next, then stop. Colleague to colleague, in the terms they use themselves. What the units do, what came of it, what is uncertain; the judgement is
 * theirs. No persuading, no answering of objections, no reassuring, no telling them what to do or how they feel. A clinical detail says
 * more than a claim. Sentences that follow from each other, as somebody would tell it after a presentation.
 *
 * THE SHAPE is made for the Studio (TOGETHER.md): `text` is one markdown text, a blank line between paragraphs, and a link is
 * `[words](/questions/slug)` or `[words](/sheets/id)`: only where somebody reading that sentence would want to go there, at
 * most a few a page. No check may depend on what the words say, or how long they are: they will be changed.
 *
 * Every fact is from `from`; the words are ours. `open`: what the material doesn't answer. `sheets`: what goes with it
 * (sheets.js). `moments`: places in the session film, `at` in seconds, `still` in public/videos/session/. What is for whoever makes the pages, and never for a visitor, is in notes.js.
 */

import { FAQ, FAQ_PLACE } from './faq.js';
import { MADE, MADE_PLACE } from './made.js';
import { ADVICE, SOURCE_PLACES } from './sources.js';

/** A text's paragraphs; and one of them in pieces: strings, and `{ words, to }` for what leads somewhere. */
export const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
export const cut = (text) => text.split(/(\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((bit) => {
  const [, words, to] = bit.match(/^\[([^\]]+)\]\(([^)]+)\)$/) || [];
  return words ? { words, to } : bit;
});
export const bare = (text) => cut(text).map((bit) => bit.words || bit).join('');

/** What stands above them all, for a visitor. */
export const WELCOME = {
  title: 'Questions about recording and review',
  text: `Every other week, doctors and nurses of the neonatal unit in Leiden look back at recordings of their own work. They call it Neoflix. Units in Vienna, Philadelphia and Melbourne do something similar, each in its own way.

These are the questions that come up when colleagues hear about it, with what the four units do, what the studies found, and what isn’t known.`,
  // After pages/neoflix/content.js (contact) and the toolbox's first page.
  who: 'This comes out of the PhD research of Dr. Veerle Heesters at the neonatal department of Leiden University Medical Center, under the guidance of Professor Arjan te Pas and Dr. Ruben Witlox. The KNAW Van Walree Fund supported the website.',
  mail: 'info@neoflix.care',
};

export const GROUPS = [
  {
    name: 'What it is',
    intro: 'A session, what is known about the effect, and what it takes.',
    places: ['a-session', 'we-debrief', 'does-it-work', 'what-changed', 'what-it-costs'],
  },
  {
    name: 'In practice',
    intro: 'From the recording to the discussion.',
    places: ['what-is-recorded', 'the-first-look', 'the-room'],
  },
  {
    name: 'Consent and privacy',
    intro: 'Staff, families, and what happens to a recording.',
    places: ['being-recorded', 'the-staffs-say', 'the-familys-say', 'the-family-sees-it', 'kept-for', 'a-mistake'],
  },
  {
    name: 'Starting, and going on',
    intro: 'For heads of department, for a first recording, and for later.',
    places: ['to-decide', 'like-ours', 'how-to-begin', 'to-keep-going', 'other-uses', 'two-units', 'elsewhere'],
  },
  { name: 'About Neoflix', intro: 'Who pays for it, and what you may use.', places: [FAQ, MADE] },
  { name: 'Where it comes from', intro: 'The papers, and the advice from Leiden.', places: Object.keys(SOURCE_PLACES) },
];

export const PLACES = {
  'to-decide': {
    title: 'For a head of department',
    text: `What you’ll probably be asked for is a small trial: one procedure, a few volunteers, a phone or camera that belongs to the ward, and half an hour when both doctors and nurses are able to come.

What it brings is mostly practical, such as differences between colleagues that can be passed on as tips. The [evidence for guideline adherence](/questions/does-it-work#What the studies found) is reasonable, while the effect on patients is still an open question.

At the pace of Leiden, preparing the sessions takes about four to six hours a month, and somebody has to follow up on what comes out of them. In trauma centres in the United States that had stopped, [staff and support had been more of a problem](/questions/to-keep-going#Where it stopped) than legal worries. For units that still have to begin, [the legal department](/questions/how-to-begin#What holds other units back) seems to matter more.

The most important thing you can do beforehand is to agree that recordings will never be used to assess staff.`,
    open: 'What makes a neonatal unit stop, since the four on these pages all kept going.',
    from: ['Paper 3', 'Paper 4', 'Ellis 1999', 'Quick-start', 'Toolbox 3.1'],
  },
  'a-session': {
    title: 'What does a session look like?',
    text: `In Leiden it’s half an hour, at a time when both doctors and nurses can come. The chair shows a recording, or parts of one, and people talk about what they see, with those who were there filling in the rest.

The film from Leiden gives a fair impression, although it was made to explain Neoflix and has a voice-over for that reason. In it, Ruben goes back over a MIST, in which surfactant is given through a thin catheter while the baby breathes for itself. It was during an evening shift, and the catheter kept slipping back and the baby desaturated in the meantime. It’s in Dutch with English subtitles and takes about seven minutes, with the session itself starting around 1:54.`,
    moments: [
      { at: 57, still: 'first', text: 'Ruben goes through it with a colleague first, who asks what Ruben remembers.' },
      { at: 114, still: 'rules', text: 'The chair opens with the rules: be specific, describe the situation, and don’t judge.' },
      { at: 202, still: 'asks', text: 'A senior nurse asks Ruben, “How can it be that you just didn’t stop?”. The room goes quiet, and the chair asks for another way to put it.' },
      { at: 270, still: 'bend', text: 'A colleague asks about the bend in the catheter, and whether others do that too.' },
      { at: 340, still: 'form', text: 'The chair sums up, and asks everybody to fill in a few questions before they leave.' },
    ],
    open: 'What a session looks like in Vienna and Philadelphia.',
    from: ['film'],
    sheets: ['chair'],
  },
  'we-debrief': {
    title: 'We already debrief',
    text: `A recording mostly adds something where people remember it differently, or didn’t see it because they were busy with something else. The notes often don’t settle that. When they were compared with recordings of the same resuscitations, they turned out to be inaccurate quite often.

With the recording on the screen you can look up when ventilation was started, or who was talking to whom while you were watching the monitor. There’s some evidence that this helps. In one trauma centre, guideline adherence improved more after video review than after verbal feedback alone, and in a small study of newborn resuscitations [the teamwork improved somewhat](/questions/does-it-work#What the studies found). Among new doctors in Sydney who were learning to put on protective clothing it made [no clear difference](/questions/elsewhere#Where it made little difference) whether they looked at a recording or only talked it over.

A recording leaves things out as well. You can’t tell from a recording how full the unit was, or what had been agreed in the corridor just before, which is why you’d still want [the people who were there](/questions/the-first-look#From the recording to the session) in the discussion.`,
    open: 'How much it adds in a unit where debriefing already goes very well.',
    from: ['Paper 1', 'Wyer 2021'],
  },
  'does-it-work': {
    title: 'Does it work?',
    text: `For guideline adherence there’s reasonable evidence, while the effect on patients is still an open question.

Most teams that measured it saw improvement, particularly where review was combined with training. Not all did, though, and because something else was often introduced at the same time, it’s difficult to say what made the difference. Only a few studies looked at how the patients did.

The people who attend are mostly positive about it. In Leiden nearly all of the questionnaires were, although about four in ten were never filled in.`,
    open: 'Patient outcomes, and how long the changes last in neonatal care.',
    from: ['Paper 1', 'Root 2019', 'Skåre 2018', 'Rolston 2020', 'Paper 4'],
  },
  'what-it-costs': {
    title: 'What does it take?',
    text: `Mostly time: in Leiden about eleven hours of staff time for one session, most of it from the seventeen people who come for half an hour. The largest share for one person is the chair’s. Following up on what comes out of it is extra, and that’s easy to underestimate.

For equipment you can start with a phone that belongs to the ward. [Neoflix itself](/questions/about-neoflix#Is there a fee?) is free.`,
    open: 'What it costs in money for a unit like Leiden’s, whether the chair’s hours are paid time, and who covers the beds during a session.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Philadelphia'],
  },
  'a-mistake': {
    title: 'What if it captured a mistake?',
    text: `What people are afraid of is that it will be used against them: in court, or by their own hospital. That’s a reasonable fear, and we can’t take all of it away.

It isn’t clear whether a recording could be used as evidence in court. In some countries recordings for quality improvement have some protection by law, but that differs. So far, Leiden has been reviewing recordings since 2014 without any medicolegal problems, and as far as we know no other neonatal intensive care unit has reported any either. Ask your own legal department before the first recording.

What your hospital may do with it you can settle beforehand, on paper: for example that a recording [won’t be used to assess anybody](/sheets/agreement). An incident still has to be reported in the usual way, whether or not there is a recording.

The other worry is what it does to people to [work while they’re being watched](/questions/a-mistake#Being watched while you work). That has its own part below.

In practice, error is a smaller part of it than you might expect. Mostly it’s about colleagues who do the same thing in different ways.`,
    open: 'Whether a recording can be used in court where you work, and how it went when there really was a serious incident on one.',
    from: ['Paper 4', 'den Boer 2018', 'Paper 1', 'Paper 2', 'Paper 3', 'FAQ', 'Toolbox 1.1'],
  },
  'being-recorded': {
    title: 'Being recorded yourself',
    text: `In Leiden, a recording in which you can be recognised isn’t made or shown without you agreeing to it. You’re asked [three times](/questions/the-staffs-say#Asking three times, as in Leiden): beforehand, when you’ve seen it, and once more before a session. Below we go through it from the first question until it’s deleted.

People there saw things they did without being aware of it, and some took away a tip that they could use straight away.

If you’ve never been to a session, and there aren’t any where you work yet, [the film](/questions/a-session) shows what one is like.`,
    open: 'Whether everybody who agreed also felt free to refuse, which the researchers in Leiden wonder about themselves. And whether you can have the camera stopped halfway.',
    from: ['Paper 2', 'Paper 4', 'Leiden'],
  },
  'what-is-recorded': {
    title: 'What do you record?',
    text: `During the study, Leiden recorded stabilisation at birth, intubation and surfactant administration, and sterile line insertions, all of them things that doctors and nurses do together. By now they have recorded nine different procedures. For a first recording, something routine is probably easiest, with a phone that belongs to the ward, on a stand and with its notifications off.

What you get to see depends a lot on where the camera is. More angles show more, but they also take more time to set up, which is why Leiden kept it to one or two. Sound is worth the trouble, because a lot of what you’d want to discuss is in how people talk to each other.`,
    open: 'An easy way to save the monitor’s data together with the picture, other than filming the monitor, without special software.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Leiden', 'Vienna', 'Philadelphia', 'Melbourne'],
  },
  'the-first-look': {
    title: 'Who sees it first?',
    text: `In Leiden, the people who are in it. They go through the recording with the chair before anybody else sees it, which gives them the chance to explain what the camera missed and to think about what they’d like to ask the group. After that they decide whether it can be shown.

It does take time: preparing a session costs the chair two to three hours, with this included, and on a busy unit it would be tempting to skip. The staff who were interviewed valued it, though, and you can see why if the alternative is watching yourself for the first time in front of a full room.

Elsewhere it’s arranged more loosely. In one of the hospitals in Philadelphia staff can open the recordings and look at them on their own, and in Melbourne somebody who led a resuscitation can go through it [with a senior doctor](/questions/other-uses#Coaching in Melbourne) first.`,
    open: 'How much time it takes the people in the recording.',
    from: ['Paper 2', 'Paper 4', 'Weimar 2025', 'film', 'Philadelphia'],
    sheets: ['first-look'],
  },
  'the-room': {
    title: 'Who is in the room?',
    text: `In Leiden, everybody who provides hands-on care, so doctors and nurses together. It wasn’t always like that. Around 2018 there would be some fourteen doctors and a single nurse, and it only became more even after nurses had been invited explicitly, and the session was held in the afternoon at a time when both could come. People there say that this is a large part of what makes it worthwhile, because although they work at the same bedside, they seldom get to hear each other’s reasoning.

One of them [chairs](/sheets/chair), and opens with a few ground rules: be specific, describe rather than judge, and talk about what was done instead of who did it. The rules matter most when somebody is worried, as in the exchange from the film below. It’s about a procedure by Ruben, one of their colleagues. The senior nurse is asked to put it differently, and ends up with the same concern in a form that Ruben can answer.

Nearly everybody who filled in the questionnaire felt safe enough to speak. When people held back it was mostly because they felt inexperienced, and joining online didn’t make it any easier. It needs [attention for as long as you go on](/questions/to-keep-going#Once in a while, together).`,
    open: 'Whether mixed sessions work better than separate ones, which nobody has compared as far as we know.',
    from: ['Paper 4', 'Paper 2', 'Paper 3', 'film', 'Leiden'],
    sheets: ['afterwards'],
  },
  'the-staffs-say': {
    title: 'Is your team all right with it?',
    text: `In Leiden most people were, especially once they had been to a few sessions, and nurses in particular. Nobody there refused to have their recording shown, though the researchers point out that some may have felt obliged. That’s a reason to ask more than once.

How staff are asked differs, from three times in Leiden to being informed in one of the hospitals in Philadelphia. There’s [an agreement](/sheets/agreement) to put on paper what recordings won’t be used for, and [a separate page](/questions/being-recorded) for colleagues who have been asked themselves.`,
    open: 'Whether people feel free to say no, and how this goes in a neonatal unit that has never been recorded.',
    from: ['Paper 2', 'Paper 4', 'Leiden', 'Philadelphia'],
    sheets: ['team', 'agreement'],
  },
  'the-familys-say': {
    title: 'Is the family all right with it?',
    text: `This depends very much on the hospital and the country. As a rule none of the four asks parents separately for each recording that is made to improve care. How it’s arranged instead differs: a form for opting out, consent on admission, a waiver, or asking only when family can be seen in it.

The rules usually become stricter once people can be recognised, or when a recording is going to be used for research or for teaching elsewhere. Your privacy officer will know what applies. It helps to have this arranged beforehand, because in an acute situation there’s hardly ever time to ask. There are [a few sentences](/sheets/parents) you could use at the bedside.`,
    open: 'Whether parents in Leiden and Vienna are asked before a recording in which people can be recognised. The sources differ, and what they say is under “What the units ask”. And how this goes in practice when the patient is an adult who can speak for themselves. What some of them said about it is under “Outside neonatology”.',
    from: ['Leiden', 'Vienna', 'Philadelphia', 'Melbourne', 'Paper 1'],
    sheets: ['parents'],
  },
  'kept-for': {
    title: 'How long do you keep it?',
    text: `That differs a lot [between the units](/questions/like-ours#Side by side), from until it has been used in a session to seven years. In Leiden it depends on whether people can be recognised, and whether the recording is part of the medical record. In Melbourne it follows from the rules of the state. It’s useful to have decided on it before you begin. Staff will probably want to know as well. After an incident it may be different, because a recording might then [have to be kept](/questions/a-mistake#To ask your legal department).

Wherever you keep them, it’s best to use the hospital’s own systems and avoid USB sticks.`,
    open: 'How long Vienna keeps its recordings.',
    from: ['Leiden', 'Vienna', 'Philadelphia', 'Melbourne', 'Paper 4', 'Toolbox 9'],
  },
  'the-family-sees-it': {
    title: 'Can the family see it too?',
    text: `In Leiden and Vienna they can. Melbourne and one of the hospitals in Philadelphia don’t show recordings to parents.

If you’re concerned that it might lead to complaints, parents in Leiden who had watched a recording said that they appreciated it, and that it made them less likely to hold staff responsible if [something had gone wrong](/questions/a-mistake#If something goes wrong). It’s no way to prevent a complaint, though, and somebody who has one should hear where to go with it.

The team has learned from it too. After parents had told them what they had needed during those minutes, later recordings showed more attention for them.`,
    open: 'What parents outside Leiden think of it, and what the other hospital in Philadelphia does.',
    from: ['den Boer 2021', 'Paper 4', 'Paper 3', 'Paper 2', 'Leiden', 'Vienna', 'Philadelphia', 'Melbourne'],
  },
  'what-changed': {
    title: 'What changed because of it?',
    text: `Mostly small things, and a few that took months. Leiden wrote down what came up in the sessions, and after nine months that was 120 points. Seven in ten were colleagues doing the same thing in different ways, and those went round as tips. The rest led to training, a change in a protocol or equipment, or [a question for an expert](/questions/other-uses#From a recording to a study).

Not everything held the first time. Twenty-five points came back on a later recording and needed another round, as with the gloves further down this page. [Watching together with Vienna](/questions/two-units#Seven differences) led to a few more changes, in both units.`,
    open: 'Whether the changes made a difference to the babies.',
    from: ['Paper 3', 'Paper 6'],
    sheets: ['points'],
  },
  'like-ours': {
    title: 'How the four compare',
    text: `They have each arranged it differently, although all four are academic centres, so we can’t say much about how this would work in a smaller hospital.

[Melbourne](/sheets/melbourne) works with a single action camera. Over four and a half years they recorded 108 resuscitations and formally reviewed 37 of them, mostly with junior doctors, and used the highlights for a 45-minute film that is now part of their resuscitation training.

In [Leiden](/sheets/leiden), doctors and nurses review their daily work together, with recordings in which people can be seen and heard. Because of that a lot of attention goes into consent and preparation. Most of the studies on this site come from there, so it’s also the easiest one to read up on.

[Philadelphia](/sheets/philadelphia) is really two hospitals. Both have cameras in their resuscitation rooms, include it in the consent on admission, and delete recordings after a fixed number of days.

[Vienna](/sheets/vienna) records the widest range of procedures, from respiratory support to lumbar punctures and surgery, partly with eye-tracking glasses.

Further down each of them has a page of its own, with everything they say about how they do it and an address to write to.`,
    open: 'How a small hospital holds sessions for its own staff.',
    sheets: ['leiden', 'vienna', 'philadelphia', 'melbourne'],
    from: ['Leiden', 'Vienna', 'Philadelphia', 'Melbourne', 'Paper 4'],
  },
  'how-to-begin': {
    title: 'How do we start?',
    text: `It’s easiest with a few people from different professions who don’t mind being recorded first. Take a routine procedure and a phone that belongs to the ward, and watch it afterwards with the people who were there. Management, legal and IT need to be involved early on.

Below we go through it one step at a time. You don’t have to call it Neoflix, by the way. Leiden picked that name because it sounded positive. There’s no fee and nothing to sign up for either, and what else people ask about Neoflix itself is in [the FAQ](/questions/about-neoflix).`,
    open: 'How it goes when one person wants it and the others don’t. Nobody has described that, as far as we know.',
    from: ['Quick-start', 'Paper 2', 'Hill 2026'],
    sheets: ['overview', 'proposal'],
  },
  'to-keep-going': {
    title: 'How do you keep it going?',
    text: `Not much is known about why it lasts in one unit and not in another. Trauma centres that had stopped mentioned too little support from the staff and too few people to run it, but centres that carried on were short of people as well. So we can only offer what [the four](/questions/like-ours) do, and mostly what Leiden does.

There it doesn’t depend on one person. Several doctors and nurses can chair, a small group keeps an eye on how the sessions are going, and everybody hears what came of them.

It has also grown. Their study covered three kinds of procedure, and by around 2023 they had recorded nine. The advice from there is to let colleagues set the pace, because once it feels imposed they’re less likely to come up with ideas of their own.

What needs attention again after a while is whether people still feel safe. According to one of the consultants in Leiden that matters more the longer you do it, because people start paying less attention to it.`,
    open: 'What makes a neonatal unit stop, and how it goes in Leiden without a researcher who organises it.',
    from: ['Paper 2', 'Paper 4', 'Ellis 1999', 'FAQ'],
  },
  'other-uses': {
    title: 'What else can you use it for?',
    text: `For teaching mostly, and now and then a recording is the beginning of a study.

Melbourne has gone furthest with teaching. Highlights of their recordings are part of the hospital’s own resuscitation training, and most of their sessions are for junior doctors. In Leiden, examples of clear communication went into the newborn life support course.

A recording that was made to improve care can’t simply be used for something else, though. When it leaves your own unit, or is going to be used for research, [families](/questions/the-familys-say#What the units ask) and staff usually have to be asked again, although the units differ in this. So it helps to think about this before you delete everything.`,
    open: 'Whether babies are better off when staff have been taught with recordings.',
    from: ['Leiden', 'Vienna', 'Philadelphia', 'Melbourne', 'Paper 3', 'Paper 5'],
  },
  'two-units': {
    title: 'Can two units watch together?',
    text: `Leiden and Vienna have done it five times, in online sessions of half an hour to an hour. Each time they picked one procedure, compared their guidelines beforehand, and then watched a recording from either side.

What they saw went beyond what was in the guidelines, for instance in how much attention there was for a baby’s comfort. They noted nineteen relevant differences, of which seven led to a change or a new insight. In the other cases both kept doing what they did.

The recordings were anonymised and only shared on screen, so they never left the hospital. It did take a fair amount of organising, and both units already had years of experience with [their own sessions](/questions/the-room), so it’s probably something for later.`,
    open: 'Whether the changes lasted, and whether it works for units with less experience.',
    from: ['Paper 6'],
  },
  elsewhere: {
    title: 'Outside neonatology',
    text: `We can only speak from experience about neonatal units, since that’s what [all four of them](/questions/like-ours) are. Recording and review has been studied in other places as well, including trauma, obstetrics, paediatrics and resuscitation teams, and some of that work goes back to the 1960s.

Much of what you’ll find here is about working with colleagues, such as [asking for their consent](/questions/the-staffs-say#Asking three times, as in Leiden), [watching it with them first](/questions/the-first-look#From the recording to the session) and [discussing each other’s work](/questions/the-room), and we’d expect that to be much the same elsewhere. There’s [a trauma team that was asked about it](/questions/the-staffs-say#In a team that was new to it) before and after they began. Consent from patients is different, because yours can often speak for themselves. Further down is what some of them said when they were asked.

If you try it in your own field, we’d be interested to hear how it went.`,
    open: 'How it goes in a unit outside neonatal care that has begun with these pages.',
    from: ['Paper 1', 'Toolbox 1.3'],
  },
  [FAQ]: FAQ_PLACE,
  [MADE]: MADE_PLACE,
  ...SOURCE_PLACES,
};

/** Where they can be read, as far as travelling/places.js (SOURCES) doesn't say so already. */
export const LINKS = {
  'Toolbox 9.2': '/toolbox/level-2-in-action/9.-after-the-intervention/9.2-simple-video-editing',
  GDPR: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj', 'Hollnagel 2015': 'https://www.england.nhs.uk/signuptosafety/wp-content/uploads/sites/16/2015/10/safety-1-safety-2-whte-papr.pdf',
  Leiden: '/sheets/leiden', Vienna: '/sheets/vienna', Philadelphia: '/sheets/philadelphia', Melbourne: '/sheets/melbourne', units: '/questions/like-ours', FAQ: `/questions/${ADVICE}#What people asked them`, 'Quick-start': `/questions/${ADVICE}#Starting, in short`,
  'BMJ Open Quality 2024': 'https://doi.org/10.1136/bmjoq-2023-002588',
  'Paper 5': '/publications/driving-research',
  'Root 2019': 'https://doi.org/10.3389/fped.2019.00294',
  'Dewar 2019': 'https://doi.org/10.29045/14784726.2019.09.4.2.4',
  'den Boer 2018': 'https://doi.org/10.1136/archdischild-2017-314191', 'den Boer 2021': 'https://doi.org/10.1136/archdischild-2020-320059',
  'Weimar 2025': 'https://doi.org/10.1038/s41390-024-03602-9', 'Ni 2025': 'https://asmr.org.au/wp-content/uploads/2025/07/ASMR_VIC-ASM_31072025.pdf',
  'Robbrecht 2025': 'https://doi.org/10.1186/s12909-024-06515-7', 'Rolston 2020': 'https://doi.org/10.1161/JAHA.119.014420', 'Murray 2025': 'https://doi.org/10.1136/tsaco-2024-001621', 'Hill 2025': 'https://doi.org/10.1038/s41372-025-02240-1',
  'Holm-Hansen 2022': 'https://doi.org/10.1136/bmjopen-2021-060642', 'Dainty 2021': 'https://doi.org/10.1002/aet2.10714',
  'Skåre 2018': 'https://doi.org/10.1016/j.resuscitation.2018.07.013', 'Nadler 2011': 'https://doi.org/10.1136/bmjqs.2010.043547', 'Scherer 2003': 'https://doi.org/10.1016/S0002-9610(03)00062-X', 'Raphael 2019': 'https://doi.org/10.1016/j.gie.2019.04.237', 'Brooks 2021': 'https://doi.org/10.1111/ijcp.14525',
  'Hill 2026': 'https://doi.org/10.1038/s41372-026-02733-7', 'Ellis 1999': 'https://doi.org/10.1016/s0736-4679(99)00048-7', 'Succar 2024': 'https://doi.org/10.1097/ta.0000000000004408', 'Campbell 2023': 'https://doi.org/10.1186/s41077-023-00263-2', 'Ravid 2022': 'https://doi.org/10.1111/peps.12514',
  'Ho 2019': 'https://doi.org/10.1186/s12909-019-1905-3', 'Boss 2016': 'https://doi.org/10.1097/pcc.0000000000000617',
  'Gallant 2022': 'https://doi.org/10.1097/sla.0000000000004759', 'Walsh 2023': 'https://doi.org/10.1093/bjsopen/zrad063',
  'Odongkara 2020': 'https://doi.org/10.1080/16549716.2020.1743496', 'Othman 2026': 'https://doi.org/10.1016/j.jss.2026.11.021',
  'Olson 2022': 'https://doi.org/10.3389/fped.2022.952489',
  'Hor 2014': 'https://doi.org/10.1136/bmjqs-2014-002835', 'Wyer 2024': 'https://doi.org/10.1089/hs.2023.0165', 'Wyer 2021': 'https://doi.org/10.1136/bmjopen-2021-052985',
  film: 'https://player.vimeo.com/video/1031329353?h=055dbf5101&dnt=1',
  'Toolbox 1.1': '/toolbox/level-1-fundamentals/1.-preproduction/1.1-beyond-the-procedure',
  'Toolbox 1.3': '/toolbox/level-1-fundamentals/1.-preproduction/1.3-history-of-videorecording-in-healthcare',
  'Toolbox 1.4': '/toolbox/level-1-fundamentals/1.-preproduction/1.4-unburdening-the-process',
  'Toolbox 2.1': '/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.1-pioneer-team',
  'Toolbox 5.1': '/toolbox/level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent',
  'Toolbox 5.3': '/toolbox/level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations',
  'Toolbox 3.3': '/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.3-small',
  'Toolbox 7.2': '/toolbox/level-2-in-action/7.-creating-footage/7.2-clear-audio',
  'Toolbox 8.1': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.1-positioning',
  'Toolbox 8.3': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.3-during-recording',
  'Toolbox 8.2': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.2-settings',
  'Toolbox 11.1': '/toolbox/level-2-in-action/11.-lets-neoflix/11.1-getting-the-most-out-of-your-neoflix-session',
  'Toolbox 11.3': '/toolbox/level-2-in-action/11.-lets-neoflix/11.3-tasks-of-the-chair',
  'Toolbox 13': '/toolbox/level-2-in-action/13.1-the-neoflix-approach',
  'Toolbox 13.1': '/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.1-protocol-or-equipment-adjustment',
  'Toolbox 13.2': '/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.2-input-for-research',
  'Toolbox 13.4': '/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.4-development-of-training-programs-or-educational-material',
  'Toolbox 14': '/toolbox/level-2-in-action/14.-education-and-training',
  'Toolbox 15': '/toolbox/level-2-in-action/15.-recordings-for-research',
  'Toolbox 16': '/toolbox/level-2-in-action/16.-tool-for-implementing-new-practices',
  'Toolbox 17': '/toolbox/level-3-growth/17.-continuous-improvement',
  'Toolbox 1.2': '/toolbox/level-1-fundamentals/1.-preproduction/1.2-use-cases',
  'Toolbox 2.2': '/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.2-gaining-team-buy-in',
  'Toolbox 18': '/toolbox/level-3-growth/18.-expanding-your-video-program',
  'Toolbox 9': '/toolbox/level-2-in-action/9.-after-the-intervention',
};

/** What each of `from` is called: what it is, since a number says nothing to a visitor (and the toolbox has none any more, on the Studio's branch). */
export const NAMES = {
  'Toolbox 9.2': 'Advice in the old toolbox: simple editing',
  GDPR: 'The European privacy rules, GDPR (2016)', 'Hollnagel 2015': 'From Safety-I to Safety-II, Hollnagel (2015)',
  'Paper 1': 'Review of the literature (2022)', 'Paper 2': 'What staff make of it, interviews (2024)', 'Paper 3': 'Record, reflect and refine (2024)',
  'Paper 4': 'The guideline (2024)', 'Paper 5': 'The vocal cords (2024)', 'Paper 6': 'Leiden and Vienna together (2026)',
  'Root 2019': 'Guideline and documentation, Root (2019)',
  'Dewar 2019': 'Cameras worn by ambulance staff, Dewar (2019)',
  'den Boer 2018': 'Ethical dilemmas, den Boer (2018)', 'den Boer 2021': 'Reviewing with parents, den Boer (2021)',
  'Weimar 2025': 'What staff in Melbourne make of it, Weimar (2025)', 'Ni 2025': 'One-to-one coaching in Melbourne, Ni (2025, conference abstract)',
  'Robbrecht 2025': 'Review of video for doctors in training, Robbrecht (2025)', 'Rolston 2020': 'Cardiac arrest in the emergency department, Rolston (2020)', 'Murray 2025': 'A trauma team before and after, Murray (2025)', 'Hill 2025': 'Intubation attempts on video, Hill (2025)',
  'Holm-Hansen 2022': 'Recording in a district hospital, Holm-Hansen (2022)', 'Dainty 2021': 'What staff thought beforehand, Dainty (2021)',
  'Skåre 2018': 'Newborns in Norway, Skåre (2018)', 'Nadler 2011': 'Teamwork at resuscitations, Nadler (2011)', 'Scherer 2003': 'Trauma teams, Scherer (2003)', 'Raphael 2019': 'The time-out in endoscopy, Raphael (2019)', 'Brooks 2021': 'Cardiac arrest, Brooks (2021)',
  'Hill 2026': 'Survey of units in the United States, Hill (2026)', 'Ellis 1999': 'Survey of trauma centres, Ellis (1999)', 'Succar 2024': 'Trauma video review and the law, Succar (2024)', 'Campbell 2023': 'What staff thought of recording operations, Campbell (2023)', 'Ravid 2022': 'Being monitored at work, Ravid (2022)',
  'Ho 2019': 'Recorded appointments, looked at by colleagues, Ho (2019)', 'Boss 2016': 'Conversations with parents, Boss (2016)',
  'Gallant 2022': 'What patients think of recording, Gallant (2022)', 'Walsh 2023': 'Recording operations, a review, Walsh (2023)',
  'Odongkara 2020': 'Practising in Uganda, Odongkara (2020)', 'Othman 2026': 'Trauma teams, a review, Othman (2026)',
  'Olson 2022': 'Recording in Uganda and Vietnam, Olson (2022)',
  'Hor 2014': 'An open ward in Sydney, Hor (2014)', 'Wyer 2024': 'A protocol acted out, Wyer (2024)', 'Wyer 2021': 'Protective clothing, Wyer (2021)',
  Leiden: 'Leiden about itself', Vienna: 'Vienna about itself', Philadelphia: 'Philadelphia about itself', Melbourne: 'Melbourne about itself', units: 'The four units about themselves', film: 'The session film', FAQ: 'Advice from Leiden: what people asked', 'Quick-start': 'Advice from Leiden: starting, in short',
  'BMJ Open Quality 2024': 'The paper, in BMJ Open Quality (2024)',
  'Toolbox 1.1': 'Advice in the old toolbox: beyond the procedure', 'Toolbox 1.3': 'The history of recording, in the old toolbox', 'Toolbox 1.4': 'The studies in the old toolbox', 'Toolbox 2.1': 'Advice in the old toolbox: a pioneer team', 'Toolbox 2.3': 'Advice in the old toolbox: resources and a sample protocol',
  'Toolbox 3.1': 'Advice from Leiden: making it safe', 'Toolbox 3.2': 'Advice in the old toolbox: keeping it simple', 'Toolbox 3.3': 'Advice in the old toolbox: starting small', 'Toolbox 5.1': 'Advice in the old toolbox: asking for consent', 'Toolbox 5.3': 'Advice in the old toolbox: privacy', 'Toolbox 6': 'Advice in the old toolbox: recording equipment', 'Toolbox 7.2': 'Advice in the old toolbox: clear audio', 'Toolbox 8.1': 'Advice in the old toolbox: where the camera goes', 'Toolbox 8.2': 'Advice in the old toolbox: camera settings', 'Toolbox 8.3': 'Advice in the old toolbox: during the recording', 'Toolbox 9': 'Advice in the old toolbox: after the recording',
  'Toolbox 13': 'Advice in the old toolbox: what to do with a point', 'Toolbox 13.1': 'Advice in the old toolbox: the example of the gloves', 'Toolbox 13.3': 'Advice in the old toolbox: learning from variety', 'Toolbox 13.2': 'Advice in the old toolbox: a question for research', 'Toolbox 13.4': 'Advice in the old toolbox: training that came out of it',
  'Toolbox 14': 'Advice in the old toolbox: education and training', 'Toolbox 15': 'Advice in the old toolbox: recordings for research', 'Toolbox 16': 'Advice in the old toolbox: introducing something new', 'Toolbox 17': 'Advice in the old toolbox: going on improving', 'Toolbox 1.2': 'Advice in the old toolbox: examples of use', 'Toolbox 2.2': 'Advice in the old toolbox: bringing the team along',
  'Toolbox 18': 'Advice in the old toolbox: together with another unit', 'Toolbox 10': 'Advice in the old toolbox: watching it first', 'Toolbox 11.1': 'Advice in the old toolbox: a good session', 'Toolbox 11.3': 'Advice in the old toolbox: tasks of the chair',
};
