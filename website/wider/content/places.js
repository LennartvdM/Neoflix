/**
 * places.js — what the second layer says, place by place. The one home of its text (node-safe, plain data).
 *
 * THE VOICE (the owner, 2026-12-25): "a casual business yet conversational tone for prose. No quirks or forced comedy.
 * You're not trying to entertain (any opportunities are acted out by the characters), You're the dry but warm grounding".
 * So: whole sentences, in the order somebody would tell it across a table. What it is, what came of it, what to watch out for.
 * No slogans, no punchlines, no questions put for effect.
 *
 * In the text, `[words](slug)` leads to another place and `[words](sheet:id)` to a sheet: only where somebody reading that sentence
 * would want to go there, at most a few a page (`cut` below; `bare` for where there can be no links).
 *
 * Every fact is from `from`; the words are ours. `open`: what the material doesn't answer. `board`: a rough storyboard for
 * whoever draws it, not more than what happens; `draw` how much the page needs it (1 most), `after` which paragraph it goes. `plain`: why
 * this page is better without. See DRAWINGS.md. `sheets`: what goes with it (sheets.js).
 * `check`: to be settled before this goes out.
 */
export const LINE = {
  title: 'What this layer has to get across',
  text: [
    'The story makes somebody curious. What sits behind it has to make them confident enough to try it, and it should be just as useful to the person who doubts it as to the one who is already convinced.',
    'Four things need to come through, wherever somebody happens to enter:',
  ],
  points: [
    'It is mostly about seeing how colleagues work, and much less about finding mistakes.',
    'It works because people keep a say in what happens to their recording.',
    'It takes time, most of it from a few people, and they have to be given that time.',
    'There is good reason to do it, and there are things nobody has measured yet. We say both.',
  ],
};

/** A text in pieces: strings, and `{ words, to }` for what leads somewhere. */
export const cut = (text) => text.split(/(\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((bit) => {
  const [, words, at] = bit.match(/^\[([^\]]+)\]\(([^)]+)\)$/) || [];
  return words ? { words, at, to: at.startsWith('sheet:') ? `/sheets/${at.slice(6)}` : `/questions/${at}` } : bit;
});
export const bare = (text) => cut(text).map((bit) => bit.words || bit).join('');

/** What stands above them all, for a visitor. */
export const WELCOME = {
  title: 'What do you want to know?',
  text: [
    'Neoflix is what the neonatal unit in Leiden calls its sessions in which doctors and nurses watch recordings of their own work. Three other units, in Vienna, Philadelphia and Melbourne, do something similar in their own way.',
    'This is what they have learned about it: what it takes, what it gives you, and what nobody knows yet. You can start with whichever question is yours.',
  ],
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

/** `why`: for whoever works on this. `intro`: for the visitor. */
export const GROUPS = [
  {
    name: 'Before you decide',
    why: 'What a head of department asks, or a colleague who isn’t sure. The story doesn’t cover these, and most people will want them first.',
    intro: 'What a colleague or a head of department is likely to ask first.',
    places: ['to-decide', 'we-debrief', 'does-it-work', 'what-it-costs', 'a-mistake', 'being-recorded'],
  },
  {
    name: 'The eight questions',
    why: 'Each continues from the short answer in the story. How long a page gets depends on how much there is to say.',
    intro: 'How four units do it, and what we would point out to a unit that is starting.',
    places: ['what-is-recorded', 'the-first-look', 'the-room', 'the-staffs-say', 'the-familys-say', 'kept-for', 'the-family-sees-it', 'what-changed'],
  },
  {
    name: 'When you want to go on',
    why: 'For whoever has made up their mind, and for the unit that has been doing it for a while.',
    intro: 'For when you have made up your mind, or have been doing it for a while.',
    places: ['how-to-begin', 'two-units', 'elsewhere'],
  },
];

export const PLACES = {
  'to-decide': {
    title: 'I have to decide whether it goes ahead',
    text: [
      'Then somebody in your department probably wants to record part of the work and watch it back with colleagues. What they need from you to begin with is modest: a trial with one procedure, a few volunteers, a camera or phone that belongs to the ward, and a short session at a time when both doctors and nurses can come.',
      'What you can expect is a steady supply of small, practical improvements. In nine months Leiden noted 120 of them. Most were colleagues picking up how somebody else does the same thing, and ten led to a change in a protocol or a piece of equipment. There is also evidence that [people follow guidelines more closely](does-it-work). Nobody has shown that patients are better off, so be careful with anyone who promises you that.',
      '[What it costs](what-it-costs) is mainly time: two to three hours for whoever prepares a session, half an hour for everybody who comes, and somebody who follows up on what was said. The time to prepare has to come from you. If it is left to spare hours, we wouldn’t count on it lasting.',
      'The [legal and privacy questions](a-mistake) are real, and they can be settled before the first recording. What can’t be settled on paper is trust. People need to know that a recording will never be used to assess them, and you are the one who can promise that and keep to it.',
      'There are good reasons to wait. If you can’t make that promise, if nobody can be given the time to prepare, or if there is a conflict in the team that a camera would be drawn into, we would deal with that first. This is our own advice and not something that has been studied.',
      'If you say yes, agree on a date to look at it again together. And do come to a session yourself. The rules are the same for everybody.',
    ],
    open: 'What makes a unit stop. What we know comes from four units that kept going, and not from any that gave up.',
    from: ['Paper 3', 'Paper 4', 'Toolbox 2.3', 'Toolbox 3.2'],
    sheets: ['proposal'],
    plain: 'Whoever comes here has a few minutes and a decision to make.',
  },
  'we-debrief': {
    title: 'We already talk it through afterwards',
    text: [
      'That is worth keeping, and recordings can make it better. The trouble with talking afterwards is that everybody works from memory, and people who were concentrating on their own part remember mostly that. Notes don’t solve it: when researchers compared the medical file with the recording of the same resuscitation, the file was often inaccurate.',
      'There is some research on what a recording adds. In a trauma team, people followed the guidelines better after reviewing video than after spoken feedback alone. And in a study with recordings of newborn resuscitations, teams that used them in their debriefings worked together better the next time.',
      'Practising in a simulation is useful for another reason, and it has a similar limit. It shows what people do when they know it is an exercise. The habits you no longer notice, and the solutions you find on a busy evening, only turn up in real work.',
      'A recording doesn’t have the last word either. It shows what was in view, and it can miss what was obvious to the people in the room. That is why [the people who were there](the-first-look) have to be part of the conversation.',
    ],
    open: 'How much it adds in a unit where debriefing already goes very well.',
    from: ['Paper 1'],
    draw: 1,
    after: 1,
    board: ['Four people round a table. Over each head the same moment, and it is a different one each time.', 'The recording is put on. Three of the four pictures change a little.', 'The fourth points at something just outside the edge of the screen. The others turn to look there.'],
  },
  'does-it-work': {
    title: 'Does it work?',
    text: [
      'That depends on what you want it to do. There is reasonable evidence that teams who review their recordings follow their guidelines more closely. In Leiden that went from 63 to 77 percent after weekly sessions began, and correct documentation from 39 to 65 percent. Elsewhere, teams worked together better in later resuscitations after going through recordings. And in an endoscopy unit that used video to improve its check before each procedure, the improvement was still there after two years.',
      'The people who take part are positive about it as well. In Leiden they were asked to fill in a short questionnaire after every session, and about six in ten did. Nearly all of those were positive, and nine in ten thought the session contributed to better care.',
      'What nobody in our material has measured is whether patients end up better off. We would like to know that too. If you are putting a case to your department, leave that claim out. The rest is enough to start on.',
    ],
    open: 'Patient outcomes, and how long the changes last in neonatal care.',
    from: ['Paper 1', 'Paper 4', 'Toolbox 1.4'],
    plain: 'Numbers and a reservation. A picture would make it look more certain than it is.',
  },
  'what-it-costs': {
    title: 'What does it cost us?',
    text: [
      'Mostly time, and most of that is the chair’s. Preparing a session took two to three hours in Leiden, including [watching the recording beforehand](the-first-look) with the people in it. The session itself is half an hour, every other week. Leiden shares the chairing among several trained doctors and nurses, so that it doesn’t all land on one person.',
      'The half hour matters. They found it important to stay within it, discussion included, because that is what makes it possible for people to come during a working day.',
      'Then there is the follow-up. In Leiden a small group from different professions met every two weeks to decide [what to do with what came up](what-changed). That was during a study, with a researcher to keep things moving, so you may be able to do it more lightly. Without anybody responsible for it, though, a session stays a conversation.',
      'Equipment can cost as much as you let it. A phone that belongs to the ward is enough to start with. Eye-tracking glasses run from ten to twenty thousand, and nobody needs them for a first recording. Philadelphia adds that eye-tracking also takes a lot of time, to set up and to analyse.',
    ],
    open: 'What it costs in money, and how little follow-up a unit can do with. None of the four says.',
    from: ['Paper 4', 'Toolbox 6', 'units'],
    draw: 2,
    after: 1,
    board: ['A fortnight as a calendar. One small block for everybody.', 'A larger block appears in front of it, with one person carrying it.', 'Next fortnight somebody else picks that block up.'],
  },
  'a-mistake': {
    title: 'What if a mistake is on it?',
    text: [
      'Then you do what you would have done without a camera: you report it. An incident has to be reported whether or not there is a recording, and it helps to say so clearly before you start. The recording is there to learn from, and that is a separate track.',
      'People will also ask about the law. Leiden has reviewed recordings since 2014 without any legal trouble, and no cases have been reported from other neonatal units. Recordings made for quality improvement often have some legal protection, but it isn’t clear whether they could be used in court. That differs by country, so have this conversation with your own legal department early on.',
      'The other risk is a session that turns into finding fault. That is why there are rules for feedback, and [a chair who holds people to them](the-room). It also helps to look at the ordinary days. Most procedures go well, under circumstances no guideline foresaw, and finding out how people manage that is at least as instructive as going over the one time it went wrong.',
    ],
    open: 'Whether a recording can be used in court.',
    from: ['Toolbox 3.2', 'Paper 4', 'FAQ', 'Toolbox 1.1'],
    plain: 'The film never shows care going wrong (DIRECTION.md), and this is the last place to begin with that.',
  },
  'being-recorded': {
    title: 'I have been asked to be recorded',
    text: [
      'You can say no, and you can also say “not yet”. If you haven’t seen a session, ask whether you can sit in on one first. In Leiden that gave people confidence, nurses in particular.',
      'If you do agree, you simply do your work, and afterwards you watch the recording with the person who will chair the session. Nobody else has seen it at that point. You can explain what was going on, say what you would like to ask your colleagues, and decide whether it can be shown. If you prefer to keep it to yourself, that is where it ends. This is how Leiden does it, so do ask how it is arranged in your own unit.',
      'Being nervous about it is quite normal. Some people in Leiden were, and everybody who was interviewed said they forgot about the camera once the work began. Those who had been recorded more than once no longer minded.',
      'What you get out of it is mostly practical. People noticed things they did without being aware of it, saw how long something really took, and picked up a trick or two from colleagues.',
      'You are welcome at the session where your recording is shown, and it helps if you come, because you know what was happening. Everybody keeps to the same rules: they are specific, they don’t judge, and they talk about what was done and not about you. If somebody forgets, it is the chair’s job to step in, and not yours.',
      'There are two things to ask before you agree: [who can open the recording, and when it will be deleted](kept-for).',
    ],
    open: 'Whether everybody who agreed felt free to refuse. The researchers in Leiden raise this themselves.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10', 'units'],
    draw: 1,
    after: 1,
    board: ['Somebody is offered the camera, and holds it at arm’s length.', 'They sit at the back of a session. A colleague moves a bag off the next seat for them.', 'They watch their own recording with one other person, first leaning back, then forward.'],
  },
  'what-is-recorded': {
    title: 'What do you record?',
    text: [
      'Start with something your team does often and knows well. The first recordings are as much about getting used to the camera as about the procedure.',
      'Then think about what you want to be able to see. A camera above the bed shows how people work together. A camera on somebody’s head, or in their glasses, shows what their hands do and very little else. Leiden settled for one or two angles, because every extra camera takes time to set up, and that time isn’t there when it matters. Philadelphia looks straight down on the bed and records the monitor as well. Melbourne manages with a single wide lens that takes in both, although that camera does overheat now and then.',
      'Sound is worth a thought of its own. Without it you miss how people talk to each other, and that is a large part of working together. With it, everybody is recognisable. Leiden found after a few sessions that the sound was too poor to follow, and added microphones.',
      'The hardest part turns out to be remembering to press the button. One of the hospitals in Philadelphia misses the beginning because of it now and then, though not often, and in Leiden it was one of the main reasons nothing was recorded. A short instruction sheet helps, and so does a reminder at the morning handover. So does equipment that only has to be switched on. The picture itself doesn’t need to be special; ordinary HD will do.',
    ],
    open: 'An easy way to combine the picture with the monitor’s data. It still takes special software.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Toolbox 8.2', 'units'],
    draw: 1,
    after: 2,
    board: ['One moment at a bed, from above: five people, and what each is doing.', 'The same moment from somebody’s forehead: two hands, and nothing of the others.', 'The same moment with the monitor in the picture: the hand squeezes, the line goes up.', 'They walk off, content. The camera was never switched on.'],
  },
  'the-first-look': {
    title: 'Who sees it first?',
    text: [
      'The people who are in it, before anybody else. In Leiden the chair sits down with them, they watch it together, and they decide whether it goes to a session. It can be lighter than that. In one of the two hospitals in Philadelphia, staff can look at their own recordings themselves, and Melbourne offers one-to-one coaching with a recording.',
      'This does more than settle permission. It gives the people in the recording time to get past seeing themselves, which takes a moment for most of us. It brings up what the camera missed, such as how busy the ward was that evening. And it is the moment to find out what they would like to ask their colleagues.',
      'People in Leiden thought highly of this step. It does take time, for the chair in particular, so it will be tempting to skip it when the unit is busy. Try to hold on to it. Without it, the first time somebody sees their own recording is in front of a full room.',
    ],
    open: 'What Melbourne’s study of one-to-one coaching found.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10'],
    sheets: ['first-look'],
    draw: 3,
    after: 2,
    board: ['Two people before a screen. One looks through their fingers.', 'A little later the hands are down, and they point at something.', 'They write down a question.'],
  },
  'the-room': {
    title: 'Who is in the room?',
    text: [
      'Everybody who gives hands-on care, and in particular doctors and nurses together. That took some doing. In 2018 a session in Leiden drew about fourteen doctors and one nurse. Once the nurses were properly invited, and the session was held around their handover, it became about seven doctors and eight nurses.',
      'People say that this is where the value is. There are few other moments when doctors and nurses go through their work together in this much detail, and each side finds out why the other does things the way they do.',
      'You won’t show everything you record. Leiden chose recordings with decent picture and sound that could be discussed properly in half an hour. If somebody asked for their own recording to be discussed, it often was. How often you meet is up to you. Leiden does it every other week, and in one of the hospitals in Philadelphia the fellows lead a session for the whole unit six times a year.',
      'It needs a chair, and that is a real job. There are three rules: be specific, describe what you see without judging it, and talk about what was done rather than about the person. The chair opens with them and steps in when somebody forgets. In the session film a senior nurse asks a colleague how it can be that he “just didn’t stop”. The chair interrupts, and asks her to put it differently. She does: “Is there a particular reason to wait longer in this situation?” It is the same concern, and now he can answer it.',
      'Melbourne has everybody sign for its own version of this: everyone in the room and on the video is smart, well trained, trying their best and wants to improve, and what is said stays in the room.',
      'Of those who filled in the questionnaire, 97 percent felt safe enough to speak up. What held people back, if anything, was mostly a lack of experience. A chair can do something about that by asking the quieter ones what they saw. It also helps to have people in the room: joining online was possible in Leiden, but it was hard to take part that way.',
      'None of this is settled once and for all. People in Leiden warned that the more used you get to it, the easier it is to become careless about how things are said.',
    ],
    open: 'Whether mixed sessions work better than separate ones. Melbourne mostly holds them apart, and nobody has compared.',
    from: ['Paper 4', 'Paper 2', 'Paper 3', 'film', 'units'],
    sheets: ['chair', 'afterwards'],
    draw: 1,
    after: 1,
    board: ['A row of seats: fourteen doctors, and one nurse at the end. The nurse looks along the row.', 'The clock on the wall is moved. Half the doctors go, seven nurses come in, and the one at the end makes room.', 'Somebody stands up and points at a colleague. Everybody sits very still.', 'The chair raises a hand. The same person now points at the screen, and the colleague leans forward to look.'],
  },
  'the-staffs-say': {
    title: 'Is your team all right with it?',
    text: [
      'Some will be from the start, and some will want to see it first. Both are fine. In Leiden, people trusted it more once they had sat in on a few sessions, and that was especially true of nurses. So invite them to watch before you ask them to take part. You can also point them to [a page written for them](being-recorded).',
      'What people said about being filmed is fairly reassuring. Of the 28 who were interviewed, some were nervous at first and some didn’t mind at all, and all of them forgot about the camera once the work began. What did worry them was that a session might become about doing everything perfectly. People who know they are being watched may work a little differently, and where that has been studied it was usually for the better.',
      'How you arrange it differs. Leiden asks three times: before recording, afterwards, and before the recording is shown. Vienna and Melbourne ask as well, mostly out loud. One of the two hospitals in Philadelphia doesn’t ask but informs people, and only needs their agreement to use a recording for teaching elsewhere. If you are starting, we would ask. A no should then be accepted at any point and without consequences, and somebody can also have their recording for themselves only.',
      'There are two things to promise out loud: recordings are never used to assess somebody’s performance, and [only a few named people can open them](kept-for). If you can’t promise that in your hospital, sort it out first.',
      'Trainees are a case of their own. Consultants in Leiden were careful about recording them, while the trainees themselves saw it as one more chance to learn. It is best to ask them.',
      'During the nine months of the study, nobody objected to their recording being shown. The researchers add that they can’t be sure whether people felt obliged. And 45 of the 125 people on the unit were never recorded, for which the usual reasons were a lack of time, forgetting, and not knowing the equipment. Keep that in mind in your own unit, particularly if the person asking is also somebody’s supervisor.',
    ],
    open: 'Whether people feel free to say no, and how this goes in a unit that isn’t used to being recorded. Leiden had been recording for years.',
    from: ['Paper 2', 'Paper 4', 'Paper 1', 'Toolbox 3.1', 'Toolbox 5.3', 'units'],
    plain: 'The story shows this answer already, and the one who hesitates is drawn at “I have been asked to be recorded”.',
  },
  'the-familys-say': {
    title: 'Is the family all right with it?',
    text: [
      'The four units handle this in four different ways, and each fits its own hospital and country. Leiden asks when a family can be seen in the recording. Vienna gives parents a form with which they can opt out. Philadelphia includes it in the agreement on admission, and Melbourne has a waiver for teaching and quality.',
      'So we can’t tell you what the rule is. We can tell you what to ask at your own hospital: whether recordings for quality improvement need consent, what changes when somebody can be recognised, and what changes when you want to use a recording for teaching or research. That last step usually asks for more.',
      'In an emergency there is often no time to ask anything. That is one of the reasons units arrange this beforehand, and one of the reasons to record only hands where that will do.',
    ],
    open: 'How this works when the patient is an adult who can speak for themselves.',
    from: ['units', 'Toolbox 3.1', 'FAQ'],
    check: 'Vienna: its page says opt-out, paper 6 says consent beforehand. To ask Vienna.',
    plain: 'The story shows it for each unit. Here the reader wants to compare, and has to be able to look things up.',
  },
  'kept-for': {
    title: 'How long do you keep it?',
    text: [
      'Anything from “until we have used it” to seven years. Leiden deletes recordings in which people can be recognised and keeps the ones that show only hands, as part of the medical record. The two hospitals in Philadelphia delete after 28 and 45 days unless parents agree to longer. Melbourne has to keep everything for seven years, because the state requires it.',
      'What you choose follows from two things: whether people can be recognised, and whether the recording counts as part of the medical record. Decide both before the first recording, together with whoever is responsible for privacy and IT. It is also one of the first things [your team](the-staffs-say) will ask, and it helps to have an answer.',
      'Keep it on the hospital’s own systems, limit who can open it, and don’t carry it around on a USB stick.',
    ],
    open: 'How long Vienna keeps its recordings.',
    from: ['units', 'Toolbox 3.2', 'Toolbox 9'],
    plain: 'As the family’s: the story has the calendars, and here it is about the terms.',
  },
  'the-family-sees-it': {
    title: 'Can the family see it too?',
    text: [
      'In Leiden and Vienna they can. In Leiden, parents can watch the recording of their child’s first minutes with a member of staff. It is the one that shows only hands, and they can ask for a copy.',
      'You might expect this to lead to complaints. The parents who were asked said they appreciated the openness, and that it made them less inclined to hold the staff responsible if something had gone wrong.',
      'It has also been useful to the team. What parents said about those first minutes was shared in the sessions, and later recordings showed more attention for the parents while the work was going on.',
      'Melbourne doesn’t show recordings to parents, and neither does one of the two hospitals in Philadelphia. If you are just starting, there is no need to settle this straight away.',
    ],
    open: 'What parents said, in their own words, and what the other hospital in Philadelphia does.',
    from: ['Toolbox 3.1', 'Paper 3', 'Paper 2', 'units'],
    draw: 2,
    after: 3,
    board: ['Two parents at the edge of a busy room, behind everybody’s backs.', 'Later, on a sofa with a nurse, they watch the same moment.', 'The next time: one of the people at that table turns round to the parents.'],
  },
  'what-changed': {
    title: 'What changed because of it?',
    text: [
      'In nine months Leiden noted 120 things that could be better. Most were small, and seven in ten were colleagues doing the same thing in a different way. Those went round as tips.',
      'The rest led to training, to a change in a protocol or a piece of equipment, or to a question for somebody else. Twenty-five of them came back on a later recording and needed another round. This is where recording helps twice: it shows you what to change, and later on it shows you whether the change held.',
    ],
    open: 'Whether the changes made a difference to the babies.',
    from: ['Paper 3', 'Paper 6', 'units'],
    page: 'what-changed.html',
    draw: 1,
    after: 0,
    board: ['Done: eight scenes on the page itself.'],
  },
  'how-to-begin': {
    title: 'How do we begin?',
    text: [
      'With a few people who are trusted, from more than one profession. They are recorded first. It is much easier to ask colleagues for something you have already done yourself.',
      'Before you record anything, tell the team what it is for and [what will happen to the recordings](kept-for), and get the agreement of your management. There is [a proposal you can adapt](sheet:proposal). Expect to explain it more than once; that is normal, and it says little about whether people will come round.',
      'Then keep the first one small: a routine procedure, a phone that belongs to the ward, and some time afterwards to watch it with the people who were there. Begin with what went well. Ask them how it was, including the watching itself, and use that to decide on the next one. Don’t be surprised if it feels a little awkward the first time.',
      'Leiden calls its sessions Neoflix, because the name has a positive ring to it. Call yours whatever suits your unit.',
    ],
    open: 'A unit where it didn’t catch on, and why. And what to do if you are the only one who wants it.',
    from: ['Toolbox 2.1', 'Quick-start', 'Paper 2'],
    sheets: ['proposal'],
    draw: 3,
    after: 3,
    board: ['Three people from different professions, and one phone between them.', 'The phone stands against a box of gloves, filming.', 'The same three watch it. One waves a fourth over.'],
  },
  'two-units': {
    title: 'Can two units watch together?',
    text: [
      'Leiden and Vienna did, five times. They chose a procedure both do often, wrote down beforehand how each does it, and then watched one recording from each side in an online meeting of half an hour to an hour.',
      'They found nineteen differences. Seven led to a change or a new insight in one of the units or both. The other twelve stayed as they were, and that is a useful result too: Leiden stitches a breathing tube in place, Vienna tapes it, and both kept doing so after they had seen the other.',
      'The recordings never left the hospital they were made in. Each side shared its screen, and patients were made unrecognisable first.',
      'It took a good deal of organising, and both units had years of experience with their own sessions. It makes more sense as a later step.',
    ],
    open: 'Whether the changes lasted, and whether it works for units with less experience. We know of one pair that has tried it.',
    from: ['Paper 6'],
    draw: 2,
    after: 2,
    board: ['Two rooms side by side, each with the other on its screen.', 'The same step on both sides, done differently.', 'Both look down at their own hands.'],
  },
  elsewhere: {
    title: 'We are not a neonatal unit',
    text: [
      'The four units here all are, so that is where our experience ends. Recording and reviewing isn’t new elsewhere, though. It has been studied in trauma care, obstetrics, paediatrics and resuscitation teams, and it goes back to the 1960s.',
      'Much of this site is about people rather than about newborns: [who gets asked](the-staffs-say), [who watches first](the-first-look), [how you talk about a colleague’s work](the-room). We expect that part to travel. The arrangements with patients are where you will have to do your own thinking, because an adult who is awake can be asked.',
      'If you try it in another field, we would like to hear how it went.',
    ],
    open: 'A first account from outside neonatal care.',
    from: ['Paper 1', 'Toolbox 1.3'],
    plain: 'Nobody outside neonatal care has told us how it went. A picture would suggest that somebody has.',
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
