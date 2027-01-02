/**
 * where.js — which figure stands where. Plain data, node-safe (scripts/figures-check.mjs reads it too).
 *
 * By page, and there by the name of a part in wider/content/more.js (a part without a name: its figure or who says it); `top` is above all the parts.
 *   figure  its name in all.jsx
 *   how     'before' or 'after' the part; 'beside' it, in what is left free there (it costs no height, and where nothing is free it isn't there); or 'instead': then the part's own words are folded under it (`words`: what that fold is called), and its
 *           note and its source stay. `whole`: the figure says every word of the part itself, so nothing is folded.
 *   right   it stays right of the text; the others take turns, left and right (travelling/Page.jsx, `LEFT`)
 *           (A picture that is read along with, Walk.jsx, stands there as `instead` too: its text is the part's `tells`, and the table is folded under it.)
 *   foot    false: the figure says itself where it is from
 *   high    about how high it is in the owner's window: the place that is kept until it is here
 *   shows   of a picture that is read along with: the stop that says most when only one is seen, small, by pointing at a link to it (travelling/peek/Mini.jsx); without it, the one halfway
 *   holds   the words of the page a figure is drawn after, exactly. If one of them changes on the page, the build says that the figure has to be looked at.
 */
const talk = (high) => ({ figure: 'talk', how: 'instead', whole: true, foot: false, high });
const beside = (figure) => ({ figure, how: 'beside', high: 200 });

export const WHERE = {
  'how-this-is-made': { 'The same slide made three times': { figure: 'made-thrice', how: 'after', high: 380 } },
  'about-neoflix': {
    'Is there a fee?': { ...beside('free'), holds: ['No, absolutely none.'] },
    'Who pays for it?': { ...beside('pays'), holds: ['supported the making of this website', 'Five of the six papers mention a grant', 'had no specific grant'] },
    'Is it only for neonatal units?': { ...beside('larger'), holds: ['Trauma teams, operating theatres and others have worked with recordings too.'] },
    'Do we have to sign up?': { ...beside('through'), holds: ['You can use what’s here without telling anybody'] },
    'Do our recordings go to Neoflix?': { ...beside('stays'), holds: ['They stay in your own hospital'] },
    'What can we use and share?': { figure: 'share', how: 'instead', words: 'In full', high: 420, holds: ['Print them, hand them out, and change what doesn’t fit your ward.', 'four are open access. You can pass those on and reuse them if you name the authors, though the guideline from 2024 not for commercial purposes. The interviews with staff and “Record, reflect and refine” are under a publisher’s licence, so for those it’s better to send the link than the PDF.', 'You’re welcome to send colleagues the link.', 'first.\n\nAll of this is about our material.'] },
    'Does this site keep track of visitors?': { ...beside('crumbs'), holds: ['It sets no cookies'] },
  },
  elsewhere: {
    'When it’s a conversation': { ...beside('conversation'), holds: ['point the camera at yourself and not at them'] },
    'An open ward in Sydney': { ...beside('curtain'), holds: ['with a curtain, some tape or a sign'] },
    'A protocol that was acted out first': { ...beside('acted'), holds: ['six times in all'] },
    'Where it made little difference': { ...beside('alike'), holds: ['there was no clear difference between them'] },
    'If your patient can speak for themselves': { ...beside('patient'), holds: ['whether they can see it'] },
    'In your own department': { ...beside('rehearsed'), holds: ['act it out in the room where it would happen, and record that'] },
    'Where else it has been done': { figure: 'fields', how: 'instead', whole: true, high: 330 },
  },
  'the-room': {
    'When somebody is worried': talk(560),
    'Who comes and how often': {
      shows: 1, figure: 'comes', how: 'instead', words: 'All of it in a table', high: 3600,
      holds: ['Fourteen medical staff and one nurse, on average', 'Three times a month', 'Seven medical staff, eight nurses, and a student or researcher, on average. The people in the recording are invited as well.', 'Every other week, for half an hour', 'Staff from more than one discipline', 'Part of the weekly routine', 'The whole unit, led by the fellows. Staff can also watch recordings on their own.', 'Six times a year', 'Mostly junior doctors (37 sessions), nurses separately (9), mixed groups (8), and one-to-one coaching (10)', '64 sessions in about four and a half years, up to January 2024', 'Eleven people from Leiden and five from Vienna on average, online', 'Five sessions in fifteen months, each 30 to 60 minutes'],
    },
    'What had to be adjusted': { ...beside('chair'), high: 440, holds: ['wrote down 68 points about how the sessions themselves were going', 'About a third were about keeping it a safe place to learn, and a quarter about logistics.'] },
    'What staff in Melbourne said': { ...beside('behind'), high: 470, holds: ['eleven doctors and eleven nurses were interviewed', 'Half of them had been to a single session, and none of the nurses had gone through a recording of their own.'] },
    'What people said afterwards': { shows: 1, figure: 'filled', how: 'instead', words: 'All of it in a table', high: 2700, holds: ['There were 297 attendances'] },
  },
  'does-it-work': {
    'What seems to matter': beside('again'),
    'Knowing you’re recorded': beside('knowing'),
    'What we know so far': { shows: 0, figure: 'works', how: 'instead', words: 'In short', high: 3300, holds: ['42 births from 2012 and 2013, compared with 170 from 2016', 'from 196 to 144 seconds', 'Nineteen recordings from the first half of nine months', 'Circulation returned in 41 percent of the patients, compared with 26 before', 'from 63 to 77 percent'] },
    'What the studies found': {
      figure: 'studies', how: 'instead', words: 'The twelve studies in full, with what to bear in mind', high: 720,
      holds: ['Following the guideline, from 63 to 77 percent, and correct documentation, from 39 to 65', 'The recording equipment had changed in between', '42 births from 2012 and 2013, compared with 170 from 2016', 'Nineteen recordings from the first half of nine months of weekly review, compared with nineteen from the second', 'from 196 to 144 seconds, and following the guideline, from 77 to 89 percent', 'Skills training was introduced at the same time', 'The score for the guideline is from one of the two hospitals', 'There was no clear difference in how soon the heart rate came up, or in how many babies went to intensive care', 'Circulation returned in 41 percent of the patients, compared with 26 before', 'were introduced together with the review. Survival went from 3 to 7 percent, a difference small enough to be chance', 'Doing the time-out before a procedure, from 70 to 95 percent', 'They also gave somebody the lead and made the checklist shorter', 'the recordings were audited from a distance', 'though only one of them clearly', 'Following the guideline hardly changed, and for intubation the score went down', 'Three months of feedback without a recording had changed nothing', 'The teams with and without a recording weren’t the same ones', 'people rated the communication and the leadership higher', 'It’s what they thought of it themselves', 'Shorter interruptions for checking the pulse', 'It improved in the same period, which doesn’t show that it was because of the review', 'in most of eleven studies', 'Most studies had no group to compare with'],
    },
  },
  'how-to-begin': {
    'Ask the trauma bay': { ...beside('trauma'), holds: ['Four of the eight programmes that do use it, have it elsewhere in the hospital too, in the trauma bay for instance. Of the 44 that don’t, only three do.'] },
    'If you’re the only one so far': beside('alone'),
    'Step by step': { shows: 6, figure: 'begins', how: 'instead', words: 'All of it in a list', high: 4200 },
    'What Leiden ran into': { figure: 'ran-into', how: 'instead', whole: true, high: 400 },
    'Who you need': { figure: 'need', how: 'instead', whole: true, high: 420, holds: ['Five people, from the team that began with Neoflix', 'Five trained chairs, doctors and nurses, who take turns', 'Senior and junior doctors, nurses, a physician assistant and somebody from quality and patient safety'] },
    'How it grew in Leiden': { figure: 'grew', how: 'instead', whole: true, high: 230, holds: ['The baby and the hands, at birth', 'Weekly review, mostly with doctors', 'Also the whole room, with sound, and procedures on the unit', 'Neoflix: every other week, with doctors and nurses'] },
    'What holds other units back': { figure: 'holds-back', how: 'instead', whole: true, high: 440, holds: ['Of the 95 who were asked, 52 answered. Eight use video review, and these are the nine who would like to but can’t.', 'Of the 44 that don’t'] },
  },
  'kept-for': {
    'The team in Leiden, on what deleting costs (VR is video review)': beside('deleted'),
    'Who does it belong to?': { ...beside('whose'), holds: ['found eleven publications about it, and they don’t agree. Two say that the recording belongs to the patient. Four would put it in the medical record, which may make it the hospital’s, although one of them adds', 'One of those three thinks that the surgeon may have a claim to it. The last two don’t see a clear owner.'] },
    'To arrange with IT': { figure: 'road', how: 'instead', whole: true, high: 280, holds: ['encrypted and over the hospital’s network, so not on a USB stick', 'whether you can see afterwards who did', 'A backup, and what happens to that when the recording is deleted.', 'Fixed names for the files', 'Who deletes, and when.'] },
    'Where it’s kept and for how long': { figure: 'how-long', how: 'instead', words: 'All of it in a table, with where it’s kept and who can open it', high: 2800, holds: ['28 days, longer with consent', '45 days, longer with consent', 'Seven years because of the rules in Victoria', 'Until it has been used. During the study that meant until the end of the project.'] },
  },
  'the-first-look': {
    'Which recording to show': beside('which'),
    'Cutting and blurring': { figure: 'edits', how: 'instead', whole: true, high: 900, holds: ['Write down the times, and go straight to them while you show it.', 'the blur has to follow whoever moves', 'cover what can be read'] },
    'From the recording to the session': { shows: 0, figure: 'first-look', how: 'instead', words: 'The five steps in short', high: 2800, holds: ['About fifteen minutes altogether, for a session of half an hour.'] },
    'Ruben looks back': talk(520),
    'Three more questions, and why': { figure: 'asks', how: 'instead', whole: true, high: 260 },
    'The team in Leiden': beside('beforehand'),
    'How the units arrange it': { figure: 'who-sees', how: 'instead', whole: true, high: 860, holds: ['The people in it with the chair, and after that the session', 'The study team, on a computer with a password, and staff during a review', 'Everybody who works on the unit, also on their own', 'Those who have permission from the audiovisual committee', 'Whoever led the resuscitation can go through it first with a senior doctor, and decide against showing it to a group'] },
  },
  'the-family-sees-it': {
    'To agree on before you offer it': { ...beside('known'), holds: ['That anonymising isn’t watertight: somebody may still be recognised.'] },
    'What parents can see in Leiden': { figure: 'can-see', how: 'instead', whole: true, high: 330, holds: ['The first minutes after birth, with people recognisable'] },
    'How it was for parents in Leiden': { shows: 3, figure: 'watched', how: 'instead', words: 'The same in one piece', high: 2300, holds: ['when recordings of 31 children were watched with their parents, on twenty occasions, and interviewed 25 parents afterwards, thirteen mothers and twelve fathers. Four of the children had died.'] } },
  'like-ours': {
    'If you write to one of them': beside('write'),
    'Which one looks like yours?': { figure: 'yours', how: 'instead', whole: true, high: 760, holds: ['You’re starting on your own, with hardly any time or equipment', 'You’d like doctors and nurses to look back together', 'Your hospital wants to arrange it for everybody at once', 'You’re thinking of procedures on the unit, not only of births'] },
    'Side by side': { figure: 'compare', how: 'instead', whole: true, high: 640, holds: ['Two fixed cameras, eye-tracking glasses', 'One action camera', 'Asked three times', 'Asked verbally', 'Informed, at one of the two hospitals', 'Asked before recording and before review', '28 or 45 days', 'Seven years', 'Mostly junior doctors, and nurses separately'] },
    'With hardly any means': { ...beside('pemba'), high: 430, holds: ['Of the 139 mothers who had agreed to it, 126 were comfortable with it, one wasn’t, and twelve didn’t answer.', 'Of the 26 staff, 24 were comfortable with it.'] },
  },
  'to-keep-going': {
    '58 sessions': { figure: 'sessions-of', how: 'instead', whole: true, high: 260, holds: ['with 113 recordings of nine different procedures'] },
    'What you could keep count of': beside('tally'),
    'When there’s less room for it': { figure: 'less-room', how: 'instead', whole: true, high: 330, holds: ['Skip a session, rather than the first look', 'Show five minutes of one recording in a meeting you already have.', 'Six sessions a year is also a rhythm.', 'Stop collecting new ones for a while, and finish two.'] },
    'What Leiden says helps': { figure: 'helps', how: 'instead', whole: true, high: 420, holds: ['More than one person who leads it', 'a camera that only has to be switched on', 'Telling everybody what came out of it', 'Recording the same procedure again after a few months'] },
    'Looking back together now and then': beside('few'),
    'Where it stopped': { ...beside('stopped'), high: 430, holds: ['one in ten had recorded resuscitations and given it up', 'such as a lack of support from the staff (33 percent) and of people to help run it (24 percent)', 'a lack of people came up at the centres that still did it as well (40 percent)', 'expected problems too, legal ones among them (34 percent)'] },
  },
  'other-uses': {
    'Introducing something new': beside('newcomer'),
    'For teaching': { figure: 'teach', how: 'instead', whole: true, high: 330 },
    'From a recording to a study': { figure: 'study', how: 'instead', whole: true, high: 1000, holds: ['Something keeps coming back', 'It becomes a question', 'You look at it properly', 'There’s an answer', 'And you can look again', '68 couples had agreed, and in the end twenty babies could take part', 'In the eight babies who weren’t breathing, the cords were closed for a median of 93 percent of the time during ventilation.'] },
    'Something they hadn’t known': { ...beside('attempt'), high: 300, holds: ['An attempt took 65 seconds on average, while the guideline there says 30.', 'With a video laryngoscope the first attempt succeeded less often than without one'] },
    'Before any other use': beside('blur'),
    'Coaching in Melbourne': beside('two'),
    'On your own ward': beside('keep'),
  },
  'a-mistake': {
    'What courts have said': { ...beside('cases'), holds: ['found only two court cases'] },
    'To ask your legal department': beside('legal'),
    'If it ended badly': beside('later'),
    'If something goes wrong': { shows: 0, figure: 'mistake', how: 'instead', words: 'In short', high: 3300, holds: ['{most: 84 of them} were about colleagues doing the same thing in different ways'] },
    'Two ways of looking': { figure: 'looking', how: 'instead', whole: true, high: 390 },
    'What to watch for': beside('glass'),
  },
  'to-decide': { 'If they come to you': { shows: 5, figure: 'decides', how: 'instead', words: 'In short', high: 3300, holds: ['{change: Ten} led to a change in a protocol or a piece of equipment'] },
    'What there is to decide': { figure: 'decide', how: 'instead', whole: true, high: 400 },
  },
  'we-debrief': {
    'Even with a stopwatch': { ...beside('stopwatch'), holds: ['In 44 the recording showed a longer time than the form, and in more than half of all 48 it was at least a quarter longer. In five it was at least twice as long.'] },
    'What people remember afterwards': { ...beside('narrow'), holds: ['they sometimes see little more than their own task'] },
    'What you get from each': { figure: 'ways', how: 'instead', whole: true, high: 420, holds: ['What people remember, each from where they stood', 'The order and the times can be looked up', 'This is where you hear it', 'Not in the picture, unless they’re there to tell it', 'Somebody can say so', 'Mostly not in the picture either'] },
    'Doing both': { figure: 'doing-both', how: 'instead', whole: true, high: 760, holds: ['Debrief as you always do', 'Ask whether the recording can be used', 'Look at it together', 'Bring it to a session'] },
    'On your own ward': { figure: 'guess', how: 'before', foot: false, high: 230 },
  },
  'being-recorded': { 'Does it get in the way?': { ...beside('forgotten'), holds: ['I usually forget there is a camera present and work as I normally would.', 'felt self-conscious and hesitant'] }, 'What you could ask first': beside('ask-first'), 'What happens in Leiden': { shows: 1, figure: 'recorded', how: 'instead', words: 'All of it in a list', high: 3300 },
    'What Leiden got out of it': { figure: 'got', how: 'instead', whole: true, high: 480, holds: ['They saw things they did without realising.', 'They noticed how they acted towards each other.', 'They found out how long something had really taken.', 'They heard why a nurse, or a doctor, does it the way they do.'] } },
  'what-changed': { 'When once wasn’t enough': { figure: 'twice', how: 'instead', whole: true, high: 860, holds: ['Of the 120 points 25 came back after something had been done about them, and these four are the ones the paper describes.', 'Told them again, in the newsletter', 'Ordered larger bags, and made a short film with one', 'Gave it more attention in the training', 'Made a time-out, with a checklist'] },
    'On your own ward': { ...beside('three'), holds: ['write down three things: what it is, who takes it further, and when you’ll look at a recording of the same procedure again'] },
    'How much sedation is needed': { ...beside('speaks'), holds: ['the nurse knows the baby best'] },
    'How a point is followed up': { figure: 'rounds', how: 'after', high: 460, holds: ['Leiden reviewed one kind of procedure a month and three in turn, so each came round after three months.', 'the gloves were still by the sink', 'So it was said once more, this time in the newsletter.', 'after nine months that was 120 points'] } },
  'two-units': {
    'How they went about it': { figure: 'together', how: 'instead', whole: true, high: 1100, holds: ['they shared the screen, not the file', 'Choose a procedure', 'Find a recording on each side', 'Make a checklist from both guidelines', 'Take out what identifies somebody', 'Watch both, with a chair from each unit', 'Take it home'] },
    'What a guideline doesn’t show': beside('beyond'),
    'On your own ward': beside('guidelines'),
    'Seven differences': {
      figure: 'moved', how: 'instead', whole: true, high: 900,
      holds: ['They noted nineteen relevant differences, of which seven led to a change or a new insight. In the other cases both kept doing what they did.', 'Vienna uses it more often.', 'One of the two took over the other’s. The paper isn’t consistent about which.', 'Leiden has trained its staff in comfort measures, since January 2024.', 'Leiden cuts the cord differently, so that the clamp stays out of the field. Vienna added the draping to its checklist.', 'Vienna trains junior staff in ultrasound, and has made a guideline.', 'Both use ultrasound more often.', 'Leiden is including Vienna’s set-up in its own plans.'],
    },
    'And some that stayed': { figure: 'stayed', how: 'instead', whole: true, high: 900, holds: ['Sutured', 'Adhesive strips', 'Fentanyl and vecuronium', 'Muscle tone and the reflex of the toes', 'If the baby is more than a day old', 'In a sterile bag', 'After three minutes at the earliest', 'After two minutes at the earliest'] },
  },
  'a-session': {
    'How the half hour goes': { figure: 'along', how: 'instead', words: 'The five moments in short', high: 5200 },
    'If your first one is this week': { figure: 'this-week', how: 'instead', whole: true, high: 860, holds: ['A second camera, editing, better sound', 'Joining online', 'A complete guideline', 'Somebody who writes down what came out'] },
    'How it goes in Melbourne': { figure: 'melbourne', how: 'instead', whole: true, high: 980 },
  },
  'the-staffs-say': {
    '80 of 125': { figure: 'of-them', how: 'instead', whole: true, high: 150 },
    'What people were hesitant about': { figure: 'worries', how: 'instead', whole: true, high: 1400, holds: ['They forgot about it once they were working.', 'Trust grew once they had sat in on a few, among nurses in particular.', 'The trainees saw it as one more chance to learn.'] },
    'Asking three times': { figure: 'asked-thrice', how: 'instead', words: 'The three moments in short', high: 2800, holds: ['If somebody in the team would rather not, you don’t record.', 'say whether it can be shown', 'Somebody who agreed earlier can still say no.'] },
    'In a team that was new to it': { ...beside('discomfort'), holds: ['On a scale from 1 to 5, their discomfort went from 3 to 2'] },
    'If somebody says no': beside('cover'),
    'What people asked in Toronto': { ...beside('presented'), holds: ['Hardly anybody knew, although there had been several presentations.'] },
  },
  'the-familys-say': {
    'What the units ask': { figure: 'family-asked', how: 'instead', right: true, words: 'A table of what is asked', high: 2300 },
    'In the United States': { figure: 'nine', how: 'instead', whole: true, high: 130, holds: ['Nine hospitals there that use video review in neonatal care were asked how they arrange it. Four require consent. Five don’t, and in two of those five families can opt out.'] },
    'What a family will want to know': { figure: 'to-know', how: 'instead', whole: true, high: 620 },
  },
  'what-it-costs': {
    'What keeps it small': beside('small'),
    'Finding a time': { ...beside('afternoon'), holds: ['in the afternoon, when both doctors and nurses can come'] },
    'Where it took a lot of time': { figure: 'sum', how: 'after', foot: false, high: 380 },
    'What to put in a budget': { figure: 'budget', how: 'instead', whole: true, high: 620, holds: ['A phone or tablet that belongs to the ward, and a stand', 'An action camera, separate microphones, or fixed cameras.', 'Software that can put several recordings side by side', 'Connecting the monitor’s data'] },
    'The hours in Leiden': { shows: 2, figure: 'takes', how: 'instead', words: 'All of it in a table', high: 3300, holds: ['Seventeen times half an hour is {together: eight and a half hours}', '2 to 3 hours for each session, with the first look included', 'Half an hour, with seventeen people on average'] },
  },
  'what-is-recorded': {
    'What you can’t tell from the picture': beside('unseen'),
    'What the units use': {
      figure: 'uses', how: 'instead', words: 'What each unit uses exactly', high: 430,
      holds: ['A GoPro for the whole room, with a microphone. A webcam on the baby and the hands, together with the respiratory function monitor.', 'Fixed cameras, among them a GoPro, and glasses', 'One view from above the bed, one of the room for caesarean sections, a wide angle, and the monitor, with sound (LiveCapture)', 'One view from above the bed, a wide angle, and the monitor, with sound (LiveCapture)', 'for the whole room and with the monitor in the picture as well', 'the staff by their voices'],
    },
    'On the day': { shows: 2, figure: 'on-the-day', how: 'instead', words: 'The five steps in short', high: 2800 },
    'The equipment': { figure: 'views', how: 'instead', whole: true, high: 860 },
    Settings: { figure: 'settings', how: 'instead', whole: true, high: 420, holds: ['1080p if your storage allows it, and at least 720p.', 'Thirty frames a second, or sixty if you want to look closely at quick movements.'] },
    'What gets missed': { figure: 'missed', how: 'instead', whole: true, high: 860 },
    'The sound in Leiden': { figure: 'sound', how: 'instead', whole: true, high: 330 },
  },
};

/** At the foot of each unit's card, under one of the eight questions (glances.jsx). */
export const GLANCE = { figure: 'glance', high: 96 };

/** In the margin of the contents (doodles.jsx); its part is a group of chapters, or `top`. */
export const DOODLES = { figure: 'doodles', high: 0 };
/** What has strayed from there to the name of a group: not to every one (and one is on the rule). */
const STRAYED = ['rule', 'Before you begin', 'Record', 'Reflect', 'Refine', 'What it rests on'];
export const strayAt = (name) => (STRAYED.includes(name) ? { figure: 'stray', high: 0, part: { name } } : {});

/** At the head of each list under What there is to use, on the contents (moments.jsx); its part is the list, { name }. */
export const MOMENT = { figure: 'moment', high: 104 };

/** A small mark at the head of a sheet's part (marks.jsx): how many parts of it have one. They float beside the lines, so a sheet stays one sheet of paper. */
export const MARKED = { overview: 4, proposal: 5, chair: 4, 'first-look': 4, parents: 3, agreement: 2, team: 3, points: 3, leiden: 9, vienna: 9, philadelphia: 9, melbourne: 9 };
export const sheetMark = (sheet, n) => (n < (MARKED[sheet] || 0) ? { figure: 'mark', high: 40 } : {});

export const keyOf = (part) => part.name || part.figure || part.who;
export function figureAt(slug, part) {
  return WHERE[slug]?.[part === 'top' ? 'top' : keyOf(part)];
}
