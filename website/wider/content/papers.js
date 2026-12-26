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
    text: `What was known up to October 2021 about recording emergency care and reviewing it with the people who were there.

It can improve guideline adherence, documentation and teamwork, most of all when combined with training or an improvement programme. It’s still rarely routine. Trust, consent, confidentiality and equipment are what it depends on.

The review separates two uses. A recording can show what one person did. It can also be used by a whole team to understand how the work is really done, and that second use is what Neoflix is built on. How to turn what you see into lasting change was still open at the time.`,
  },
  {
    id: 'providers',
    text: `Interviews with 28 staff in Leiden, nearly all doctors and nurses. Twenty-one had been recorded, seven had only attended.

All of them saw the value: they noticed things they hadn’t known they did, and heard why the other profession works the way it does. Some were nervous beforehand, and all said they stopped noticing the camera. What it depends on, according to them: seeing the recording first, being able to say no, and a chair who keeps it respectful. Attending a few sessions before being recorded helped, nurses in particular.

One unit, and the interviewer was on the review team. The unit had reviewed recordings since 2014, but identifiable video with both professions in the room was new to everybody.`,
  },
  {
    id: 'recordreflectrefine',
    text: `What happens after a session. For nine months Leiden recorded three procedures, reviewed them every other week and followed up on what came out.

That was 120 points, each sent one of four ways: change a protocol or equipment, make training material, ask research or an expert, or share it as a tip. Seventy percent were tips, because it was variation between colleagues. Each procedure came round again after three months, so the team could see whether a change had held. Twenty-five needed another round. One became a time-out before procedures, which took up to six months.

It’s a single centre, and it describes the process. Effects on the babies weren’t measured.`,
  },
  {
    id: 'practicalguidance',
    text: `The one to read if you’re going to organise it. How Leiden set up its sessions, evaluated them for nine months, and adjusted its guideline: consent, preparation, the chair, keeping it safe to speak, and following up.

Of the 125 staff, 101 attended at least once and 80 recorded a procedure. Nobody refused to have a recording used. Six in ten questionnaires were filled in; nearly all were positive, and 97 percent said they felt safe enough to speak. Preparing a session took two to three hours.

The unit wasn’t new to recording, though it was new to sound, recognisable faces and mixed sessions. The effect on care wasn’t measured. The authors plan to.`,
  },
  {
    id: 'drivingresearch',
    text: `Non-invasive ventilation at birth only works if the vocal cords are open. This study looked at them with ultrasound in 20 infants under 30 weeks, during stabilisation. It was feasible in all of them.

In the eight who were apnoeic, the cords were closed for a median of 93 percent of the time during ventilation, and tidal volumes were lower when they were. In the twelve who were breathing, they closed between breaths and during breath holds, a median of 57 percent of the time. Part of that is useful: it helps to maintain lung volume.

The authors stress stimulating spontaneous breathing, and ask whether ventilation should be synchronised with the infant’s own breaths. The group is small, but the findings were consistent between infants.`,
  },
  {
    id: 'internationalcollab',
    text: `Leiden and Vienna reviewed recordings together, five times, online: one procedure per session, one recording from each unit.

They had compared their guidelines beforehand. The recordings showed differences that this had missed, such as the attention for non-pharmacological comfort. Nineteen were considered relevant. Seven led to a change or a new insight, and twelve to no change. The recordings were anonymised and only shared on screen. The paper includes a roadmap for other units.

The units chose their own recordings, some participants knew each other, and both had years of experience. Whether the changes lasted, or helped patients, wasn’t studied.`,
  },
];
