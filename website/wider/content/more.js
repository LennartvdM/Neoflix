/**
 * more.js — what stands under an answer (places.js): what a colleague can use or check. Plain data, node-safe; the story's session draws it.
 *
 * The owner, 2026-12-27: one site that flows out of the story, where this layer was "quite meagre ... substance wise", and it "merges seamlessly
 * into the toolbox". So: no more prose, but tables, steps, lists, figures, and passages as they stand. The voice is that of places.js; a cell or a line may be short.
 *
 * Kinds: table { name, heads, rows, note } (the first column names the row) · steps { name, steps: [{ title, text? }], continues? } (`continues`: counts on from the steps before) · list { name, lines }
 * · number { figure, what } · passage { text, who } · history { name, text } · text { name, text }
 * · dialogue { name, at, lines: [{ who, text }], note } (what was said, word for word; `at` is the second in the film it starts). Each has `from`: names of sources (places.js, NAMES).
 * Not part of PLACES on purpose: places.js is in the first chunk of every page (routeMeta.js), and this only belongs on its own page.
 * · clip { name, clips: [{ src, alt, what }] } (real clips out of the toolbox, by their address under /docs-assets/; each needs its picture in public/travelling/clips/<name>.webp)
 * A part, or one step, may name a small living drawing beside it: `draw: 'changed/gloves1'` (the folder in public/wider/ and the act; travelling/Page.jsx draws it).
 * Links in a text are written as in places.js. A passage is verbatim, from the four open papers, the film's subtitles or the toolbox.
 * `scripts/wider-more.mjs` (in build.sh) holds it to that. What the sources don't say is said in a note, or left out.
 */
export const MORE = {
  'what-is-recorded': [
    {
      kind: 'table', name: 'The equipment',
      heads: ['', 'What you get', 'What’s difficult about it'],
      rows: [
        ['A camera on the wall or ceiling', 'The whole team, and the same view every time, so that recordings can be compared.', 'It has to be installed, and it can’t follow when things happen elsewhere in the room.'],
        ['A phone or tablet', 'Something most wards already have, and that everybody can operate.', 'Handheld it’s shaky, so it needs a stand. Calls and notifications have to be off. It has to belong to the ward and be set up by IT, with nothing going to the cloud: on somebody’s own phone the recording goes home with them.'],
        ['An action camera, such as a GoPro', 'A wide view from something small that can be fixed almost anywhere.', 'In its waterproof housing the sound is poor, so you’d add a microphone. Melbourne’s sometimes overheats.'],
        ['Eye-tracking glasses', 'What the person doing the procedure sees, including small work that can’t be filmed from a distance.', 'Switching them on takes several steps, which is awkward in an emergency. The picture moves with the head, and the rest of the team is mostly out of view. They cost 10,000 to 20,000.'],
        ['The videolaryngoscope', 'The airway itself, during an intubation.', 'It’s a separate recording, to be combined with the others.'],
        ['The respiratory function monitor', 'Pressures and flows during ventilation, next to what people were doing.', 'The recordings have to be synchronised, and not every unit has one.'],
      ],
      note: 'The glasses are the only item the toolbox gives a price for, and it doesn’t mention the currency.',
      from: ['Toolbox 6', 'Paper 5', 'Paper 6', 'units'],
    },
    {
      kind: 'clip', name: 'In use',
      clips: [
        { src: '/docs-assets/gopro-aangezet-op-opvangkamer-geknipt.mp4', alt: 'A colleague switches on the GoPro in the resuscitation room and steps back; two others are at the bed behind him.', what: 'The GoPro is switched on in the resuscitation room.' },
        { src: '/docs-assets/ruben-zet-bril-op.mp4', alt: 'Ruben takes the glasses and a small recorder from a trolley, clips the recorder on and puts the glasses on.', what: 'Ruben puts on the eye-tracking glasses. The cable goes to a small recorder.' },
        { src: '/docs-assets/opzetten-tobii-bril.mp4', alt: 'A room on the unit, first from the height of a table, then moving as the glasses are picked up. Somebody stands there with a phone.', what: 'What the glasses record themselves, on another occasion: first from the table, then as they’re picked up.' },
      ],
      from: ['Toolbox 6'],
    },
    {
      kind: 'table', name: 'What the units use',
      heads: ['', 'Delivery or resuscitation room', 'On the unit', 'Who can be recognised'],
      rows: [
        ['Leiden', 'A GoPro for the whole room, with a microphone. A webcam on the baby and the hands, together with the respiratory function monitor.', 'Eye-tracking glasses (Tobii Pro)', 'Everybody, except on the recording of the hands, which has no sound'],
        ['Vienna', 'Fixed cameras, among them a GoPro, and glasses', 'The same, with glasses from Tobii Pro and ViewPoint System', 'The baby and the staff'],
        ['Philadelphia, University hospital', 'One view from above the bed, one of the room for caesarean sections, a wide angle, and the monitor, with sound (LiveCapture)', 'Mobile cameras and eye-tracking glasses (Tobii Pro)', 'The baby and the staff'],
        ['Philadelphia, Children’s Hospital', 'One view from above the bed, a wide angle, and the monitor, with sound (LiveCapture)', 'Not described', 'The staff, on the wide angle'],
        ['Melbourne', 'One GoPro with an extra wide lens, fixed to the resuscitator with magnets, so that the monitor is in the picture as well', 'Not described', 'The baby, and the staff by their voices; of them you see hands and arms'],
      ],
      note: 'As the units describe it themselves. Models will have changed since.',
      from: ['units', 'Paper 6'],
    },
    {
      kind: 'passage',
      text: 'Although more cameras present to record the procedures would provide a more comprehensive view, it would also take more time to set up. Therefore, we chose one or two camera angles to record the neonatal procedures to minimise the time required to prepare for recording.',
      who: 'The team in Leiden', from: ['Paper 4'],
    },
    {
      kind: 'steps', name: 'On the day',
      tells: [
        { at: 'Before the procedure', text: 'If {camera: the camera} is in place beforehand, it only has to be switched on. Check that {front: nobody will be standing in front of it}, and listen to {sound: a few seconds of sound}.' },
        { at: 'Say that it’s on', text: '{says: One sentence} before you begin is enough, as long as {team: everybody in the room} has heard it.' },
        { at: 'Start early', text: '{start: The preparation} and {timeout: the time-out} are part of it. At one of the hospitals in Philadelphia the beginning is sometimes missing, because {button: nobody pressed the button in time}.' },
        { at: 'Leave it running', text: 'Also when things don’t go as planned, unless the recording gets in the way of care. Then how {comes: everybody responded} is on it as well.\n\nA complication is reported as it always is, [whether it was recorded or not](/questions/a-mistake).' },
        { at: 'Take it off the device', text: 'In Leiden this is the first thing that happens after a recording: {takes: somebody takes it off}, and it goes to {server: a protected server}. [How long it’s kept](/questions/kept-for) there differs a lot between the units.' },
        { at: 'And on your own ward', text: 'You can begin with {phone: a phone that belongs to the ward}, on a stand. Have {it: somebody from IT} set it up, so that it’s locked and nothing goes to the cloud.\n\nAnd agree on {who: who takes the recording off it}, so that it never stays there.' },
      ],
      steps: [
        { title: 'Prepare what you can', text: 'Put the camera in place before the procedure, so that it only has to be switched on. Check that nobody will be standing in front of it, and listen to a few seconds of sound.' },
        { title: 'Say that it’s on', text: 'One sentence before you begin is enough, as long as everybody in the room has heard it.' },
        { title: 'Start early', text: 'The preparation and the time-out are part of it.' },
        { title: 'Leave it running', text: 'Also when things don’t go as planned, unless the recording gets in the way of care. A complication is reported as it always is, [whether it was recorded or not](/questions/a-mistake).' },
        { title: 'Take it off the device', text: 'In Leiden this is the first thing that happens after a recording, and then it’s stored on a protected server. Agree with IT on how. [How long it’s kept](/questions/kept-for) after that differs a lot between the units.' },
      ],
      from: ['Toolbox 8.1', 'Toolbox 8.3', 'Toolbox 9', 'Paper 4', 'units', 'Quick-start'],
    },
    {
      kind: 'list', name: 'Settings',
      lines: [
        '1080p if your storage allows it, and at least 720p.',
        'Thirty frames a second, or sixty if you want to look closely at quick movements.',
        'Zoom set beforehand and then left alone.',
        'White balance and exposure set by hand for that room, if the camera can do that.',
        'The microphone close to whoever speaks most.',
      ],
      from: ['Toolbox 8.2', 'Toolbox 7.2'],
    },
    {
      kind: 'history', name: 'What gets missed in Philadelphia',
      text: 'The biggest problem at the University hospital is an unexpected, acute resuscitation, where the beginning may be missing because nobody pressed the button in time. Now and then a recording is also stopped too early. They describe this as rare. The mobile set-up is hard to get into place quickly and doesn’t always give a good view, and the glasses take time to set up and to analyse.',
      from: ['units'],
    },
    {
      kind: 'history', name: 'The sound in Leiden',
      text: 'Before Neoflix, the recordings had shown only the baby and the hands, without sound. After sound was added, it turned out after a few sessions that there was too much background noise in the delivery room to judge how people communicated, so wireless microphones (Rode Wireless Go) were added. Since people can be recognised by their voices, the toolbox advises asking staff for explicit consent for the sound, and deleting it afterwards if you don’t need it.',
      from: ['Paper 4', 'Toolbox 3.3'],
    },
    {
      kind: 'number', figure: '80 of 125',
      what: 'people working on the unit in Leiden had recorded a procedure at least once after nine months.',
      from: ['Paper 4'],
    },
  ],
  'the-room': [
    {
      kind: 'dialogue', name: 'When somebody is worried', at: 202,
      lines: [
        { who: 'Senior nurse', text: 'Alright, let me say something here. How can it be that you just didn’t stop? Clearly the saturations were already at 60%. The baby wasn’t doing well at all.' },
        { who: 'Chair', text: 'Currently you’re levying feedback at the person, which isn’t what we agreed to. Could you consider rephrasing your question, using the feedback guidelines?' },
        { who: 'Senior nurse', text: 'Alright, let’s see. Personally, I’m used to stopping earlier when the baby desaturates. Is there a particular reason to wait longer in this situation?' },
        { who: 'Ruben', text: 'Yeah, I also had some trepidations myself.' },
      ],
      note: 'Without the voice-over in between.',
      from: ['film'],
    },
    {
      kind: 'table', name: 'Who comes, and how often',
      // Read along with a picture (wider/figures/Walk.jsx): {name: these words} point at something in it.
      tells: [
        { at: 'Leiden, in 2018', text: 'This is what an average session in Leiden looked like in 2018. There were {doctors: fourteen medical staff} and {nurse: one nurse}, the one in green. They held a session {often: three times a month}.' },
        { at: 'Leiden, in 2022', text: 'Then nurses were invited explicitly, and the session was held at a time when both could come. By 2022 there were {nurses: eight nurses} and {doctors: seven medical staff} on average, with {other: a student or researcher}.' },
        { at: 'And the time it takes', text: 'It’s {often: every other week} now, so there are fewer sessions than there were, and it takes {half: half an hour}. The people in the recording are invited as well.' },
        { at: 'Melbourne', text: 'Melbourne mostly keeps the two apart. Every square is a session: {doctors: 37 for junior doctors}, {nurses: nine for nurses}, and {mixed: eight for both}. The other {single: ten were one-to-one coaching}.\n\nThat makes 64 in about four and a half years, up to January 2024, or {often: a little more than one a month}.' },
        { at: 'Vienna', text: 'In Vienna a session is {often: part of the weekly routine}, and there are {staff: staff from more than one discipline}. How many usually come we don’t know.' },
        { at: 'Philadelphia, University hospital', text: 'Here {fellow: the fellows} lead a session for {unit: the whole unit}, {often: six times a year}. In between, staff can also watch recordings {alone: on their own}.' },
        { at: 'Leiden and Vienna together', text: 'They’ve also done it with each other, online, with {leiden: eleven people from Leiden} and {vienna: five from Vienna} on average. It happened {often: five times in fifteen months}, for 30 to 60 minutes each. What they took home from it is at [Can two units watch together?](/questions/two-units)' },
        { at: 'And on your own ward', text: 'It doesn’t have to be sixteen people. In Melbourne they sit down with {few: four to ten}.\n\nTwo things helped in Leiden, and neither takes any equipment: {invite: ask the nurses explicitly}, and choose {time: a time when both can come}.' },
      ],
      heads: ['', 'Who', 'How often'],
      rows: [
        ['Leiden, in 2018', 'Fourteen medical staff and one nurse, on average', 'Three times a month'],
        ['Leiden, in 2022', 'Seven medical staff, eight nurses, and a student or researcher, on average. The people in the recording are invited as well.', 'Every other week, for half an hour'],
        ['Vienna', 'Staff from more than one discipline', 'Part of the weekly routine'],
        ['Philadelphia, University hospital', 'The whole unit, led by the fellows. Staff can also watch recordings on their own.', 'Six times a year'],
        ['Melbourne', 'Mostly junior doctors (37 sessions), nurses separately (9), mixed groups (8), and one-to-one coaching (10)', '64 sessions in about four and a half years, up to January 2024'],
        ['Leiden and Vienna together', 'Eleven people from Leiden and five from Vienna on average, online', 'Five sessions in fifteen months, each 30 to 60 minutes'],
      ],
      note: 'The Children’s Hospital in Philadelphia doesn’t describe its sessions separately. On the page the two hospitals share, the multidisciplinary ones are said to be very well attended.',
      from: ['Paper 4', 'Paper 6', 'units'],
    },
    {
      kind: 'table', name: 'What people said afterwards',
      tells: [
        { at: 'Everybody who came', text: 'In those nine months there were eighteen sessions in Leiden. {all: Each head} is one time that somebody came, 297 altogether. Afterwards they were asked how it had been.' },
        { at: 'The ones who filled in a form', text: 'They could do that without their name, and time was taken for it. Even so, {none: about four in ten} left without filling one in, and what they thought isn’t known.\n\nThat leaves {forms: 179 forms}: 72 by medical staff, 104 by nurses, and three by students or researchers.' },
        { at: 'Did it feel safe?', text: 'Nearly everybody who filled one in had {safe: felt safe enough to voice their opinion}: 173 of the 179. {not: Six} hadn’t, or weren’t sure. That’s few, but it’s good to know that they were there.' },
        { at: 'Was there room to speak?', text: '169 thought that they’d had {speak: enough opportunity to speak}, and 170 that {rules: the rules for feedback} had been used sufficiently.' },
        { at: 'And does it make care better?', text: '{better: 161 thought so}. {not: Eighteen} didn’t, or weren’t sure, which makes it the question with the most doubt. It’s also only what they expected: whether patients are better off is [another matter](/questions/does-it-work).' },
        { at: 'And on your own ward', text: 'Take {moment: a moment for it} while everybody is still in the room. Leiden {code: shows a QR code} at the end, and lets people fill it in there and then.\n\nIf somebody gives a low score for safety, bring it up with the group before the next session. [The questions](/sheets/afterwards) are further down this page, to print.' },
      ],
      heads: ['After a session in Leiden', 'Agreed, or agreed strongly'],
      rows: [
        ['I felt safe enough to voice my opinion', '173 of 179'],
        ['I had enough opportunity to speak', '169 of 179'],
        ['The rules for feedback were used sufficiently', '170 of 179'],
        ['The sessions contribute to better care', '161 of 179'],
      ],
      note: 'These are forms, not people: somebody who came more often could fill one in each time. There were 297 attendances, so about four in ten left without filling one in, and what they thought isn’t known. The questions are shortened here.',
      from: ['Paper 4'],
    },
    {
      kind: 'history', name: 'What had to be adjusted',
      text: `In nine months the study group in Leiden wrote down 68 points about how the sessions themselves were going, more than half of them in the first three months. About a third were about safety, and a quarter about logistics.

So the form changed along the way. They added a closing round, in which the chair repeats what was learned and people agree on what follows from it. The chairing went round among doctors and nurses who had been trained for it, partly to share out the two to three hours of preparation. A newsletter was started for those who couldn’t be there.`,
      from: ['Paper 4'],
    },
    {
      kind: 'passage',
      text: 'Everyone in the room and on the video is smart, well-trained, trying their best, wants to improve, and everything in the session is confidential.',
      who: 'What everybody signs for in Melbourne', from: ['units'],
    },
    {
      kind: 'number', figure: '101 of 125',
      what: 'people working on the unit in Leiden had been to at least one session after nine months.',
      from: ['Paper 4'],
    },
    {
      kind: 'history', name: 'What staff in Melbourne said',
      text: 'In Melbourne eleven doctors and eleven nurses were interviewed about the sessions there. All of them found them useful. Several said that they get to see too few resuscitations to feel competent, and that this way they see more of them.\n\nSome were afraid of being judged by their colleagues, junior nurses in particular, and hesitated to be recorded or to say something in the group. Some nurses suggested that a nurse could lead as well, since the sessions were all led by a doctor.\n\nHalf of them had been to a single session, and none of the nurses had gone through a recording of their own. Those who didn’t care for it may not have responded. And since the consultant who runs the sessions was one of the researchers, people may have been milder than they would otherwise be, although somebody else did the interviews.',
      from: ['Weimar 2025'],
    },
  ],
  'the-first-look': [
    {
      kind: 'dialogue', name: 'Ruben looks back', at: 57,
      lines: [
        { who: 'Colleague', text: 'I’m curious. What do you remember about the procedure?' },
        { who: 'Ruben', text: 'I found it difficult to get the catheter right. I could see everything clearly, however actually inserting the catheter was tough.' },
        { who: 'Ruben', text: 'It kept moving backward. I couldn’t manage to get it ventral. It just wouldn’t stay forward.' },
        { who: 'Colleague', text: 'Right, do you have any questions for your colleagues about the footage?' },
        { who: 'Ruben', text: 'Yeah, I’m curious how they handle this, if they’ve ever had the same issue, and how they fixed it.' },
      ],
      note: 'From the film about a session in Leiden: Ruben did the procedure, on an evening shift. Without the voice-over in between.',
      from: ['film'],
    },
    {
      kind: 'steps', name: 'From the recording to the session',
      tells: [
        { at: 'Before anybody else', text: '{them: The people in the recording} look at it with {chair: the chair}. {others: The others} see it later, and only if everybody in it agrees.' },
        { at: 'What do you remember?', text: 'It’s a good question to begin with, {play: before you press play}. In the delivery room, what was written in the file afterwards turned out to differ often from what the recording showed, and {them: people remember} it each in their own way.' },
        { at: 'What the camera missed', text: 'Then you watch it. The recording doesn’t show {around: what was going on around it}: how busy it was, the time of day, what had happened just before. {them: They can say so}, and the group won’t know it otherwise.' },
        { at: 'Which part to show', text: 'For a session of half an hour {fifteen: about fifteen minutes} is enough, so that half of the time is left to talk. {cut: The beginning and the end}, where nothing happens, can go.' },
        { at: 'Whether it can be shown', text: 'This is a separate question from whether it could be recorded, and {them: the answer can be different}. [If one of them says no](/questions/the-staffs-say), it isn’t shown.' },
        { at: 'And on your own ward', text: 'In Leiden it costs the chair {time: two to three hours} to prepare a session, with this included. You can keep it smaller to begin with: one recording, the people who are in it, and {ask: one question}, for instance what went well.\n\nThere are more of them on [the sheet for a first look](/sheets/first-look).' },
      ],
      steps: [
        { title: 'Look at it together', text: 'The chair and the people in the recording, before anybody else.' },
        { title: 'Decide what it’s about', text: 'A theme such as communication, or an open discussion. Leiden lets it depend on how intensive the care was.' },
        { title: 'Choose the fragments', text: 'About fifteen minutes altogether, for a session of half an hour. Cut the beginning and the end where nothing happens.' },
        { title: 'Ask whether it can be shown', text: 'This is a separate question from whether it could be recorded, and [the answer can be different](/questions/the-staffs-say).' },
        { title: 'Invite them', text: 'The people in the recording can tell the others what isn’t in the picture.' },
      ],
      from: ['Paper 4', 'Paper 1', 'Toolbox 10', 'Toolbox 9', 'Toolbox 11.3'],
    },
    {
      kind: 'table', name: 'What to ask, and why',
      heads: ['', 'What it brings up'],
      rows: [
        ['What do you remember?', 'Best asked before you press play. In the delivery room, what was written in the file afterwards turned out to differ often from what the recording showed.'],
        ['What went well?', 'Something to begin the session with.'],
        ['Did you see anything you hadn’t noticed at the time?', 'What people did without realising it, or how long something really took.'],
        ['What was going on that we can’t see?', 'How busy it was, the time of day, what had happened just before. The group won’t know unless somebody says so.'],
        ['What would you like to ask your colleagues?', 'A question of their own, so that the session is about something they want to know. In the film, Ruben’s was about the catheter, and it led to a tip that others could use.'],
      ],
      note: 'All the questions are on [the sheet for a first look](/sheets/first-look).',
      from: ['Toolbox 10', 'Paper 1', 'Paper 2', 'film'],
    },
    {
      kind: 'passage',
      text: 'The viewing of a video with the participants prior to the session gave the necessary context and was considered a success factor and an important precondition for a safe learning environment.',
      who: 'The team in Leiden', from: ['Paper 4'],
    },
    {
      kind: 'table', name: 'How the units arrange it',
      heads: ['', 'Who can see a recording', 'What staff are asked'],
      rows: [
        ['Leiden', 'The people in it, with the chair, and after that the session', 'Before recording, afterwards, and again before it’s shown, if they can be recognised'],
        ['Vienna', 'The study team, on a computer with a password, and staff during a review', 'Verbal consent; at which point isn’t described'],
        ['Philadelphia, University hospital', 'Everybody who works on the unit, also on their own', 'They are informed. Consent is only needed for education elsewhere.'],
        ['Philadelphia, Children’s Hospital', 'Those who have permission from the audiovisual committee', 'Not described'],
        ['Melbourne', 'Whoever led the resuscitation can go through it first with a senior doctor, and decide against showing it to a group', 'To agree before recording, and more formally before a session, by word of mouth, email or text. Usually the fellow who manages the airway and the nurse in charge of the monitoring are asked. For the consultants there’s a standing consent.'],
      ],
      from: ['units', 'Paper 4', 'Weimar 2025'],
    },
  ],
  // The toolbox's quick-start, its fourteen steps in its own four parts, in our words (the story's session made these); then what Leiden ran into.
  'how-to-begin': [
    {
      kind: 'steps', name: 'Step by step',
      // Read along with a picture (wider/figures/begins.jsx): {name: these words} point at something in it.
      tells: [
        { at: 'Find a few who want to go first', text: 'Begin with {few: a few colleagues who don’t mind being recorded}. It helps if others trust them, and if they aren’t all from one profession. In Leiden there were five.\n\nYou’ll need them twice: to be in the first recording, and to explain it to the rest. You could {ask: ask it} like this: “We’d like to record something we do every day, and look at it together afterwards. Would you mind being in the first one?”' },
        { at: 'Tell everybody', text: 'Then {team: the rest of the team}. Everybody who may be involved should hear about it before it begins, and in more than one meeting, because there’s always somebody who couldn’t be there.\n\nWhat they’ll want to {told: hear from you} is what it’s for, who gets to see a recording, and [how long it’s kept](/questions/kept-for). That it won’t be used to assess anybody can’t be said too often.' },
        { at: 'Knock on three doors', text: '{head: Management} has to agree. A small trial is the easiest thing to ask for, and [this is what they tend to ask](/questions/to-decide).\n\n{privacy: Privacy or legal} can tell you what has to be asked of [families](/questions/the-familys-say) and of [staff](/questions/the-staffs-say). {it: IT} can set up the phone, and arrange how a recording gets from there to a protected place.\n\nIn an American survey, this is what held units back most when they wanted to begin, so it’s worth starting early.' },
        { at: 'Choose something ordinary', text: 'Take {procedure: a procedure you do often and know well}, with little at stake, so that the first recording isn’t the difficult one. Keep it short.\n\n{phone: A phone that belongs to the ward} will do. Put it on a stand, with its notifications off, and look beforehand whether somebody will be standing in front of it. [What the four units use](/questions/what-is-recorded) can wait until later.' },
        { at: 'Record it', text: 'On the day itself you ask {them: everybody who will be in it}. If one of them would rather not, you don’t record, and you try again another time.\n\nWhen {on: it’s on}, say so once, and leave it running. Afterwards the recording goes from the phone to the place you agreed on with IT.' },
        { at: 'Look at it with those who were in it', text: 'Nobody else has seen it yet. {them: The people who were in it} look at it with you, and you begin with what went well.\n\nAt the end you ask whether {shown: it can be shown} to the others. That’s a new question, and the answer can be a different one. There are [a few questions for this first look](/sheets/first-look) that you can take along.' },
        { at: 'Half an hour with the team', text: 'Choose {time: half an hour in which both doctors and nurses can come}. {you: You} open it: it’s for learning, and thank you to {them: the people who let themselves be recorded}.\n\nThen a few rules for {team: everybody}. Be specific, describe without judging, and talk about what was done, not about who did it. The rest is mostly helping people say what they saw. [A list for the chair](/sheets/chair) goes from the week before to the last five minutes.' },
        { at: 'Before they leave', text: 'Ask {form: how it was}: what they learned, and whether it felt safe enough to speak. There are [a few questions](/sheets/afterwards) ready to use.\n\nThen take {one: one point} that came up, and agree on {who: who takes it further}. Tell the others as well what came out of it, also those who weren’t there.\n\nAfter that you can decide together whether you go on, and with what.' },
        { at: 'And this week', text: 'For the first step you don’t need a camera or a plan yet. {ask: Ask} {colleague: one colleague}, over coffee, whether they’d like to try this with you.\n\nIf they do, there’s [one page with the whole of it](/sheets/overview) to look at together, and [a proposal](/sheets/proposal) for when you go to management.' },
      ],
      steps: [
      { title: 'Decide what you want from it', text: 'Getting better at one procedure, for instance, or seeing where a process stalls.' },
      { title: 'Explain it to the team and to management', text: 'To everybody who will be involved, and in more than one meeting. Management has to agree, and [this is what they tend to ask](/questions/to-decide).' },
      { title: 'Write down how you handle privacy', text: 'Consent of [staff](/questions/the-staffs-say) and [families](/questions/the-familys-say), where a recording is stored, who may see it and [how long it’s kept](/questions/kept-for).' },
      { title: 'Find a few people who want to go first', text: 'Colleagues who don’t mind being recorded and who can explain it to the others.' },
      { title: 'Choose something routine', text: 'A familiar procedure with little at stake, so that the first recording isn’t the difficult one. [What the four units record](/questions/what-is-recorded).' },
      { title: 'Keep the equipment simple', text: 'A phone that belongs to the ward will do. Have IT set it up, so that it’s locked and nothing goes to the cloud.' },
      { title: 'Watch it with the people who are in it', text: 'What went well comes first, and then what could be better. There are [questions for that first look](/sheets/first-look).' },
      { title: 'Agree on how feedback is given', text: 'Be specific, describe without judging, and talk about what was done instead of who did it. [Who is in the room](/questions/the-room) has more on why.' },
      { title: 'Say that it’s for learning', text: 'At the start, every time.' },
      { title: 'Thank the people who let themselves be recorded' },
      { title: 'Help people say what they saw', text: 'There’s [a list for the chair](/sheets/chair), from the week before to the last five minutes.' },
      { title: 'End with what you take from it' },
      { title: 'Ask the team how it was', text: 'What they learned, and whether it felt safe. [A few questions](/sheets/afterwards) they can fill in before they leave.' },
      { title: 'Then decide how to go on', text: 'With the trial and what the team said about it you can write your own way of working, and widen it from there: longer recordings, and procedures that are less simple.' },
      ],
      note: 'What you could say to a colleague is our own suggestion.',
      from: ['Quick-start', 'Toolbox 2.1', 'Toolbox 2.3', 'Paper 4'],
    },
    {
      kind: 'table', name: 'Who you need',
      heads: ['', 'What for', 'In Leiden'],
      rows: [
        ['A few people who go first', 'To be recorded, and to explain it to the others. It helps if colleagues trust them, and if they aren’t all from one profession.', 'Five people, whom the toolbox introduces by name'],
        ['Somebody to chair', 'To prepare a session and to lead it. The whole unit has to be able to trust them.', 'Five trained chairs, doctors and nurses, who take turns'],
        ['A small group behind it', 'To look at how the sessions are going, and change what doesn’t work.', 'Senior and junior doctors, nurses, a physician assistant and somebody from quality and patient safety, who met every two weeks'],
        ['Management', 'To give permission, and to tell the staff about it themselves.', 'Not described'],
        ['Legal, privacy and IT', 'To settle where recordings go, who can open them, and when they’re deleted.', 'Not described'],
      ],
      from: ['Paper 4', 'Paper 2', 'Toolbox 2.1', 'Toolbox 2.3'],
    },
    {
      kind: 'table', name: 'What Leiden ran into',
      heads: ['', 'What they did about it'],
      rows: [
        ['People forgot to record', 'A short manual with the equipment, and a reminder at the morning handover. It stayed voluntary.'],
        ['It wasn’t clear what would happen to a recording', 'A fixed route for consent, so that everybody knew nothing would be shown without their agreement.'],
        ['Some people were nervous about being recorded', 'It helped to have sat in on a few sessions first, for nurses in particular.'],
        ['You couldn’t hear what was said', 'Separate wireless microphones.'],
        ['It’s a lot of work for one chair', 'Several people were trained, and they alternate.'],
        ['Not everybody can come', 'The afternoon, when both doctors and nurses can, and the possibility to join online, although people found it hard to take part that way.'],
        ['What comes out of it has to reach everybody', 'A closing round at the end of each session, and a newsletter for those who weren’t there.'],
      ],
      from: ['Paper 4', 'Paper 2'],
    },
    {
      kind: 'table', name: 'How it grew in Leiden',
      heads: ['', 'What was recorded', 'What for'],
      rows: [
        ['From 2009', 'The baby and the hands, at birth', 'Research'],
        ['From 2014', 'The same', 'Weekly review, mostly with doctors'],
        ['From 2021', 'Also the whole room, with sound, and procedures on the unit', 'Neoflix: every other week, with doctors and nurses'],
      ],
      note: 'So they were used to being recorded when Neoflix began, and the researchers say themselves that this may have made it easier.',
      from: ['Paper 4', 'Paper 2'],
    },
    {
      kind: 'passage',
      text: 'Also, following the observed preconditions and success factors, we recommend to focus implementation of VR on keeping it safe, small and simple.',
      who: 'The team in Leiden (VR is video review)', from: ['Paper 4'],
    },
    {
      kind: 'table', name: 'What holds other units back',
      heads: ['What is missing, or difficult', 'Mentioned by'],
      rows: [
        ['Support from the legal department', '8 of 9'],
        ['The hospital’s administration', '7 of 9'],
        ['Technology', '6 of 9'],
        ['Cost', '5 of 9'],
        ['Support from the staff', '4 of 9'],
        ['Support from their own leadership', '1 of 9'],
      ],
      note: 'From a survey in 2024 and 2025 among the heads of neonatal training programmes in the United States. Of the 95 who were asked, 52 answered. Eight use video review, and these are the nine who would like to but can’t.',
      from: ['Hill 2026'],
    },
    {
      kind: 'text', name: 'Ask the trauma bay',
      text: 'Four of the eight programmes that do use it, have it elsewhere in the hospital too, in the trauma bay for instance. Of the 44 that don’t, only three do. If there is a department in your hospital that records, they may already have been through this with the legal department.',
      from: ['Hill 2026'],
    },
  ],
  'does-it-work': [
    {
      kind: 'table', name: 'What the studies found',
      heads: ['', 'What improved', 'To bear in mind'],
      rows: [
        ['Births in Leiden (Root, 2019)', 'Following the guideline, from 63 to 77 percent, and correct documentation, from 39 to 65', '42 births from 2012 and 2013, compared with 170 from 2016. The recording equipment had changed in between, and whoever scored the recordings knew which period they were from. It was mostly doctors who attended.'],
        ['Newborns in two hospitals in Norway (Skåre, 2018)', 'The time to effective spontaneous breathing, from 196 to 144 seconds, and following the guideline, from 77 to 89 percent', 'Skills training was introduced at the same time, with far more training sessions (297) than reviews (52), so it can’t be said which of the two did it. The score for the guideline is from one of the two hospitals. There was no clear difference in how soon the heart rate came up, or in how many babies went to intensive care.'],
        ['Resuscitation of newborns (Nadler, 2011)', 'All the points on teamwork that were scored, though only one of them clearly', 'Nineteen recordings from the first half of nine months of weekly review, compared with nineteen from the second. There were none from before it began. Following the guideline hardly changed, and for intubation the score went down.'],
        ['Trauma care (Scherer, 2003)', 'Following the guideline, within a month, and through the three months it was followed. Three months of feedback without a recording had changed nothing.', 'The teams with and without a recording weren’t the same ones.'],
        ['Trauma, in a team that was new to it (Murray, 2025)', 'A year after they had begun, people rated the communication and the leadership higher, and minded being recorded less', 'It’s what they thought of it themselves, and it may not have been the same people who answered both times.'],
        ['Cardiac arrest in the emergency department (Brooks, 2021)', 'Shorter interruptions for checking the pulse, and more of the time spent on chest compressions', 'It improved in the same period, which doesn’t show that it was because of the review. Whether more of them survived isn’t in the summary.'],
        ['Cardiac arrest in another emergency department (Rolston, 2020)', 'Circulation returned in 41 percent of the patients, compared with 26 before', 'Mechanical chest compressions and a nurse leading the resuscitation were introduced together with the review. Survival went from 3 to 7 percent, a difference small enough to be chance.'],
        ['Doctors in training (Robbrecht, 2025)', 'Knowledge, skills or behaviour, in most of eleven studies', 'They looked at a recording of themselves, mostly with a supervisor, so not in a session with the team. Most studies had no group to compare with. Only one looked at patients, and found that anaesthetic blocks worked better.'],
        ['Endoscopy (Raphael, 2019)', 'Doing the time-out before a procedure, from 70 to 95 percent, still so after nearly two years', 'One specific habit. They also gave somebody the lead and made the checklist shorter, and the recordings were audited from a distance, which is something else than colleagues looking back together.'],
      ],
      note: 'The studies by Root, Skåre and Nadler are about newborns. We have read Root, Murray and Robbrecht in full and part of Rolston, and the summaries of the others.',
      from: ['Paper 1', 'Root 2019', 'Skåre 2018', 'Nadler 2011', 'Scherer 2003', 'Murray 2025', 'Brooks 2021', 'Rolston 2020', 'Robbrecht 2025', 'Raphael 2019'],
    },
    {
      kind: 'list', name: 'What seems to matter',
      lines: [
        'Doing it regularly, for instance weekly and at a fixed time, because skills and knowledge fade.',
        'Combining it with skills training or a quality improvement programme.',
        'Following up on what comes out of it, and looking again later whether it changed anything. [Leiden’s 120 points](/questions/what-changed) are an example.',
      ],
      from: ['Paper 1'],
    },
    {
      kind: 'passage',
      text: 'However, the catch with video-reflection is how to actually use the findings for education or improvement in a way that is effective and sustainable.',
      who: 'The authors in Leiden', from: ['Paper 1'],
    },
    {
      kind: 'text', name: 'Knowing you’re recorded',
      text: 'People may also work differently because they know they’re being recorded. According to the review that is usually a change for the better, but it’s something to bear in mind when before and after are compared.',
      from: ['Paper 1'],
    },
    {
      kind: 'passage',
      text: 'We currently did not aim for measuring the effect of VR on improving care, but we will use our improved guideline and perform studies with the focus on the value of VR for improving neonatal procedures.',
      who: 'The team in Leiden, about the sessions as they are now (VR is video review)', from: ['Paper 4'],
    },
  ],
  'what-it-costs': [
    {
      kind: 'table', name: 'The hours in Leiden',
      heads: ['', 'How much', 'What isn’t known'],
      rows: [
        ['The chair', '2 to 3 hours for each session, with the first look included', 'Whether this is paid time'],
        ['Whoever attends', 'Half an hour, with seventeen people on average', 'Who takes over their patients in the meantime'],
        ['The people in the recording', 'The time to look at it beforehand', 'How long that takes them'],
        ['The group behind it', 'A meeting every two weeks', 'How long, and how much was done in between'],
        ['A researcher', 'Observed the sessions, and worked out what came of them', 'How many hours, and whether it runs without one'],
        ['Training the chairs', 'Five people', 'How long it took'],
      ],
      from: ['Paper 4', 'Paper 2'],
    },
    {
      kind: 'number', figure: '11 hours',
      what: 'of staff time, at the least, goes into one session: eight and a half for the seventeen people who come, and two to three for the chair. The sum is ours, and everything we don’t know the hours of is left out.',
      from: ['Paper 4'],
    },
    {
      kind: 'table', name: 'What to put in a budget',
      heads: ['', 'To begin with', 'Later on'],
      rows: [
        ['Recording', 'A phone or tablet that belongs to the ward, and a stand', 'An action camera, separate microphones, or fixed cameras. Eye-tracking glasses are 10,000 to 20,000. All of it needs maintenance.'],
        ['Storage', 'A protected place on the hospital’s own network', 'More of it, depending on [how long you keep recordings](/questions/kept-for)'],
        ['Editing', 'Something simple to cut the beginning and the end, that IT agrees with', 'Software that can put several recordings side by side'],
        ['IT', 'Help with getting recordings off the device safely', 'Connecting the monitor’s data usually has to be made to measure'],
      ],
      note: 'The glasses are the only item with a price in the material we have, and the toolbox doesn’t say in which currency. We assume euros. If it has to come from outside the department, the toolbox suggests looking for a grant.',
      from: ['Toolbox 6', 'Toolbox 3.2', 'Toolbox 9', 'FAQ'],
    },
    {
      kind: 'list', name: 'What keeps it small',
      lines: [
        'One or two camera angles, set up beforehand.',
        'Several people who can chair, so that it’s each person’s turn less often.',
        'Half an hour, discussion included, and not longer.',
        'A fixed moment, at which doctors and nurses can both come.',
      ],
      from: ['Paper 4'],
    },
    {
      kind: 'history', name: 'Where it took a lot of time',
      text: 'Philadelphia calls video review time-consuming, and mentions the eye-tracking glasses in particular, both setting them up and analysing the recordings. When Leiden and Vienna reviewed together, organising it took so much time that it stayed at five meetings, and fewer nurses from Vienna could come.',
      from: ['units', 'Paper 6'],
    },
  ],
  'what-changed': [
    {
      kind: 'table', name: 'Where the 120 points went', draw: 'changed/stacks',
      heads: ['', 'What they did with it', 'For example'],
      rows: [
        ['84 were variation', 'Passed on as a tip, in the session, by email, in the newsletter or on a poster. What works best depends on the child and the situation, so it didn’t become a rule.', 'Putting on a tourniquet, thermal care, calling out a desaturation'],
        ['20 were something to practise', 'Training, or something made for it', 'A short film about the commands during intubation'],
        ['10 were a protocol or a piece of equipment', 'Discussed at a larger staff meeting first, since only part of the team is at any session', 'Where the sterile gloves are laid out'],
        ['6 were a question', 'Taken to an expert, another unit, or the research team', 'Who you call when a baby can be neither ventilated nor intubated, which they asked other units, and how to apply hand alcohol, which an infection prevention expert could tell them'],
      ],
      from: ['Paper 3', 'Toolbox 13'],
    },
    {
      kind: 'steps', name: 'The gloves by the sink',
      steps: [
        { draw: 'changed/gloves1', title: 'They saw it', text: 'On recordings of line insertions, the sterile gloves had been laid next to the sink before people washed their hands, which raises the risk of contamination.' },
        { draw: 'changed/gloves2', title: 'They changed the protocol', text: 'No gloves by the sink any more, and everybody was told.' },
        { draw: 'changed/gloves3', title: 'It didn’t hold', text: 'On the next recordings the gloves were still there.' },
        { draw: 'changed/gloves4', title: 'They said it again', text: 'This time in the newsletter. On the recordings after that, the rule was followed.' },
      ],
      from: ['Paper 3', 'Toolbox 13.1'],
    },
    {
      kind: 'steps', name: 'How it came to a time-out', draw: 'changed/stop',
      steps: [
        { title: 'The same thing kept coming up', text: 'Instructions weren’t always clear, or weren’t confirmed.' },
        { title: 'Good examples went into the training', text: 'As a film, in the newborn life support course for all the staff.' },
        { title: 'More came up', text: 'Who does what, for instance, and whether everything is there before you begin.' },
        { title: 'A checklist was drafted', text: 'With comments from both doctors and nurses.' },
        { title: 'They tried it on camera', text: 'That recording was reviewed in a session as well, and the list was adjusted before it came into use. Altogether it took up to six months.' },
      ],
      from: ['Paper 3', 'Toolbox 13.4'],
    },
    {
      kind: 'history', name: 'One command, two meanings', draw: 'changed/words',
      text: 'During intubation, not everybody understood the command to “lift” the laryngoscope in the same way. The team made a short film that shows what each command asks for, and in later sessions it didn’t come up again.',
      from: ['Paper 3', 'Toolbox 13.4'],
    },
    {
      kind: 'history', name: 'How much sedation is needed',
      text: 'It came up in a session that nobody spends as much time with a baby as the nurse does, so that the nurse might be the first to say whether it needs more. Everybody was told, and on later recordings nurses spoke up sooner about a baby’s comfort.',
      from: ['Paper 3', 'Toolbox 13.3'],
    },
    {
      kind: 'passage',
      text: 'For me the key takeaway is the catheter bend. I’ll definitely do that next time, you saw how much easier it made things.',
      who: 'Ruben, in the film, at the end of the session about his own recording', from: ['film'],
    },
    {
      kind: 'steps', name: 'How a point is followed up',
      steps: [
        { title: 'Go through it soon after the session', text: 'With a small group from every profession, the notes, and what people wrote on [the forms](/sheets/afterwards).' },
        { title: 'Decide what kind of point it is', text: 'A tip, something to practise, a protocol or a question. That determines who takes it further.' },
        { title: 'Tell everybody', text: 'Also those who weren’t there.' },
        { title: 'Look again', text: 'Leiden reviewed one kind of procedure a month and three in turn, so each came round after three months. One in five points came back at that stage and needed another round.' },
      ],
      from: ['Paper 3', 'Toolbox 13'],
    },
  ],
  'the-staffs-say': [
    {
      kind: 'table', name: 'What people were hesitant about',
      tells: [
        { at: 'A camera in the room', text: 'Some of the staff in Leiden {nervous: were nervous} about having a camera on them. All of them said that {forgot: they forgot about it} once the work began.' },
        { at: 'A session you’ve never been to', text: 'If you’ve never been to a session, it’s hard to know what you’re agreeing to. {nurses: Nurses} in particular trusted it more after they had {sat: sat in on a few}, before they were recorded themselves.' },
        { at: 'Somebody who is still learning', text: '{consultant: The consultants} were somewhat hesitant to record trainees. {trainee: The trainees themselves} saw it as one more chance to learn.' },
        { at: 'That it has to be perfect', text: 'Some were concerned that {perfect: everything had to be perfect}. That’s something to keep an eye on. At each session {chair: the chair says} that it’s for learning, and not an assessment.' },
        { at: 'And your own colleagues', text: 'They may have the same concerns, or other ones. {ask: Ask about it} before there’s a camera, so that there’s time to do something with what they say.\n\nAs long as you don’t have sessions of your own to sit in on, you could let them {see: see what one is like}. There’s [one here](/questions/a-session), from beginning to end.' },
      ],
      heads: ['', 'Who mentioned it', 'What became of it'],
      rows: [
        ['Having a camera on you', 'Some of the staff', 'They forgot about it once they were working.'],
        ['Not knowing what a session is like', 'Some of the staff', 'Trust grew once they had sat in on a few, among nurses in particular.'],
        ['Recording a trainee', 'Consultants', 'The trainees saw it as one more chance to learn.'],
        ['That it has to be perfect', 'Some of the staff', 'Something to keep an eye on. The chair says at each session that it’s for learning, and not an assessment.'],
      ],
      note: 'From interviews with 28 people in one unit, by a researcher from the team itself.',
      from: ['Paper 2', 'Paper 4'],
    },
    {
      kind: 'steps', name: 'Asking three times, as in Leiden',
      tells: [
        { at: 'Before you record', text: 'Before anything starts, {asks: somebody asks}. You say briefly what it’s for, and that it’s voluntary. In an emergency that may be one sentence, as long as {team: the whole team} has heard it.' },
        { at: 'If somebody would rather not', text: 'It can happen that {one: one of them} would rather not be recorded. {camera: Then you don’t record.} It has no consequences for whoever said so, and the procedure goes on as it would have.' },
        { at: 'Afterwards', text: 'If there is a recording, the people in it look at it together with {chair: the chair}, [before anybody else does](/questions/the-first-look). Then {them: they say} whether it can be used.' },
        { at: 'Before a session', text: 'And {chair: the chair asks} once more, because now it’s about showing it to everybody. {late: Somebody who agreed earlier can still say no}, and then it isn’t shown.' },
        { at: 'The session itself', text: 'By the time {others: their colleagues} see it, {them: the people in the recording} have been asked three times. They’re invited as well, since they can tell the others what isn’t in the picture.' },
        { at: 'And on your own ward', text: 'Asking takes no equipment, so you can begin with it. What helps is {paper: an agreement on paper} that recordings won’t be used to assess anybody. There’s [one you can adapt](/sheets/agreement).\n\nAnd it’s easiest to start with {first: somebody who doesn’t mind going first}.' },
      ],
      steps: [
        { title: 'Before you record', text: 'Say briefly what it’s for, and that it’s voluntary. In an emergency that may be one sentence. If somebody in the team would rather not, you don’t record.' },
        { title: 'Afterwards', text: 'The people in the recording look at it [with the chair](/questions/the-first-look), and say whether it can be used.' },
        { title: 'Before a session', text: 'Ask again, because it’s then about showing it to everybody. Somebody who agreed earlier can still say no.' },
      ],
      from: ['Toolbox 5.1', 'Toolbox 2.3', 'units', 'Quick-start'],
    },
    {
      kind: 'list', name: 'If somebody says no',
      lines: [
        'It has no consequences for them.',
        'You can offer to look at the recording with them alone, or let them look at it themselves, since that can be useful as well.',
        'Mark the recording as not to be used, or delete it. There’s no need for a list of who refused.',
      ],
      note: 'The toolbox does advise writing down a refusal. We’d rather mark the recording than the person.',
      from: ['Toolbox 5.3'],
    },
    {
      kind: 'history', name: 'In a team that was new to it',
      text: 'A trauma centre in the United States asked its staff what they thought of being recorded, before they began and a year later. On a scale from 1 to 5, their discomfort went from 3 to 2.\n\nThey hadn’t begun overnight. For five years it had been discussed with nurses, doctors in training, senior staff and management, in meetings large and small, to find out what people were worried about.\n\nMostly doctors answered, and hardly any nurses the first time, so it says less about them.',
      from: ['Murray 2025'],
    },
    {
      kind: 'list', name: 'What people asked in Toronto',
      lines: ['[What does it mean for my own privacy?](/questions/being-recorded)', '[How can we film vulnerable patients who haven’t agreed to it?](/questions/the-familys-say)', '[What are the recordings going to be used for?](/sheets/agreement)', '[How does it actually work?](/questions/a-session) Hardly anybody knew, although there had been several presentations.'],
      note: 'Put as questions by us, after interviews with 35 people at a trauma centre in Toronto, just before it began there. They supported the idea, but there was unease about it as well. We have only read the summary. The links lead to what we have on each.',
      from: ['Dainty 2021'],
    },
  ],
  'the-familys-say': [
    {
      kind: 'table', name: 'What the units ask',
      tells: [
        { at: 'Only the baby and the hands', text: 'In Leiden such a recording is part of {record: the medical record}. {parents: The parents} aren’t asked separately, and they can see it.' },
        { at: 'If the family is in the picture', text: 'When staff can be recognised, the recording is made only to improve care, and parents aren’t asked beforehand. But if {seen: somebody of the family can be seen}, they’re asked before it’s reviewed.' },
        { at: 'When there’s no time to ask', text: 'With an emergency you can’t explain it first, so this has been arranged in advance. In Philadelphia it’s part of {admission: the consent on admission}, and parents can opt out. In Vienna they get {form: a form} with which they can say no. Melbourne has {waiver: a waiver} for teaching and quality.' },
        { at: 'When it goes further', text: 'The rules usually become stricter when a recording goes further. In Philadelphia they ask again if they want to {longer: keep it longer}, and in Melbourne if it’s for {stage: a conference or a publication}. For {ethics: research} it goes to the ethics committee there.' },
        { at: 'And on your own ward', text: 'This is what the units do, and your own hospital may require something else. {officer: Your privacy officer} will know.\n\nNot asking isn’t the same as not telling: parents should know about it in any case. There are [a few sentences](/sheets/parents) you could use {tell: at the bedside}.' },
      ],
      heads: ['', 'What is asked', 'Where'],
      rows: [
        ['Only the baby and the hands', 'Parents aren’t asked separately. It’s part of the medical record, so they can see it.', 'Leiden'],
        ['Staff can be recognised, for improving care', 'Nothing beforehand. If family can be seen, they’re asked before it’s reviewed.', 'Leiden'],
        ['To watch with another hospital', 'Consent before it was recorded, and for this use', 'Leiden and Vienna, for their sessions together'],
        ['Longer than it’s normally kept', 'Consent again', 'Philadelphia, after 28 or 45 days'],
        ['For a conference, a case report or a publication', 'Consent, with the hospital’s own form', 'Melbourne'],
        ['For research', 'A separate application to the ethics committee', 'Melbourne'],
      ],
      note: 'This is what the units do, not what your own hospital requires. Not asking isn’t the same as not telling: parents should know about it in any case.',
      from: ['units', 'Paper 6'],
    },
    {
      kind: 'list', name: 'What a family will want to know',
      lines: [
        'What it’s for, and what it won’t be used for.',
        'Who gets to see it, and where it’s kept.',
        'How long it’s kept, and whether they can have it deleted.',
        'Whether they can see it themselves.',
        'Who they can call with a question.',
      ],
      note: 'The European privacy rules (GDPR) ask for most of this as well. Your data protection officer can tell you whether consent has to be in writing.',
      from: ['Toolbox 3.1', 'FAQ'],
    },
    {
      kind: 'text', name: 'When there’s no time to ask',
      text: 'With an emergency you can’t explain a recording first. The units have solved that in advance, each in a different way: Philadelphia with the consent on admission, Vienna with a form for opting out, and Melbourne with a waiver for teaching and quality. According to the toolbox the law often allows for exceptions here, but it advises asking your legal department or ethics committee, since this differs by country.',
      from: ['units', 'FAQ'],
    },
    {
      kind: 'text', name: 'In the United States',
      text: 'Nine hospitals there that use video review in neonatal care were asked how they arrange it. Four require consent. Five don’t, and in two of those five families can opt out.',
      from: ['Hill 2026'],
    },
  ],
  'kept-for': [
    {
      kind: 'table', name: 'How long, where, and for whom',
      tells: [
        { at: 'Leiden, if you can recognise people', text: 'Here a recording is kept until {used: it has been used}, and then {gone: it’s deleted}. During the study that meant at the end of the project. Until then it’s on a protected server in the hospital, and named members of the team can open it.' },
        { at: 'Leiden, only the hands', text: 'When only the baby and the hands are in the picture, it’s different. Then the recording is part of {record: the medical record}, and stays in it. {parents: The parents} can ask for a copy.' },
        { at: 'Philadelphia', text: 'Both hospitals delete a recording after a fixed number of days. At the University hospital it’s {days28: 28 days}, and at the Children’s Hospital {days45: 45 days}. Keeping one longer is possible, {consent: with consent}.' },
        { at: 'Melbourne', text: 'In Melbourne it’s {years: seven years}, because of the rules in Victoria. {small: The 28 and the 45 days} are still there, at the same scale.' },
        { at: 'Vienna', text: 'Vienna keeps recordings on a computer with a password, without names, and {team: the study team} can open it. {unknown: How long} isn’t described, so we don’t know.' },
        { at: 'And on your own ward', text: 'What is right for you depends on your hospital and your country, and it’s good to have decided before the first recording. It comes down to two things: {when: when it’s deleted}, and {who: who does that}.\n\nAnd then tell {staff: your colleagues}, since they’ll probably want to know as well.' },
      ],
      heads: ['', 'How long', 'Where', 'Who can open it'],
      rows: [
        ['Leiden, people recognisable', 'Until it has been used. During the study that meant until the end of the project.', 'A protected server in the hospital', 'Named members of the team'],
        ['Leiden, hands only', 'As part of the medical record', 'The same', 'The same, and parents can ask for a copy'],
        ['Vienna', 'Not described', 'A computer of the study team with a password, without names', 'The study team'],
        ['Philadelphia, University hospital', '28 days, longer with consent', 'A secure server, also by remote access', 'Everybody who works on the unit'],
        ['Philadelphia, Children’s Hospital', '45 days, longer with consent', 'A secure server with a login', 'Those with permission from the audiovisual committee'],
        ['Melbourne', 'Seven years, because of the rules in Victoria', 'A secure location with a password', 'Not described'],
      ],
      from: ['units', 'Paper 4', 'Toolbox 3.2'],
    },
    {
      kind: 'list', name: 'To arrange with IT',
      lines: [
        'How a recording gets from the camera to the server, encrypted and over the hospital’s network, so not on a USB stick.',
        'Who can open the folder, and whether you can see afterwards who did.',
        'A backup, and what happens to that when the recording is deleted.',
        'Fixed names for the files, such as the procedure and the date, so that you can find something again.',
        'Who deletes, and when.',
      ],
      from: ['Toolbox 9', 'Toolbox 3.2'],
    },
    {
      kind: 'passage',
      text: 'Because VR was meant for quality assurance purposes, identifiable recordings were deleted at the end of the project, potentially limiting the use of VR for further research.',
      who: 'The team in Leiden, on what deleting costs (VR is video review)', from: ['Paper 4'],
    },
  ],
  'a-mistake': [
    {
      kind: 'list', name: 'If something goes wrong',
      tells: [
        { at: 'Something goes wrong', text: 'Say {you: you} are being recorded, and something goes wrong. For {baby: the baby} you do what you would always do.\n\nAfterwards it’s {report: reported in the usual way}, just as it would be without a recording.' },
        { at: 'Who looks at it first', text: 'In Leiden {them: the people who were in it} see a recording before anybody else, and if one of them says no it isn’t shown.\n\nIn Melbourne there’s one more step. If a recording shows a serious departure from the usual care, or something that may be distressing for the team, such as a death, {director: the director of the unit} is asked about it before it’s shown in a session.' },
        { at: 'Can somebody else ask for it?', text: 'Perhaps this is what worries you. {court: Whether a court could ask for it} isn’t clear, and it differs by country. Until your legal department has said otherwise, you’d better assume that it can.\n\nWhat we do know is that Leiden has reviewed recordings since 2014 without any medicolegal problems. And for the United States, a review found only two court cases in which the video review of a trauma team was mentioned. In both, state law protected the recording.' },
        { at: 'So ask beforehand', text: '{legal: Your legal department} can look into it before anything is recorded. There are {four: four questions}: whether a recording could be used in court, whether it has any protection, whether it has to be kept after an incident, and whether it’s part of the medical record.\n\nThey’re written out further down this page, so that you can send them on.' },
        { at: 'If it’s shown in a session', text: 'Then {chair: the chair} sees to it that nobody goes looking for somebody to blame. The question is {how: how it could come about}. How busy was it, what could you see from where you stood, who had just left?\n\nAn error is discussed, but as something that happened to people who were trying to do it well.' },
        { at: 'Mostly it’s about something else', text: 'In nine months Leiden noted 120 points, a dot for each. {most: 84 of them} were about colleagues doing the same thing in different ways, where what works best depends on the child and the situation.\n\n{rest: The other 36} were something to practise, something to change in a protocol or the equipment, or a question for somebody else.' },
        { at: 'On your own ward', text: 'Three things are good to have on paper before the first recording: that it {not: won’t be used to assess anybody}, {told: who is told} if there has been an incident, and whether the recording then {kept: has to be kept}.\n\nThey’re in [an agreement with the staff](/sheets/agreement) that you can adapt. If you’re the one who has been asked to be recorded, you can ask for it.' },
      ],
      lines: [
        'It’s reported in the usual way, as it would be without a recording.',
        'In Leiden the people who were in it see it first, and decide whether it’s shown. In Melbourne the director of the unit is asked first when it’s serious, or may be distressing for the team.',
        'Until your legal department has said otherwise, assume that somebody outside the hospital can ask for it.',
        'In a session the question is how it could come about, and not who did it.',
      ],
      from: ['Paper 4', 'Weimar 2025', 'Toolbox 1.1', 'Toolbox 3.1', 'Succar 2024', 'Paper 3'],
    },
    {
      kind: 'list', name: 'To ask your legal department',
      lines: [
        'Could a recording be used in court here?',
        'Does it have any protection here if it was made to improve care?',
        'Do we have to keep it if there has been an incident, also when we’d normally delete it?',
        'Is it part of the medical record, so that a patient or family can ask for it?',
      ],
      from: ['Toolbox 3.1', 'Toolbox 3.2'],
    },
    {
      kind: 'table', name: 'Two ways of looking',
      heads: ['', 'Looking for what went wrong', 'Looking at how it usually goes right'],
      rows: [
        ['What you look for', 'Errors, and where people departed from the guideline', 'How people adapt to this child, this team and this situation'],
        ['What you assume', 'Something or somebody failed', 'Things vary all the time, and mostly turn out well'],
        ['What it does in the room', 'People may worry that their mistakes will be used against them', 'An error is discussed as well, and the question is how it could come about'],
      ],
      note: 'The first is known as Safety-I and the second as Safety-II, after Erik Hollnagel and others. The toolbox recommends the second.',
      from: ['Toolbox 1.1'],
    },
    {
      kind: 'list', name: 'What to watch for',
      lines: [
        'Looking for somebody to blame.',
        'Attending mostly to whether it was done perfectly.',
        'Commenting on every small thing somebody does.',
      ],
      note: 'The toolbox’s answer to what the dangers of video review are.',
      from: ['FAQ'],
    },
    {
      kind: 'history', name: 'What courts have said',
      text: 'For the United States, a review from 2024 found only two court cases in which the video review of a trauma team was mentioned. In both, state law protected the recording. That kind of protection depends on the recording being made as part of quality improvement, and it says nothing about other countries. Much of the other case law on hospital video was about recordings that had been destroyed, which is one more reason to agree beforehand on what is deleted, and when.',
      note: 'We have only read the summary.',
      from: ['Succar 2024'],
    },
  ],
  'two-units': [
    {
      kind: 'table', name: 'Seven differences',
      heads: ['', 'Leiden', 'Vienna', 'What changed'],
      rows: [
        ['Checking the position of the tube', 'A CO₂ detector, always', 'A CO₂ detector only when in doubt', 'Vienna uses it more often.'],
        ['Face masks', 'One brand', 'Another', 'One of the two took over the other’s. The paper isn’t consistent about which.'],
        ['Comfort while surfactant is given through a thin catheter (MIST or LISA)', 'Sucrose and facilitated tucking, and propofol fairly soon', 'Sucrose and facilitated tucking, and a sedative only if needed', 'Leiden has trained its staff in comfort measures, since January 2024.'],
        ['The cord clamp in the sterile field', 'The cord is pulled through a drape, with the clamp on it', 'Several small drapes round the cord', 'Leiden cuts the cord differently, so that the clamp stays out of the field. Vienna added the draping to its checklist.'],
        ['Where the tip of an umbilical line is', 'Ultrasound, and an X-ray if that isn’t clear', 'Mostly X-ray', 'Vienna trains junior staff in ultrasound, and has made a guideline.'],
        ['Where the tip of a long line put in through the arm or leg is (a PICC)', 'Ultrasound or X-ray', 'X-ray', 'Both use ultrasound more often.'],
        ['Set-up for cord clamping in theatre', 'The baby on its back, the trolley parallel to the mother', 'The baby on its side, the trolley between the mother’s legs', 'Leiden is including Vienna’s set-up in its own plans.'],
      ],
      note: 'What the two units reported, not a recommendation. Whether it lasted wasn’t looked at.',
      from: ['Paper 6'],
    },
    {
      kind: 'table', name: 'And some that stayed',
      heads: ['', 'Leiden', 'Vienna'],
      rows: [
        ['Fixing the tube', 'Sutured', 'Adhesive strips'],
        ['Medication before intubation', 'Propofol', 'Fentanyl and vecuronium'],
        ['Judging how deep the sedation is', 'Muscle tone and the reflex of the toes', 'Muscle tone'],
        ['Antibiotics with an umbilical line', 'If the baby is more than a day old', 'None'],
        ['The baby’s hand when placing a PICC', 'Disinfected, and in the sterile field', 'In a sterile bag'],
        ['Clamping the cord late, with the baby on the trolley and stable', 'After three minutes at the earliest', 'After two minutes at the earliest'],
      ],
      note: 'Six of the twelve.',
      from: ['Paper 6'],
    },
    {
      kind: 'steps', name: 'How they went about it',
      steps: [
        { title: 'Choose a procedure', text: 'One that both do often, with patients who are comparable.' },
        { title: 'Find a recording on each side', text: 'As alike as possible, and with consent for this use.' },
        { title: 'Make a checklist from both guidelines', text: 'The baby and the reason for the procedure, the equipment, medication and comfort, the steps, how the result is checked. People get it beforehand.' },
        { title: 'Take out what identifies somebody', text: 'And share the screen, not the file.' },
        { title: 'Watch both, with a chair from each unit', text: 'Each introduces its own case. The checklist is updated as you go.' },
        { title: 'Take it home', text: 'Discuss in your own unit what you want to change, and write down what became of it.' },
      ],
      from: ['Paper 6', 'Toolbox 18'],
    },
    {
      kind: 'passage',
      text: 'Finally, organizing international sessions was highly time-consuming, resulting in a limited number of meetings and lower nursing staff attendance from the MUV due to scheduling constraints.',
      who: 'Leiden and Vienna (the MUV is Vienna’s hospital)', from: ['Paper 6'],
    },
  ],
  'the-family-sees-it': [
    {
      kind: 'table', name: 'What parents can see in Leiden',
      heads: ['', 'Can they watch it?', 'Can they have a copy?'],
      rows: [
        ['The baby and the hands', 'Yes, it’s in the medical record', 'Yes, or a still from it'],
        ['The first minutes after birth, with people recognisable', 'Yes, with the team, which also wants to hear how it was for them', 'Not described. These recordings are deleted after use.'],
      ],
      from: ['units'],
    },
    {
      kind: 'list', name: 'To agree on before you offer it',
      lines: [
        'Whether parents can watch, or can have a copy as well.',
        'What they may do with a copy, for instance on social media.',
        'That anonymising isn’t watertight: somebody may still be recognised.',
        'Whether [the staff in it](/questions/the-staffs-say) know that parents may see it.',
        'Who parents can contact with a question afterwards.',
      ],
      from: ['FAQ', 'Toolbox 3.1'],
    },
    {
      kind: 'history', name: 'How it was for parents in Leiden',
      tells: [
        { at: 'Together', text: 'Researchers in Leiden were present when recordings of 31 children were watched with {them: their parents}, on twenty occasions. Afterwards they interviewed 25 of the parents, thirteen mothers and twelve fathers.' },
        { at: 'Four of the children', text: 'Four of these children had died. Their parents were among those who watched.' },
        { at: 'What it gave them', text: '{them: Parents} said that it helped them to get hold of the beginning of their child’s life, and to cope with what had happened. Often they came to appreciate the child, the father and {team: the team} more.' },
        { at: 'Something to keep', text: 'A copy or {still: a still} was something to keep, and a comfort, especially for those whose child had died. It mattered when it was done, and how.\n\nThese are parents who had chosen to watch, and we don’t know whether anybody regretted it.' },
        { at: 'And on your own ward', text: 'Before you offer it, agree on whether parents can watch, or can have {copy: a copy} as well, and on {contact: who they can call} with a question afterwards. [The staff in it](/questions/the-staffs-say) should know that parents may see it.' },
      ],
      text: 'The researchers were present when recordings of 31 children were watched with their parents, on twenty occasions, and interviewed 25 parents afterwards, thirteen mothers and twelve fathers. Four of the children had died.\n\nParents said that it helped them to get hold of the beginning of their child’s life, and to cope with what had happened. Often they came to appreciate the child, the father and the team more. It mattered when it was done, and how. A copy or a still was something to keep, and a comfort, especially for those whose child had died.',
      note: 'These are parents who had chosen to watch. We have only read the summary of this study, and it doesn’t say whether anybody regretted it.',
      from: ['den Boer 2021', 'FAQ', 'Toolbox 3.1'],
    },
  ],
  'being-recorded': [
    {
      kind: 'steps', name: 'What happens, in Leiden',
      steps: [
        { title: 'Somebody asks you', text: 'Before the procedure. If you say no, it isn’t recorded.' },
        { title: 'You do your work', text: 'The camera is already in place, or one of you wears the glasses.' },
        { title: 'You look at it', text: 'With the chair and the others who are in it, [before anybody else does](/questions/the-first-look).' },
        { title: 'You decide', text: 'Whether it can be shown. You can change your mind until the session.' },
        { title: 'You come along', text: 'To tell the others what isn’t in the picture, and to ask what you’d like to know from them.' },
        { title: 'It’s deleted', text: 'After it has been used. You can ask when that will be: during the study it was at the end of the project.' },
      ],
      from: ['Paper 4', 'Toolbox 5.1', 'units'],
    },
    {
      kind: 'list', name: 'What you could ask first',
      lines: [
        'Has it been agreed that this won’t be used to assess me?',
        'Who gets to see it, and [when is it deleted](/questions/kept-for)?',
        'What if [something goes wrong](/questions/a-mistake)?',
        'Can parents see it?',
        'Can I sit in on a session before I decide?',
      ],
      from: ['Toolbox 3.1', 'Paper 2'],
    },
    {
      kind: 'list', name: 'What Leiden got out of it',
      lines: [
        'They saw things they did without realising.',
        'They noticed how they acted towards each other.',
        'They found out how long something had really taken.',
        'They heard why a nurse, or a doctor, does it the way they do.',
      ],
      from: ['Paper 2'],
    },
    {
      kind: 'passage',
      text: 'Yeah, that was nice. It helped me feel like I had time to finish the procedure, rather than having to stop halfway through.',
      who: 'Ruben, whose recording is discussed in the film, after a colleague has said how professional the nurse was', from: ['film'],
    },
  ],
  'we-debrief': [
    {
      kind: 'table', name: 'What you get from each',
      heads: ['', 'Talking it over', 'With the recording'],
      rows: [
        ['What happened, and when', 'What people remember, each from where they stood', 'The order and the times can be looked up'],
        ['How it was for people', 'This is where you hear it', 'Not in the picture, unless they’re there to tell it'],
        ['What was going on around it', 'Somebody can say so', 'Mostly not in the picture either'],
        ['When', 'Straight after, with whoever was there', 'Two or three weeks later in the toolbox’s example, with the whole unit invited'],
        ['What it takes', 'What you spend on it now', '[Two to three hours](/questions/what-it-costs) for the chair, and half an hour for everybody'],
      ],
      note: 'The comparison is ours, put together from these sources.',
      from: ['Paper 1', 'Paper 4', 'Toolbox 2.3', 'Toolbox 10'],
    },
    {
      kind: 'steps', name: 'Doing both',
      steps: [
        { title: 'Debrief as you always do', text: 'Straight after the procedure. That stays as it is.' },
        { title: 'Ask whether the recording can be used', text: 'Those who were in it say so themselves.' },
        { title: 'Look at it together', text: 'The people in the recording, with the chair.' },
        { title: 'Bring it to a session', text: 'Then colleagues who weren’t there can learn from it as well.' },
      ],
      from: ['Toolbox 2.3'],
    },
  ],
  'like-ours': [
    {
      kind: 'table', name: 'Side by side',
      heads: ['', 'Leiden', 'Vienna', 'Philadelphia', 'Melbourne'],
      rows: [
        ['What they record', 'Birth, intubation and surfactant, sterile lines', 'The same and more, such as respiratory support, punctures and surgery', 'Resuscitation, and other care on the unit with mobile cameras', 'Resuscitation at birth'],
        ['With what', 'Two fixed cameras, eye-tracking glasses', 'Fixed cameras, eye-tracking glasses', 'Several fixed cameras and the monitor, eye-tracking glasses', 'One action camera'],
        ['Who reviews', 'Doctors and nurses together, every other week', 'More than one discipline, as part of the weekly routine', 'The whole unit six times a year, at one of the two hospitals', 'Mostly junior doctors, and nurses separately'],
        ['Staff', 'Asked three times', 'Asked verbally', 'Informed, at one of the two hospitals', 'Asked before recording and before review'],
        ['Parents', 'Asked if family can be seen', 'Can opt out', 'Consent on admission, can opt out', 'A waiver'],
        ['How long it’s kept', 'Until it has been used', 'Not described', '28 or 45 days', 'Seven years'],
        ['What they find difficult', 'Not everything is recorded, because it’s voluntary', 'Privacy approval and consent', 'The beginning is missing if nobody presses the button in time', 'The camera overheats'],
      ],
      note: 'In short, so without the exceptions. Those are on the pages about [the cameras](/questions/what-is-recorded), [the staff](/questions/the-staffs-say), [the family](/questions/the-familys-say) and [how long it’s kept](/questions/kept-for).',
      from: ['units', 'Paper 6'],
    },
    {
      kind: 'history', name: 'With hardly any means',
      text: 'A district hospital on Pemba, an island of Tanzania, with some 5,000 births a year, tried recording for four weeks in 2019. It had a camera over the resuscitation table that switched itself on when something moved. It ran on power banks, because the electricity wasn’t reliable, and a shield round it showed everybody that only the baby and the hands were in the picture.\n\nOf the 139 mothers who had agreed to it, 126 were comfortable with it, one wasn’t, and twelve didn’t answer. Of the 26 staff, 24 were comfortable with it. More than a third of the women couldn’t be asked, because they were in too much pain, came in late or had an emergency.\n\nThis was research. The recordings were scored against the guideline, and the paper doesn’t say whether the staff looked at them together.',
      from: ['Holm-Hansen 2022'],
    },
  ],
  'a-session': [
    {
      kind: 'steps', name: 'Half an hour, from beginning to end',
      tells: [
        { at: 'Beforehand', text: '{them: The people in the recording} have watched it with {chair: the chair}, and agreed that it’s shown. They’re there themselves if they can be. Doctors and nurses are both invited, for a time when both can come.' },
        { at: 'The first minutes', text: '{chair: The chair} says what it’s for: learning from how we work, and not an assessment. Then {rules: the three rules}: be specific, describe without judging, and talk about what was done and not about the person. And a thank you to those who let themselves be recorded.' },
        { at: 'A fragment, and then talking', text: 'About fifteen minutes of the half hour are for {fragment: the recording}, so that half of the time is left to talk. The chair begins with what went well, and asks {quiet: people who haven’t spoken yet} what they saw.' },
        { at: 'When it gets personal', text: 'It can happen that {one: somebody’s remark} is about the person, and not about what was done. Then {chair: the chair steps in} straight away, and asks for it to be put as an observation or a question. There’s an example from the film at [Who is in the room?](/questions/the-room)' },
        { at: 'The last five minutes', text: '{end: These} are for what comes out of it. {chair: The chair} sums up, asks what we can conclude, and agrees with the others on {takes: who takes each point further}. Before they leave, everybody fills in [a few questions](/sheets/afterwards).' },
        { at: 'And on your own ward', text: 'For a first one you need {chair: somebody who chairs} and dares to step in, {screen: a screen} with sound you can hear, and {time: half an hour} in which doctors and nurses can both come.\n\nThe chair’s part is on [one page to take along](/sheets/chair), from the week before to the last five minutes.' },
      ],
      steps: [
        { title: 'Beforehand', text: 'The people in the recording have watched it with the chair, and agree that it’s shown.' },
        { title: 'The first minutes', text: 'What it’s for, the three rules, and a thank you to those who let themselves be recorded.' },
        { title: 'Fragments and talking', text: 'About fifteen minutes of recording, and the rest to talk, beginning with what went well.' },
        { title: 'If a remark gets personal', text: 'The chair steps in straight away, and asks for it to be put as an observation or a question.' },
        { title: 'The last five minutes', text: 'Summing up, who takes each point further, and the questions afterwards.' },
      ],
      from: ['Toolbox 11.3', 'Toolbox 10', 'Paper 4'],
    },
    {
      kind: 'table', name: 'If your first one is this week',
      heads: ['', 'Has to be there', 'Can wait'],
      rows: [
        ['The recording', 'Everybody in it has seen it, and agrees that it’s shown', 'A second camera, editing, better sound'],
        ['The chair', 'Has watched it, knows [the three rules](/questions/the-room), and dares to step in', 'Training'],
        ['The staff', 'Know what it’s for, and that it isn’t [used to assess anybody](/sheets/agreement)', 'That everybody is in favour'],
        ['The hospital', 'Management knows, and [privacy has been asked](/questions/the-familys-say) about the family', 'A complete guideline'],
        ['The room', 'A screen, sound that you can hear, and half an hour in which doctors and nurses can come', 'Joining online'],
        ['Afterwards', 'Somebody who writes down what came out', 'Forms, a newsletter, a group that follows it up'],
      ],
      note: 'What can wait is our own judgement, after what Leiden had in place at the start and what it added later. If something in the first column isn’t there, next month is better.',
      from: ['Paper 4', 'Quick-start'],
    },
    {
      kind: 'passage',
      text: 'Great to see everyone here. Let’s get started with the Neoflix. Feel free to ask questions, please do, actually, but keep them specific and to the point. Try to describe the situation clearly, and avoid making judgments.',
      who: 'The chair, opening the session', from: ['film'],
    },
    {
      kind: 'dialogue', name: 'About what was agreed', at: 177,
      lines: [
        { who: 'Colleague', text: 'Did you agree on when to say something if the saturations dropped?' },
        { who: 'Ruben', text: 'No, we didn’t set a specific threshold.' },
        { who: 'Ruben', text: 'But I did ask them to keep me updated on the baby’s condition. They did a great job at that.' },
      ],
      from: ['film'],
    },
    {
      kind: 'dialogue', name: 'About a bend in the catheter', at: 270,
      lines: [
        { who: 'Chair', text: 'Anyone have a question about this?' },
        { who: 'Colleague', text: 'Yeah, I do. I noticed you used a curve, and it worked really well. Do you do that often?' },
        { who: 'Ruben', text: 'Yeah, I’ve been doing it since then.' },
        { who: 'Colleague', text: 'I wonder if others use that too.' },
      ],
      from: ['film'],
    },
    {
      kind: 'dialogue', name: 'About what could be better', at: 309,
      lines: [
        { who: 'Colleague', text: 'Yeah, while we’re on the subject of communication, I think there could be more clarity about the exact dose.' },
        { who: 'Ruben', text: 'Yeah, that wasn’t very clear, I realize that now.' },
      ],
      note: 'What happens when somebody is worried is at [Who is in the room?](/questions/the-room)',
      from: ['film'],
    },
    {
      kind: 'steps', name: 'How it goes in Melbourne', steps: [
        { title: 'First with a senior doctor', text: 'Whoever led the resuscitation can go through the recording with that doctor beforehand, and can decide that it isn’t shown to a group.' },
        { title: 'Then with four to ten people', text: 'Doctors and nurses mostly have their own sessions, one to three times a month, partly because it’s hard to find a time that suits both, and partly to keep the groups small. The people in the recording aren’t always there.' },
        { title: 'Everybody signs', text: 'That it stays confidential, and [what they assume about each other](/questions/the-room). The chair says that again at the start.' },
        { title: 'The recording is shown once without stopping', text: 'With the baby, the team’s hands, their voices and the monitor’s data. Faces aren’t visible.' },
        { title: 'A pause for first impressions' },
        { title: 'Then again, stopping often', text: 'To talk about the preparation, the communication, the decisions, and how the baby responded.' },
      ],
      from: ['Weimar 2025'],
    },
  ],
  elsewhere: [
    {
      kind: 'table', name: 'Where it has been done',
      heads: ['', 'What they used recordings for', 'Study'],
      rows: [
        ['Trauma: the pace', 'To see where time was lost, and set goals for the main steps', 'Taylor'],
        ['Trauma: leadership', 'To see who was leading, and what the team needed for that', 'Sarcevic'],
        ['Intensive care', 'To redesign an open ward, so that people were interrupted less often', 'Hor'],
        ['Caesarean section', 'To look at skin-to-skin contact in the first two hours, of which there turned out to be little', 'Stevens'],
        ['Endoscopy', 'To check whether the time-out was done', 'Raphael, 2019'],
        ['Emergency department', 'To improve resuscitation during cardiac arrest', 'Brooks, 2021'],
      ],
      note: 'After the literature review from Leiden and the toolbox. We haven’t read the studies themselves in full. [What came of it](/questions/does-it-work), as far as it was measured, is on another page.',
      from: ['Paper 1', 'Toolbox 1.4'],
    },
  ],
  'to-decide': [
    {
      kind: 'table', name: 'What there is to decide',
      heads: ['', 'What it comes down to', 'More about it'],
      rows: [
        ['Assessment', 'Recordings aren’t used to assess anybody, and that is on paper before the first one.', '[Is your team all right with it?](/questions/the-staffs-say)'],
        ['Time', 'At least eleven hours of staff time for a session, and more for the follow-up, at an hour when doctors and nurses can both come', '[What does it take?](/questions/what-it-costs)'],
        ['Patients and families', 'Consent, an opt-out or a waiver, together with your privacy officer', '[Is the family all right with it?](/questions/the-familys-say)'],
        ['Storage', 'Where, for how long, and who can open it', '[How long do you keep it?](/questions/kept-for)'],
        ['An incident', 'Whether a recording has to be kept, together with your legal department', '[What if a mistake is on it?](/questions/a-mistake)'],
        ['Follow-up', 'Who sees to it that something is done with what comes out', '[What changed because of it?](/questions/what-changed)'],
      ],
      from: ['Toolbox 2.3', 'Toolbox 3.1', 'Toolbox 3.2', 'Paper 4'],
    },
    {
      kind: 'list', name: 'What has to come from you',
      lines: [
        'Permission, for a trial and for a certain period.',
        'Telling the staff yourself what it’s for, more than once: in a meeting, at the handover, in the newsletter.',
        'Room in the roster, for whoever chairs and for whoever attends.',
        'Keeping to it if somebody would rather not take part.',
      ],
      from: ['Toolbox 2.3', 'Quick-start'],
    },
  ],
  'to-keep-going': [
    {
      kind: 'number', figure: '58 sessions',
      what: 'in about two years in Leiden, with 113 recordings of nine different procedures. The count is their own, from around 2023.',
      from: ['FAQ'],
    },
    {
      kind: 'list', name: 'What helps, according to Leiden',
      lines: [
        'More than one person who leads it, from more than one profession.',
        'As few steps as possible to make a recording, and to prepare a session.',
        'Telling everybody what came out of it, and marking it when something has worked.',
        'Recording the same procedure again after a few months, so that you can see [whether anything changed](/questions/what-changed).',
      ],
      from: ['FAQ', 'Toolbox 17', 'Paper 3'],
    },
    {
      kind: 'list', name: 'Once in a while, together',
      lines: [
        'Do people still say on [the forms](/sheets/afterwards) that they feel safe enough to speak?',
        'What came out of the sessions, and what has been done with it?',
        'What else would colleagues like to see recorded?',
        'Would it help to put the camera somewhere else?',
        'Is there somebody whose side we never see, such as the nurse’s, or the family’s?',
      ],
      from: ['Toolbox 17', 'Paper 2'],
    },
    {
      kind: 'table', name: 'When there’s less room for it',
      heads: ['', 'What you could do'],
      rows: [
        ['A bad winter', 'Skip a session, rather than the first look or the question whether it can be shown.'],
        ['Hardly any time to prepare', 'Show five minutes of one recording in a meeting you already have.'],
        ['Few recordings', 'Six sessions a year is also a rhythm. One of the hospitals in Philadelphia does it that way.'],
        ['It’s always the same people', 'Ask the others what holds them back, before asking them again to be recorded.'],
        ['Points pile up and nobody follows them', 'Stop collecting new ones for a while, and finish two.'],
        ['A recording has been used for something else', 'Stop, tell everybody, and agree on it again before you go on.'],
      ],
      note: 'These are our own suggestions. Apart from Philadelphia’s rhythm, no source says how to do this.',
      from: ['units'],
    },
    {
      kind: 'list', name: 'What you could keep count of',
      lines: [
        'The points that were noted, and how many led to a tip, some training, a change in a protocol or a question.',
        'How many of the staff have been to a session, and how many have been recorded.',
        'What people think of it. Ask that before you begin as well, otherwise there’s nothing to compare it with.',
      ],
      from: ['Toolbox 17', 'Paper 3', 'Paper 4'],
    },
    {
      kind: 'list', name: 'What staff in Leiden miss',
      lines: ['Chest drains and lumbar punctures.', 'The nurse’s point of view.', 'Teaching.', 'What parents think.'],
      note: 'From the interviews, so some of it may have been done by now.',
      from: ['Paper 2'],
    },
    {
      kind: 'passage',
      text: 'Den Boer et al already noticed that previous VR meetings on our department evolved into more open discussions when VR sessions were performed regularly.',
      who: 'The team in Leiden (VR is video review)', from: ['Paper 4'],
    },
    {
      kind: 'history', name: 'Where it stopped',
      text: 'In a survey among 221 trauma centres in the United States, published in 1999, one in ten had recorded resuscitations and given it up. Nine out of ten of those had run into problems. A third of them mentioned a lack of support from the staff, and a quarter a lack of people to help run it. But of the centres that still did it, four in ten mentioned a lack of people too, so that alone doesn’t explain it. Among centres that had never done it, a third expected legal problems.\n\nOf the 52 neonatal training programmes that answered a survey in 2024 and 2025, four had used video review and no longer did. Why they stopped isn’t reported.',
      note: 'Of the first survey we have only read the summary.',
      from: ['Ellis 1999', 'Hill 2026'],
    },
  ],
  'other-uses': [
    {
      kind: 'table', name: 'For teaching',
      heads: ['', 'How', 'Where'],
      rows: [
        ['Highlights in a course', 'A film of 45 minutes, shown on sixteen training days to an estimated 380 people', 'Melbourne'],
        ['Sessions for one group', '37 sessions for junior doctors and nine for nurses', 'Melbourne'],
        ['One-to-one coaching', 'Somebody goes through their own recording with a senior doctor or a nurse educator', 'Melbourne'],
        ['A film of one skill', 'What each command during intubation asks for', 'Leiden'],
        ['Trainees who record themselves', 'For instance an elective intubation, to look at afterwards with a specialist and each other', 'Suggested in the toolbox'],
        ['Something new on the unit', 'Sessions about a new ventilator, for as long as people had questions about it', 'Leiden'],
      ],
      from: ['units', 'Paper 3', 'Toolbox 13.4', 'Toolbox 1.2'],
    },
    {
      kind: 'steps', name: 'From a recording to a study',
      steps: [
        { title: 'Something keeps coming back', text: 'On recordings of births, ventilating very preterm babies through a mask often did little as long as they didn’t breathe themselves.' },
        { title: 'It becomes a question', text: 'Could it be that their vocal cords are closed?' },
        { title: 'You look at it properly', text: 'Leiden did so with ultrasound, in twenty babies born before thirty weeks. The ethics committee had approved it, and parents had given consent before the birth.' },
        { title: 'There’s an answer', text: 'In the eight babies who weren’t breathing, the cords were closed for a median of 93 percent of the time during ventilation. [The study](/publications/driving-research) is on this site.' },
        { title: 'And you can look again', text: 'If practice changes because of it, new recordings can show whether that helps.' },
      ],
      from: ['Paper 5', 'Toolbox 13.2'],
    },
    {
      kind: 'history', name: 'Something they hadn’t known',
      text: 'A hospital in the United States that cares for babies with serious conditions found before birth, such as a diaphragmatic hernia, went through its recordings of twenty newborns who were intubated in the delivery room. An attempt took 65 seconds on average, while the guideline there says 30. With a video laryngoscope the first attempt succeeded less often than without one, although studies elsewhere find the opposite.\n\nThere had been little awareness of it before they looked. The numbers are small. They’ve started working on it, but the results aren’t in yet.',
      from: ['Hill 2025'],
    },
    {
      kind: 'list', name: 'Before any other use',
      lines: [
        'Ask the staff and the family for consent for this use, also if they agreed to the first.',
        'For research, go to the ethics committee before you collect anything.',
        'Blur faces and change voices where you can, bearing in mind that somebody may still be recognised.',
        'Decide who keeps it, and [for how long](/questions/kept-for).',
      ],
      from: ['Toolbox 15', 'Toolbox 9', 'FAQ'],
    },
    {
      kind: 'history', name: 'Coaching in Melbourne',
      text: 'Seven fellows and two nurses went through recordings of their own resuscitations with a coach, in fourteen sessions altogether, and were interviewed about it. They remembered more of what had happened, and got feedback on what they wanted to learn themselves. Not everybody was equally comfortable watching themselves, but all of them found that it was worth it.\n\nIt’s a small study, so far only published as a conference abstract, and it’s about what they thought of it. Whether they did anything differently afterwards wasn’t looked at.',
      from: ['Ni 2025'],
    },
  ],
};
