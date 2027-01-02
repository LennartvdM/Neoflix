/**
 * papers.js — new wording for the introductions to the six papers: an offer, not on the site. They are the researcher's to take, change or
 * leave: the introductions live in pages/publications/content.js, which is edited in the Studio (TOGETHER.md). Same `id`s as there, and
 * one markdown text each, so that a text can go in as `content` as it is.
 *
 * Why: whoever follows a source from one of these pages lands there, and those texts promise more than the papers do ("revolutionize",
 * "undeniable", "blueprint"). Here each says what was done, what came out and what wasn't studied, in the terms of the field.
 * Read beside the papers by somebody else as well (round 34).
 * Facts from system/content/readings/. Papers 2 and 3 are under a publisher's licence: own words only, and these are.
 */
export const PAPERS = [
  {
    id: 'narrative',
    text: `A review of what was known, up to October 2021, about recording emergency care and going over it with the people who were there.

It can improve guideline adherence, documentation and teamwork, particularly in combination with training or an improvement programme. Even so it’s rarely part of the routine, and the review goes into what that depends on: trust, consent, confidentiality and equipment that works.

It also distinguishes between using a recording to look at what one person did, and using it with a whole team to understand how the work is really done. The unit in Leiden wanted to go on with the second, and that became Neoflix. How to turn what you see into lasting change was still an open question at the time.`,
  },
  {
    id: 'providers',
    text: `For this study 28 members of staff in Leiden were interviewed, nearly all of them doctors and nurses. Twenty-one had been recorded, and the others had only attended.

They all saw the value of it, for instance because they noticed things they hadn’t been aware of, or heard why the other profession works the way it does. Several had been nervous, but said that they forgot about the camera. What mattered to them was seeing the recording first, being able to say no, and a chair who keeps the discussion respectful. Attending a few sessions before being recorded also helped, especially for nurses.

It concerns a single unit, and the interviewer was part of the review team. The unit had been reviewing recordings since 2014, although identifiable video with both professions in the room was new to everybody.`,
  },
  {
    id: 'recordreflectrefine',
    text: `This study is about what happens after a session. For nine months the unit in Leiden recorded three procedures, reviewed them every other week, and followed up on whatever came out.

That amounted to 120 points, each of which went one of four ways: a change in a protocol or equipment, training material, a question for research or an expert, or a tip for colleagues. Seventy percent were tips, because they came down to variation between people. As each procedure came round again after three months, the team could see whether a change had held, and 25 points needed another round. One of those developed into a time-out before procedures, which took up to six months.

It describes how improvement took shape in one centre, and wasn’t designed to measure effects on the babies.`,
  },
  {
    id: 'practicalguidance',
    text: `If you’re planning to organise this yourself, this is probably the most useful of the six papers. It describes how the unit in Leiden set up its sessions and adjusted its guideline over nine months, including consent, preparation, the role of the chair, safety and follow-up.

Of the 125 members of staff, 101 attended at least once and 80 were recorded, and nobody refused to have a recording used. Nearly all of the questionnaires were positive, with about six in ten filled in, and most people felt safe enough to speak. Preparing a session took two to three hours.

The unit had been reviewing recordings every week since 2014, though without sound or recognisable faces, and mostly with doctors. The effect on care itself is something the authors want to study next.`,
  },
  {
    id: 'drivingresearch',
    text: `Non-invasive ventilation at birth hardly works when the vocal cords are closed. In this study they were visualised with ultrasound in 20 infants under 30 weeks during stabilisation, which turned out to be feasible in all of them.

In the eight infants who were apnoeic, the cords were closed for a median of 93 percent of the time during ventilation, with lower tidal volumes when they were. In the twelve who were breathing they closed between breaths and during breath holds, for a median of 57 percent of the time, which is partly functional because it helps to maintain lung volume.

The authors conclude that stimulating spontaneous breathing is important, and raise the question whether ventilation should be synchronised with the infant’s own breaths. The group was small, although the findings were consistent between infants.`,
  },
  {
    id: 'internationalcollab',
    text: `Leiden and Vienna reviewed recordings together in five online sessions, each about one procedure and with a recording from each unit.

Although they had compared their guidelines beforehand, the recordings brought up differences that this had missed, such as the attention for non-pharmacological comfort. Nineteen were considered relevant, and seven of those led to a change or a new insight. What could identify a patient was taken out, the recordings were only shared on screen, and the paper includes a roadmap for units that would like to try the same.

The units selected their own recordings, some of the participants already knew each other, and both had years of experience, which may have made it easier. Whether the changes lasted, or helped patients, wasn’t part of the study.`,
  },
];
