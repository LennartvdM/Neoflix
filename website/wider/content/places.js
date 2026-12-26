/**
 * places.js — what the second layer says, place by place. The one home of its text (node-safe, plain data).
 *
 * THE VOICE (the owner, 2026-12-25): "a casual business yet conversational tone for prose. No quirks or forced comedy", "the dry but
 * warm grounding". And on what came of it (2026-12-26): "The prose is quite jarring and inhumane."
 * And the same day: "you're talking to medical professionals who have some hesitant interest. You're not offering them a SAS".
 * So: colleague to colleague, in the terms they use themselves. What the units do, what came of it, what is uncertain; the judgement is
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
    places: ['to-decide', 'like-ours', 'how-to-begin', 'two-units', 'elsewhere'],
  },
];

export const PLACES = {
  'to-decide': {
    title: 'For a head of department',
    text: `Then somebody in your department probably wants to record part of the work and watch it back with colleagues. What they need from you to begin with is modest: a trial with one procedure, a few volunteers, a camera or phone that belongs to the ward, and a short session at a time when both doctors and nurses can come.

What you can expect is a steady supply of small, practical improvements. In nine months Leiden noted 120 of them. Most were colleagues picking up how somebody else does the same thing, and ten led to a change in a protocol or a piece of equipment. There is also evidence that [people follow guidelines more closely](/questions/does-it-work). Whether patients are better off is still [an open question](/questions/does-it-work).

[What it costs](/questions/what-it-costs) is mainly time: two to three hours for whoever prepares a session, half an hour for everybody who comes, and somebody who follows up on what was said. At the pace of Leiden, with a session every other week and seventeen people in it, that comes to four to six hours a month for whoever prepares, and about seventeen hours for everybody else together. The time to prepare has to come from you. If it is left to spare hours, we wouldn’t count on it lasting.

The [legal and privacy questions](/questions/a-mistake) need an answer before the first recording. Most of them can be settled with your own legal and privacy officers. One can’t be, for now: whether a recording could be used in court. Trust is not something they can arrange for you. People need to know that a recording will never be used to assess them, and you are the one who can promise that and keep to it.

There are good reasons to wait. If you can’t make that promise, if nobody can be given the time to prepare, or if people in the team are in conflict with each other and a recording could be used in it, we would deal with that first. This is our own advice and not something that has been studied.

If you say yes, agree on a date to look at it again together, and on what you will look at: whether people came, whether they felt safe to speak, and whether anything changed on the ward. And do come to a session yourself; the rules are the same for everybody. If you want to see one before you decide, [there is a film of seven minutes](/questions/a-session).`,
    open: 'What makes a unit stop. What we know comes from four units that kept going, and not from any that gave up.',
    from: ['Paper 3', 'Paper 4', 'Toolbox 2.3', 'Toolbox 3.2'],
    sheets: ['proposal'],
  },
  'a-session': {
    title: 'What does a session look like?',
    text: `There is a short film about one, made by the unit in Leiden, with a voice that explains what you see. It takes less than seven minutes. Doctors and nurses look back at how Ruben, one of the doctors, gave a very small baby medicine for the lungs through a thin catheter. They speak Dutch, with English subtitles.

You don’t need to know the procedure to follow it. What is worth watching is how people talk to each other: who begins, what the chair does, and what happens when a remark comes out too sharply. Not everything in it goes smoothly.

If you only have two minutes, start at the third of these moments.`,
    moments: [
      { at: 57, still: 'p023', text: 'Ruben watches his recording with one colleague first. The question is what he remembers, and not what he did wrong.' },
      { at: 114, still: 'p047', text: 'The chair opens with the rules: be specific, describe the situation, and don’t judge.' },
      { at: 202, still: 'p078', text: 'A senior nurse asks how it can be that he “just didn’t stop”. The room goes quiet, and the chair asks her to put it differently. She does: “Is there a particular reason to wait longer in this situation?” It is the same concern, and now he can answer it.' },
      { at: 270, still: 'p109', text: 'Somebody noticed the bend he put in the catheter, and wonders whether others do that too.' },
      { at: 340, still: 'p135', text: 'The chair sums up, and asks everybody to fill in a few questions before they leave.' },
    ],
    open: 'What a session looks like in Vienna, Philadelphia or Melbourne. We only have a film of the one in Leiden.',
    from: ['film'],
    sheets: ['chair'],
  },
  'we-debrief': {
    title: 'We already debrief',
    text: `Then you’ll be familiar with its limits. Everybody remembers the part they were busy with, and the file doesn’t always settle it: compared with recordings of the same resuscitations, the notes were often inaccurate.

A recording gives the debriefing something to refer to. You can see when ventilation was started, who was talking to whom, and what was happening on the other side of the bed. In a trauma team, adherence to guidelines improved more after video review than after verbal feedback alone. Teams that debriefed newborn resuscitations with video worked together better in later ones.

Simulation covers other ground. It lets you rehearse what is rare, but everybody knows that it’s an exercise. Recordings show ordinary practice, including the habits and workarounds that nobody would think to mention.

They have blind spots of their own. A recording doesn’t show how full the unit was, or what had been agreed beforehand, so [the people who were there](/questions/the-first-look) are still needed to explain it. It doesn’t replace a debriefing that works. It’s the same conversation, with something to look at.`,
    open: 'How much it adds in a unit where debriefing already goes very well.',
    from: ['Paper 1'],
  },
  'does-it-work': {
    title: 'Does it work?',
    text: `That depends on what you want it to do. There is reasonable evidence that teams who review their recordings follow their guidelines more closely. In Leiden that went from 63 to 77 percent after weekly sessions began, and correct documentation from 39 to 65 percent. Elsewhere, teams worked together better in later resuscitations after going through recordings. And in an endoscopy unit that used video to improve its check before each procedure, the improvement was still there after two years.

The people who take part are positive about it as well. In Leiden they were asked to fill in a short questionnaire after every session, and about six in ten did. Nearly all of those were positive, and nine in ten thought the session contributed to better care.

Whether patients end up better off is much less clear. In one study newborns began to breathe well sooner after the staff had been trained and had gone through recordings. Those two came together, so it isn’t clear what the recordings added. The studies in Leiden didn’t measure it; the researchers have said that they will. If you are putting a case to your department, we would leave that claim out. The rest is enough to start on.`,
    open: 'Patient outcomes, and how long the changes last in neonatal care.',
    from: ['Paper 1', 'Paper 4', 'Toolbox 1.4'],
  },
  'what-it-costs': {
    title: 'What does it cost us?',
    text: `Mostly time, and most of that is the chair’s. Preparing a session took two to three hours in Leiden, including [watching the recording beforehand](/questions/the-first-look) with the people in it. The session itself is half an hour, every other week. Leiden shares the chairing among several trained doctors and nurses, so that it doesn’t all land on one person.

The half hour matters. They found it important to stay within it, discussion included, because that is what makes it possible for people to come during a working day.

Then there is the follow-up. In Leiden a small group from different professions met every two weeks to decide [what to do with what came up](/questions/what-changed). That was during a study, with a researcher to keep things moving, so you may be able to do it more lightly. Somebody does have to be responsible for it, or nothing is done with what was said.

Equipment doesn’t have to cost much. A phone that belongs to the ward is enough to start with. Glasses with a camera that also follows the eyes run from ten to twenty thousand (our source doesn’t say in which currency), and nobody needs them for a first recording. The page from Philadelphia adds that eye-tracking also takes a lot of time, to set up and to analyse.`,
    open: 'What it costs in money, and how little follow-up a unit can do with. None of the four says.',
    from: ['Paper 4', 'Toolbox 6', 'units'],
  },
  'a-mistake': {
    title: 'What if a mistake is on it?',
    text: `Then you do what you would have done without a camera: you report it. An incident has to be reported whether or not there is a recording, and it helps to say so clearly before you start. The recording is there to learn from, and doesn’t take the place of that report.

People will also ask about the law. Leiden has reviewed recordings since 2014 without any legal trouble, and no cases have been reported from other neonatal units. Recordings made for quality improvement often have some legal protection, but it isn’t clear whether they could be used in court. That differs by country, so have this conversation with your own legal department early on.

The other risk is a session that turns into finding fault. That is why there are rules for feedback, and [a chair who holds people to them](/questions/the-room). It also helps to look at the ordinary days. Most procedures go well, under circumstances no guideline foresaw, and finding out how people manage that is at least as instructive as going over the one time it went wrong.`,
    open: 'Whether a recording can be used in court.',
    from: ['Toolbox 3.2', 'Paper 4', 'FAQ', 'Toolbox 1.1'],
  },
  'being-recorded': {
    title: 'Being recorded yourself',
    text: `Clinicians are used to being observed. Being recorded, and then discussed by the people you work with every day, is something else. Some of the staff in Leiden were nervous about it beforehand. In the interviews afterwards, all of them said that they stopped noticing the camera once they were working.

The procedure there is built around the person in the recording. You’re asked before anything is recorded. Afterwards you watch it with the chair of the session, a doctor or nurse from the unit, and decide whether it is shown. If you’d rather not, it isn’t, also when others in the recording have no objection. During the nine months of the study nobody refused. The researchers add that they can’t be certain everybody felt free to.

In the session you’re there to give the context: what the camera missed, and what you were weighing at the time. The discussion is about the procedure, and the chair steps in when it isn’t. What people mention afterwards is mostly modest. A habit they hadn’t noticed, how long something really took, a technique that a colleague asked about.

Nurses in particular said that they trusted it more after sitting in on a few sessions. There is also [a short film of one](/questions/a-session).

Recordings that show only hands are treated differently. In Leiden they are made at nearly every stabilisation at birth and kept in the medical record; staff are informed and can object, but aren’t asked each time. Elsewhere it may be arranged in another way, so it’s worth asking about, along with [who has access and when recordings are deleted](/questions/kept-for), and whether it has been agreed that they won’t be used for assessment.`,
    open: 'Whether everybody who agreed felt free to refuse. The researchers in Leiden raise this themselves.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10', 'units'],
  },
  'what-is-recorded': {
    title: 'What do you record?',
    text: `Start with something your team does often and knows well. The first recordings are as much about getting used to the camera as about the procedure.

Then think about what you want to be able to see. A camera above the bed shows how people work together. A camera on somebody’s head, or in their glasses, shows what their hands do and very little else. Leiden settled for one or two angles, because every extra camera takes time to set up, and that time isn’t there when it matters. Philadelphia looks straight down on the bed and records the monitor as well. Melbourne manages with a single wide lens that takes in both, although that camera does overheat now and then.

Sound is worth a thought of its own. Without it you miss how people talk to each other. With it, people can be recognised by their voice. Leiden found after a few sessions that the sound was too poor to follow, and added microphones.

The hardest part turns out to be remembering to press the button. One of the hospitals in Philadelphia misses the beginning because of it now and then, though not often, and in Leiden it was one of the main reasons nothing was recorded. A short instruction sheet helps, and so does a reminder at the morning handover. So does equipment that only has to be switched on. The picture itself doesn’t need to be special; ordinary HD will do.`,
    open: 'An easy way to combine the picture with the monitor’s data. It still takes special software.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Toolbox 8.2', 'units'],
  },
  'the-first-look': {
    title: 'Who sees it first?',
    text: `The people who are in it, before anybody else. In Leiden the chair, the colleague who will lead the session, sits down with them, they watch it together, and they decide whether it goes to a session. It can be lighter than that. In one of the two hospitals in Philadelphia everybody on the unit can open the recordings and look at them alone, and Melbourne offers one-to-one coaching with a recording.

This does more than settle permission. It gives the people in the recording time to get past seeing themselves, which takes a moment for most of us. It brings up what the camera missed, such as how busy the ward was that evening. And it is the moment to find out what they would like to ask their colleagues.

People in Leiden thought highly of this step. It does take time, for the chair in particular, so it will be tempting to skip it when the unit is busy. Without it, though, the first time somebody sees their own recording is in front of a full room.`,
    open: 'What Melbourne’s study of one-to-one coaching found.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10'],
    sheets: ['first-look'],
  },
  'the-room': {
    title: 'Who is in the room?',
    text: `Everybody who provides hands-on care, doctors and nurses together. In Leiden that took a deliberate change. In 2018 a session drew about fourteen doctors and one nurse. After nurses were invited explicitly, and the session was held around their handover, it became about seven doctors and eight nurses. In the interviews this was one of the things people valued most: two professions that work at the same bedside, and seldom hear each other’s reasoning.

The session is chaired by one of them, who has also prepared it. There are three ground rules: be specific, describe what you see without judging it, and discuss what was done and not the person who did it.

They matter most when somebody is concerned. In [the film from Leiden](/questions/a-session) a senior nurse asks how it can be that a colleague “just didn’t stop”, with the saturation already at 60 percent. The chair asks her to rephrase it. It becomes: “Is there a particular reason to wait longer in this situation?” The clinical concern is the same, and now it gets an answer.

Of the questionnaires that were filled in, 97 percent said that it felt safe enough to speak. Those who held back were mostly less experienced, and people who joined online found it harder to take part. Staff in Leiden also warned that attention to this wears off once the sessions are routine.

How it is organised varies. Leiden meets every other week for half an hour, with at most fifteen minutes of video. In one of the hospitals in Philadelphia the fellows lead a session for the whole unit six times a year. Melbourne mostly holds separate sessions for junior doctors and for nurses, and asks everybody to sign for the same starting point: everyone in the room and on the video is smart, well trained, trying their best and wants to improve.`,
    open: 'Whether mixed sessions work better than separate ones. Melbourne mostly holds them apart, and nobody has compared.',
    from: ['Paper 4', 'Paper 2', 'Paper 3', 'film', 'units'],
    sheets: ['chair', 'afterwards'],
  },
  'the-staffs-say': {
    title: 'Is your team all right with it?',
    text: `Some will be from the start, and some will want to see it first. In Leiden, people trusted it more once they had sat in on a few sessions, and that was especially true of nurses. So invite them to watch before you ask them to take part. You can also point them to [a page written for them](/questions/being-recorded).

What people said about being filmed is fairly reassuring. Of the 28 who were interviewed, some were nervous at first and some didn’t mind at all, and all of them forgot about the camera once the work began. What did worry them was that a session might become about doing everything perfectly. People who know they are being watched may work a little differently, and where that has been studied it was usually for the better.

How you arrange it differs. Leiden asks three times if people can be recognised: before recording, afterwards, and before the recording is shown. For the recordings that show only hands, which it makes at nearly every birth where a baby needs help, staff are informed and can object. Vienna and Melbourne ask as well, mostly out loud. One of the two hospitals in Philadelphia doesn’t ask but informs people, and only needs their agreement to use a recording for teaching elsewhere. If you are starting, we would ask. A no should then be accepted at any point and without consequences, and somebody can also have their recording for themselves only.

There are two things to promise out loud: recordings are never used to assess somebody’s performance, and [only the people you have named can open them](/questions/kept-for). If you can’t promise that in your hospital, sort it out first.

Trainees are a case of their own. Consultants in Leiden were careful about recording them, while the trainees themselves saw it as one more chance to learn. It is best to ask them.

During the nine months of the study, nobody objected to their recording being shown. The researchers add that they can’t be sure whether people felt obliged. And 45 of the 125 people on the unit were never recorded, for which the usual reasons were a lack of time, forgetting, and not knowing the equipment. That matters most when the person asking is also somebody’s supervisor.`,
    open: 'Whether people feel free to say no, and how this goes in a unit that isn’t used to being recorded. Leiden had been recording for years.',
    from: ['Paper 2', 'Paper 4', 'Paper 1', 'Toolbox 3.1', 'Toolbox 5.3', 'units'],
  },
  'the-familys-say': {
    title: 'Is the family all right with it?',
    text: `The four units handle this in four different ways, and each fits its own hospital and country. Leiden asks when a family can be seen in the recording. Vienna gives parents a form with which they can opt out. Philadelphia includes it in the agreement on admission, and Melbourne has a waiver for teaching and quality.

So we can’t tell you what the rule is. We can tell you what to ask at your own hospital: whether recordings for quality improvement need consent, what changes when somebody can be recognised, and what changes when you want to use a recording for teaching or research. That last step usually asks for more.

In an emergency there is often no time to ask anything. That is one of the reasons units arrange this beforehand, and one of the reasons to record only hands where that will do.`,
    open: 'How this works when the patient is an adult who can speak for themselves.',
    from: ['units', 'Toolbox 3.1', 'FAQ'],
  },
  'kept-for': {
    title: 'How long do you keep it?',
    text: `Anything from “until we have used it” to seven years. Leiden deletes recordings in which people can be recognised and keeps the ones that show only hands, as part of the medical record. The two hospitals in Philadelphia delete after 28 and 45 days unless parents agree to longer. Melbourne has to keep everything for seven years, because the state requires it.

What you choose follows from two things: whether people can be recognised, and whether the recording counts as part of the medical record. Decide both before the first recording, together with whoever is responsible for privacy and IT. It is also one of the first things [your team](/questions/the-staffs-say) will ask, and it helps to have an answer.

Keep it on the hospital’s own systems, limit who can open it, and don’t carry it around on a USB stick.`,
    open: 'How long Vienna keeps its recordings.',
    from: ['units', 'Toolbox 3.2', 'Toolbox 9'],
  },
  'the-family-sees-it': {
    title: 'Can the family see it too?',
    text: `In Leiden and Vienna they can. In Leiden, parents can watch the recording of their child’s first minutes with a member of staff. Of the one that shows only hands, which is in the medical record, they can also ask for a copy.

You might expect this to lead to complaints. The parents who were asked said they appreciated the openness, and that it made them less inclined to hold the staff responsible if something had gone wrong.

It has also been useful to the team. What parents said about those first minutes was shared in the sessions, and later recordings showed more attention for the parents while the work was going on.

Melbourne doesn’t show recordings to parents, and neither does one of the two hospitals in Philadelphia. If you are just starting, there is no need to settle this straight away.`,
    open: 'What parents said, in their own words, and what the other hospital in Philadelphia does.',
    from: ['Toolbox 3.1', 'Paper 3', 'Paper 2', 'units'],
  },
  'what-changed': {
    title: 'What changed because of it?',
    text: `In nine months Leiden noted 120 things that could be better. Most were small, and seven in ten were colleagues doing the same thing in a different way. Those went round as tips.

The rest led to training, to a change in a protocol or a piece of equipment, or to a question for somebody else. Twenty-five of them came back on a later recording and needed another round. A later recording also shows whether a change has held.`,
    open: 'Whether the changes made a difference to the babies.',
    from: ['Paper 3', 'Paper 6', 'units'],
  },
  'like-ours': {
    title: 'Which of the four is most like us?',
    text: `The four units have the same idea and quite different circumstances. None of them is a small hospital: all four have a university or a research group behind them. You don’t have to follow one of them all the way, but it helps to know whose situation looks like yours before you borrow something.

[Melbourne](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia) is the one to look at if you have little to work with. It has one action camera, fixed to the resuscitation table with magnets. In four and a half years it recorded 108 resuscitations and went through 37 of them in formal sessions, mostly with junior doctors. That is less than one recording a fortnight. From those came 64 sessions, coaching included, and a film that is used in resuscitation training.

[Leiden](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-leiden-the-netherlands) is the one to look at if you want doctors and nurses to learn from each other’s daily work. It records people recognisably, with sound, and has built everything around their say in it: they are asked three times. That takes time, and there was a researcher to help. It is also the unit that has written most about it, so you can look up nearly every step.

[Philadelphia](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa) is really two hospitals, and there the hospital has arranged most of it. Rooms have cameras in place, parents are asked as part of admission, and recordings are deleted after a fixed number of days. In one of the two, staff are informed and not asked each time. That has to be agreed with the hospital first, so it suits a unit whose management is already behind it.

[Vienna](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria) is the one to look at if you want to record more than resuscitations. Its list is the longest of the four and runs from breathing support to lumbar punctures and surgery, partly with cameras in glasses. Its own page is open about what was hard: getting approval on privacy, and arranging consent.

Each of these pages ends with an address, and an invitation to write if you have questions.`,
    open: 'How a small hospital does this.',
    from: ['units', 'Paper 4'],
  },
  'how-to-begin': {
    title: 'How do we begin?',
    text: `With a few people who are trusted, from more than one profession. They are recorded first. It is much easier to ask colleagues for something you have already done yourself.

Before you record anything, tell the team what it is for and [what will happen to the recordings](/questions/kept-for), and get the agreement of your management. There is [a proposal you can adapt](/sheets/proposal). Expect to explain it more than once. It says little about whether people will agree in the end.

When you ask somebody for the first time, it can be as simple as this: “Would you mind if we recorded this, so that we can look back at it together? You see it first. If you would rather not show it to anybody else, we delete it.” Those are our words, so change them until they sound like you. And only promise what you have arranged.

Then keep the first one small: a routine procedure, a phone that belongs to the ward, and some time afterwards to watch it with the people who were there. Begin with what went well. Ask them how it was, including the watching itself, and use that to decide on the next one. It may feel a little awkward the first time. Ask IT beforehand how the recording gets from the phone to a protected place in the hospital, and delete it from the phone once it is there.

Leiden calls its sessions Neoflix, because the name has a positive ring to it. Call yours whatever suits your unit. And if you would like an example to hold on to, see [which of the four units is most like yours](/questions/like-ours).`,
    open: 'A unit where it didn’t catch on, and why. And what to do if you are the only one who wants it.',
    from: ['Toolbox 2.1', 'Quick-start', 'Paper 2'],
    sheets: ['proposal'],
  },
  'two-units': {
    title: 'Can two units watch together?',
    text: `Leiden and Vienna did, five times. They chose a procedure both do often, wrote down beforehand how each does it, and then watched one recording from each side in an online meeting of half an hour to an hour.

The recordings showed things that comparing the guidelines hadn’t, such as how much attention there is for a baby’s comfort. In all they noted nineteen differences that mattered. Seven led to a change or a new insight in one of the units or both. The other twelve stayed as they were: Leiden stitches a breathing tube in place, Vienna tapes it, and both kept doing so after they had seen the other.

The recordings never left the hospital they were made in. Each side shared its screen, and patients were made unrecognisable first.

It took a good deal of organising, and both units had years of experience with their own sessions. It makes more sense as a later step.`,
    open: 'Whether the changes lasted, and whether it works for units with less experience. We know of one pair that has tried it.',
    from: ['Paper 6'],
  },
  elsewhere: {
    title: 'We are not a neonatal unit',
    text: `The four units here all are, so that is where our experience ends. Recording and reviewing isn’t new elsewhere, though. It has been studied in trauma care, obstetrics, paediatrics and resuscitation teams, and it goes back to the 1960s.

Much of this site is about people rather than about newborns: [who gets asked](/questions/the-staffs-say), [who watches first](/questions/the-first-look), [how you talk about a colleague’s work](/questions/the-room). That part should be of use to you as well. We expect the arrangements with patients to be different, because an adult who is awake can be asked.

If you try it in another field, we would like to hear how it went.`,
    open: 'A first account from outside neonatal care.',
    from: ['Paper 1', 'Toolbox 1.3'],
  },
};

/** Where they can be read, as far as travelling/places.js (SOURCES) doesn't say so already. */
export const LINKS = {
  units: '/toolbox/level-1-fundamentals/4.-learning-from-success-stories', FAQ: '/toolbox/welcome/quick-start/faqs', 'Quick-start': '/toolbox/welcome/quick-start',
  'Paper 5': '/publications/driving-research',
  film: 'https://player.vimeo.com/video/1031329353?h=055dbf5101&dnt=1',
  'Toolbox 1.1': '/toolbox/level-1-fundamentals/1.-preproduction/1.1-beyond-the-procedure',
  'Toolbox 1.3': '/toolbox/level-1-fundamentals/1.-preproduction/1.3-history-of-videorecording-in-healthcare',
  'Toolbox 1.4': '/toolbox/level-1-fundamentals/1.-preproduction/1.4-unburdening-the-process',
  'Toolbox 2.1': '/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.1-pioneer-team',
  'Toolbox 5.3': '/toolbox/level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations',
  'Toolbox 8.2': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.2-settings',
  'Toolbox 9': '/toolbox/level-2-in-action/9.-after-the-intervention',
};

/** What each of `from` is called. */
export const NAMES = {
  'Paper 1': 'Narrative review (2022)', 'Paper 2': 'What it is like, 28 interviews (2024)', 'Paper 3': 'Record, reflect and refine (2024)',
  'Paper 4': 'The guideline (2024)', 'Paper 5': 'The vocal cords (2024)', 'Paper 6': 'Two units (2026)', units: 'The units’ own pages', film: 'The session film', FAQ: 'Toolbox: FAQ', 'Quick-start': 'Toolbox: Quick-start',
  'Toolbox 1.1': 'Toolbox 1.1: Beyond the procedure', 'Toolbox 1.3': 'Toolbox 1.3: History', 'Toolbox 1.4': 'Toolbox 1.4: The studies', 'Toolbox 2.1': 'Toolbox 2.1: Pioneer team',
  'Toolbox 5.3': 'Toolbox 5.3: Privacy', 'Toolbox 8.2': 'Toolbox 8.2: Settings', 'Toolbox 9': 'Toolbox 9: After the intervention',
};
