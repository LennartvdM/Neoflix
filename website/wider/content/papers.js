/**
 * papers.js — new wording for the introductions to the six papers: an offer, not on the site. They are the researcher's to take, change or
 * leave: the introductions live in pages/publications/content.js, which is edited in the Studio (TOGETHER.md). Same `id`s as there, and
 * one markdown text each, so that a text can go in as `content` as it is.
 *
 * Why: whoever follows a source from one of these pages lands there, and those texts promise more than the papers do ("revolutionize",
 * "undeniable", "blueprint"). Here each says what was asked, what was done, what came out, and what it can't tell you.
 * Facts from system/content/readings/. Papers 2 and 3 are under a publisher's licence: own words only, and these are.
 */
export const PAPERS = [
  {
    id: 'narrative',
    text: `This is the place to start if you want to know what had been found out before Neoflix. It brings together the research up to October 2021 on recording emergency care and watching it back with the people who were there.

Teams that do this follow guidelines better, keep better records and work together better. Even so, it is rarely part of the routine. What gets in the way is mostly practical and human: people have to trust it, consent has to be arranged properly, recordings have to stay confidential, and the equipment has to work.

The second half describes how the unit in Leiden did it at the time, and what it wanted to try next.

It is a review of other people’s studies, and most of those looked at whether guidelines were followed or skills improved. How to turn what you see into lasting change was still an open question. The later papers take that up.`,
  },
  {
    id: 'providers',
    text: `What is it like to be recorded at work, and then to watch it with your colleagues? For this study 28 doctors and nurses in Leiden were interviewed. Twenty-one of them had been recorded, and the other seven had only come to the sessions.

All of them saw the value of it. They noticed things they hadn’t known they did, picked up tips from each other, and came to understand why the other profession works the way it does. Some were nervous beforehand, and everybody said they forgot about the camera once the work began.

They were also clear about what it takes: seeing the recording first, being able to say no, and a chair who keeps the conversation respectful. The paper turns this into a plan for units that want to begin.

Keep in mind that this is one unit, which had been reviewing recordings since 2014, and that the interviewer was part of the team that ran the sessions. The authors say themselves that it still has to be tried elsewhere.`,
  },
  {
    id: 'recordreflectrefine',
    text: `Watching a recording together is one thing. This study is about what happens next. For nine months the unit in Leiden recorded three procedures, discussed them every other week, and kept track of everything that could be better.

That came to 120 points. Seventy percent were colleagues doing the same thing in different ways, and those were passed on as tips. The others led to training, to a change in a protocol or a piece of equipment, or to a question for research or an expert.

Because every procedure came round again after three months, the team could see on a later recording whether a change had held. Twenty-five points needed another round. One of them grew into a short time-out before each procedure, which took up to six months to get right.

The study counted what was noticed and what was done about it. It didn’t measure whether procedures went better, or whether babies were better off.`,
  },
  {
    id: 'practicalguidance',
    text: `If you are going to organise this yourself, this is the paper to read. It describes how the unit in Leiden set up its sessions, evaluated them for nine months with a group from different professions, and adjusted its guideline along the way.

It is specific about things you will run into: how to ask for consent, how to prepare a session, what the chair does, how to keep it safe to speak, and how to make sure something is done with what comes up. Preparing one session took two to three hours.

Of the 125 people on the unit, 101 came at least once and 80 recorded a procedure. Of the 179 questionnaires that were filled in, 177 were positive. That is 61 percent of what could have been filled in, so we don’t know what the others thought.

The unit already had experience with recordings, though not with sound, recognisable faces, and doctors and nurses together. A unit that starts from nothing may find it harder.`,
  },
  {
    id: 'drivingresearch',
    text: `This one isn’t about sessions with colleagues. It shows another thing recordings are good for, and that is research. Babies who are born very early often need help with breathing, and that help is given through a mask, without a tube. It only works if the air can get past the vocal cords.

The researchers looked at the vocal cords with ultrasound in 20 babies born before 30 weeks, while they were being cared for in the first minutes after birth. It could be done in all of them without getting in the way.

In babies who weren’t breathing yet, the vocal cords were typically closed for 93 percent of the time, even though they were being given air. In babies who were breathing, they closed between breaths, and that added up to 57 percent of the time.

It is a small study, set up to find out whether this could be seen at all. What to do about it at the bedside is a question for further research.`,
  },
  {
    id: 'internationalcollab',
    text: `Leiden and Vienna both watch recordings of their own work. In this study they did it together, five times, online, with a recording from each side of the same procedure.

Beforehand they wrote down how each unit does it. Together they found nineteen differences that mattered. Seven led to a change or a new insight in one of the units or both. The others stayed as they were, because there is often more than one good way.

The recordings were made anonymous and never left the hospital: each side only shared its screen. The paper ends with a roadmap for units that want to do the same.

The two units chose their own recordings, so these may show them at their best, and some of the people already knew each other. Both also had years of experience. The study doesn’t tell us whether patients were better off, or whether the changes lasted.`,
  },
];
