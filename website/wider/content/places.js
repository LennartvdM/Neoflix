/**
 * places.js — what the second layer says, place by place. The one home of its text (node-safe, plain data).
 *
 * THE VOICE (the owner, 2026-12-25): "a casual business yet conversational tone for prose. No quirks or forced comedy.
 * You're not trying to entertain (any opportunities are acted out by the characters), You're the dry but warm grounding".
 * So: whole sentences, in the order somebody would tell it across a table. What it is, what came of it, what to watch out for.
 * No slogans, no punchlines, no questions put for effect.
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
  title: 'What do you want to know?',
  text: `Neoflix is what the neonatal unit in Leiden calls its sessions in which doctors and nurses watch recordings of their own work. Three other units, in Vienna, Philadelphia and Melbourne, do something similar in their own way.

This is what they have learned about it: what it takes, what it gives you, and what nobody knows yet. You can start with whichever question is yours.`,
  // Whoever comes in with a part to play rather than a question: one step to where they should be.
  doors: [
    ['You have been asked to be recorded', '/questions/being-recorded'],
    ['You would like to start this in your unit', '/questions/how-to-begin'],
    ['You have to decide whether it goes ahead', '/questions/to-decide'],
    ['You are going to chair a session', '/sheets/chair'],
  ],
  // After pages/neoflix/content.js (contact) and the toolbox's first page.
  who: 'This comes out of the PhD research of Dr. Veerle Heesters at the neonatal department of Leiden University Medical Center, under the guidance of Professor Arjan te Pas and Dr. Ruben Witlox. The KNAW Van Walree Fund supported the website.',
  mail: 'info@neoflix.care',
};

export const GROUPS = [
  {
    name: 'Is it worth it?',
    intro: 'What it looks like, what it gives you and what it takes.',
    places: ['a-session', 'we-debrief', 'does-it-work', 'what-changed', 'what-it-costs'],
  },
  {
    name: 'How is it done?',
    intro: 'From the camera to the conversation.',
    places: ['what-is-recorded', 'the-first-look', 'the-room'],
  },
  {
    name: 'Is everybody all right with it?',
    intro: 'The people in the recording, the family, and what happens to it afterwards.',
    places: ['being-recorded', 'the-staffs-say', 'the-familys-say', 'the-family-sees-it', 'kept-for', 'a-mistake'],
  },
  {
    name: 'Shall we?',
    intro: 'For when you are about to decide, or have already begun.',
    places: ['to-decide', 'like-ours', 'how-to-begin', 'two-units', 'elsewhere'],
  },
];

export const PLACES = {
  'to-decide': {
    title: 'I have to decide whether it goes ahead',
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
    title: 'We already talk it through afterwards',
    text: `That is worth keeping, and recordings can make it better. The trouble with talking afterwards is that everybody works from memory, and people who were concentrating on their own part remember mostly that. Notes don’t solve it: when researchers compared the medical file with the recording of the same resuscitation, the file was often inaccurate.

Two studies looked at what a recording adds. In a trauma team, people followed the guidelines better after reviewing video than after spoken feedback alone. And in a study with recordings of newborn resuscitations, teams that used them in their debriefings worked together better the next time.

Practising in a simulation is useful for another reason, and it has a similar limit. It shows what people do when they know it is an exercise. The habits you no longer notice, and the solutions you find on a busy evening, only turn up in real work.

A recording doesn’t have the last word either. It shows what was in view, and it can miss what was obvious to the people in the room. That is why [the people who were there](/questions/the-first-look) have to be part of the conversation.`,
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
    title: 'I have been asked to be recorded',
    text: `You can say no, and you can also say “not yet”. If you haven’t seen a session, ask whether you can sit in on one first, or [watch the film of one](/questions/a-session). Sitting in gave people in Leiden confidence, nurses in particular.

If you do agree, you do your work as usual, and afterwards you watch the recording with the chair, the colleague who will lead the session. You can explain what was going on, say what you would like to ask your colleagues, and decide whether it can be shown. If you prefer to keep it to yourself, that is where it ends, also when others in the same recording say yes. This is how Leiden does it with recordings in which people can be recognised, so do ask how it is arranged in your own unit.

Some recordings show only hands, without sound. Leiden makes those at nearly every birth where a baby needs help. Staff are told about it and can object, but they aren’t asked each time, and the recording is kept in the baby’s medical record. If your unit does something similar, it should tell you.

Some people in Leiden were nervous beforehand, and everybody who was interviewed said they forgot about the camera once the work began. Those who had been recorded more than once no longer minded.

What you get out of it is mostly practical. People noticed things they did without being aware of it, saw how long something really took, and picked up a trick or two from colleagues.

You are welcome at the session where your recording is shown, and it helps if you come, because you know what was happening. Everybody keeps to the same rules: they are specific, they don’t judge, and they talk about what was done and not about you. If somebody forgets, it is the chair’s job to step in, and not yours.

There are three things to ask before you agree: [who can open the recording, and when it will be deleted](/questions/kept-for), and whether your manager has promised that it won’t be used to assess you. If you are worried about something going wrong while it records, [there is a page about that](/questions/a-mistake).`,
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
    text: `Everybody who gives hands-on care, and in particular doctors and nurses together. That took some doing. In 2018 a session in Leiden drew about fourteen doctors and one nurse. Once the nurses were properly invited, and the session was held around their handover, it became about seven doctors and eight nurses.

People say that this is where the value is. There are few other moments when doctors and nurses go through their work together in this much detail, and each side finds out why the other does things the way they do.

You won’t show everything you record. Leiden chose recordings with decent picture and sound that could be discussed properly in half an hour. If somebody asked for their own recording to be discussed, it often was. How often you meet is up to you. Leiden does it every other week, and in one of the hospitals in Philadelphia the fellows (doctors training to be specialists) lead a session for the whole unit six times a year.

It needs a chair, somebody who prepares the session and leads it. There are three rules: be specific, describe what you see without judging it, and talk about what was done rather than about the person. The chair opens with them and steps in when somebody forgets. You can see that happen in [the film of a session](/questions/a-session).

Melbourne has everybody sign for its own version of this: everyone in the room and on the video is smart, well trained, trying their best and wants to improve, and what is said stays in the room.

Of those who filled in the questionnaire, 97 percent felt safe enough to speak up. What held people back, if anything, was mostly a lack of experience. A chair can do something about that by asking the quieter ones what they saw. It also helps to have people in the room: joining online was possible in Leiden, but it was hard to take part that way.

And it needs keeping up. People in Leiden warned that the more used you get to these sessions, the easier it is to become careless about how things are said.`,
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
