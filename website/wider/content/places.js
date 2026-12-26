/**
 * places.js — what the second layer says, place by place. The one home of its text (node-safe, plain data).
 *
 * THE VOICE (the owner, 2026-12-25): "a casual business yet conversational tone for prose. No quirks or forced comedy", "the dry but
 * warm grounding". And on what came of it (2026-12-26): "The prose is quite jarring and inhumane."
 * And the same day: "you're talking to medical professionals who have some hesitant interest. You're not offering them a SAS".
 * "They're peers. They're academic and medical colleagues. They're Roby or Dana from the pitt. They have no time for tech startup bravado."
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
    text: `You’ll be asked for a small trial: one procedure, a few volunteers, a camera or phone that belongs to the ward, and half an hour at a time when doctors and nurses can both come.

At Leiden’s pace that’s four to six hours a month for whoever prepares it, and some time from a small group that follows up. In nine months it gave them 120 points. Most were differences between colleagues that went round as tips, and ten changed a protocol or a piece of equipment. [There’s evidence for guideline adherence, and none yet for patient outcomes](/questions/does-it-work).

Two things are yours to settle beforehand. One is that recordings are never used to assess staff. The other is legal and privacy: consent, access, how long you keep it, and what happens with an incident. If you can’t promise that recordings won’t be used to assess staff, we wouldn’t start. The same goes for a team in open conflict. And we doubt it lasts if people have to do it on top of everything else. That’s our view; nobody has studied it.`,
    open: 'What makes a unit stop. What we know comes from four units that kept going, and not from any that gave up.',
    from: ['Paper 3', 'Paper 4', 'Toolbox 2.3', 'Toolbox 3.2'],
    sheets: ['proposal'],
  },
  'a-session': {
    title: 'What does a session look like?',
    text: `Half an hour, around a nursing handover. The chair shows up to fifteen minutes of video, the people in it say what was going on, and the rest of the room asks questions.

There’s a seven-minute film of one in Leiden, in Dutch with English subtitles. Ruben looks back at a MIST from an evening shift: surfactant through a thin catheter, with the baby breathing. The catheter kept slipping back, the baby desaturated, and not everybody would have gone on as long. The film was made to explain Neoflix, so there is a voice-over. The session itself starts at 1:54.`,
    moments: [
      { at: 57, still: 'p023', text: 'Ruben goes through it with a colleague first, who asks what he remembers.' },
      { at: 114, still: 'p047', text: 'The chair opens with the rules: be specific, describe the situation, and don’t judge.' },
      { at: 202, still: 'p078', text: 'A senior nurse asks how it can be that he “just didn’t stop”. The room goes quiet, and the chair asks her to rephrase.' },
      { at: 270, still: 'p109', text: 'A colleague asks about the bend he put in the catheter, and whether others do that too.' },
      { at: 340, still: 'p135', text: 'The chair sums up, and asks everybody to fill in a few questions before they leave.' },
    ],
    open: 'What a session looks like in Vienna, Philadelphia or Melbourne. We only have a film of the one in Leiden.',
    from: ['film'],
    sheets: ['chair'],
  },
  'we-debrief': {
    title: 'We already debrief',
    text: `Then the difference is that you’re not relying on memory. Notes don’t solve that: compared with recordings of the same resuscitations, the notes were often inaccurate.

On a recording you can see when ventilation started, who was talking to whom, and what was happening on the other side of the bed. In one trauma team, guideline adherence improved more after video review than after verbal feedback alone. Teams that debriefed newborn resuscitations with video worked together better in later ones.

It doesn’t replace simulation, which is where you practise what’s rare. Recordings show ordinary shifts, including the workarounds nobody would think to mention.

They don’t show how full the unit was, or what was agreed in the corridor beforehand. You still need [the people who were there](/questions/the-first-look).`,
    open: 'How much it adds in a unit where debriefing already goes very well.',
    from: ['Paper 1'],
  },
  'does-it-work': {
    title: 'Does it work?',
    text: `For guideline adherence, reasonably well. In Leiden, resuscitations before and after the start of weekly review were compared: adherence went from 63 to 77 percent, and correct documentation from 39 to 65. That was the older format, with hands-only recordings and mostly doctors in the room. The mixed sessions they hold now haven’t been measured that way. Teams elsewhere show similar effects, most of all when review is combined with training. An endoscopy unit that used video to improve its time-out still had the gain two years later.

For patient outcomes, nobody knows yet. One study found a shorter time to effective spontaneous breathing in newborns, but skills training was introduced at the same time. Leiden hasn’t measured it and says it will.

Staff think well of it. In Leiden 177 of 179 questionnaires were positive, and nine in ten thought it improved care. That’s opinion, from the six in ten who filled one in.`,
    open: 'Patient outcomes, and how long the changes last in neonatal care.',
    from: ['Paper 1', 'Paper 4', 'Toolbox 1.4'],
  },
  'what-it-costs': {
    title: 'What does it take?',
    text: `Time, and mostly the chair’s: two to three hours to prepare a session, including going through the recording with the people in it. For everybody else it’s half an hour every other week. In Leiden five trained doctors and nurses take turns chairing. They’re strict about the half hour, because otherwise people can’t come.

Somebody has to follow up as well. During the study a small group met every two weeks to do that, with a researcher to keep it moving. Whether it can be done with less, we don’t know.

Equipment is the smaller part. A phone that belongs to the ward will do to start with. Eye-tracking glasses cost ten to twenty thousand, and Philadelphia finds them slow to set up and to analyse.`,
    open: 'What it costs in money, whether the chair’s hours are paid time, and who covers the beds during a session. None of the four says.',
    from: ['Paper 4', 'Toolbox 6', 'units'],
  },
  'a-mistake': {
    title: 'What if a mistake is on it?',
    text: `You report it, as you would without a camera. The recording doesn’t replace the report, and it isn’t used to assess anybody.

Leiden has reviewed recordings since 2014 without a medicolegal case, and no other NICU has reported one. Recordings for quality improvement are often protected by law. Whether one could be used as evidence in court isn’t clear, and it differs by country. Neither is it always clear whether you may still delete one after an incident. Those are the two things to ask your legal department before the first recording.

Most of what comes up isn’t error. Of the 120 points Leiden noted in nine months, 84 were colleagues doing the same thing in different ways.`,
    open: 'Whether a recording can be used in court, and what any of the four did with a recording after a serious incident.',
    from: ['Toolbox 3.2', 'Paper 4', 'FAQ', 'Toolbox 1.1'],
  },
  'being-recorded': {
    title: 'Being recorded yourself',
    text: `You can say no. In Leiden you’re asked before anything is recorded. Afterwards you watch it with the chair of the session, a doctor or nurse from the unit, and then you decide whether it’s shown. If you say no, it isn’t, even if everybody else in it agrees.

Some of the staff there were nervous beforehand. All 28 who were interviewed said they stopped noticing the camera once they were working. In the session you’re the one who knows what the camera missed. The discussion is about the procedure, and the chair steps in when it isn’t.

What people took from it was mostly small: a habit they hadn’t noticed, how long something really took, a technique a colleague asked about.

Nurses in particular trusted it more after sitting in on a few sessions first. If you can’t, [there’s a seven-minute film](/questions/a-session).

Recordings that show only hands work differently. Leiden makes them at nearly every stabilisation at birth and keeps them in the medical record. Staff are informed and can object, but aren’t asked each time.

Worth asking in your own unit: [who has access, when it’s deleted](/questions/kept-for), and whether it’s been agreed that recordings aren’t used for assessment.`,
    open: 'Whether everybody who agreed felt free to refuse. The researchers in Leiden raise this themselves.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10', 'units'],
  },
  'what-is-recorded': {
    title: 'What do you record?',
    text: `Leiden records stabilisation at birth, intubation and surfactant, and sterile line insertions: things that happen often enough to compare. For a first recording, take something routine.

An overhead camera shows the team. A head-mounted camera shows that person’s hands and not much else. Philadelphia records the bed from above, the room and the monitor. Melbourne gets the bed and the monitor with a single wide-lens action camera on magnets, which overheats now and then. Leiden kept it to one or two angles, because there’s no time to set up more.

You want sound. Without it you can’t hear how people communicate, and Leiden added microphones after a few sessions because nobody could follow what was said. It does make people recognisable. Ordinary HD is good enough for the picture.

A common failure is that nobody pressed record. A reminder at the morning handover helps, and so does equipment that only has to be switched on.`,
    open: 'An easy way to combine the picture with the monitor’s data. It still takes special software.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Toolbox 8.2', 'units'],
  },
  'the-first-look': {
    title: 'Who sees it first?',
    text: `The people in it, before anybody else. In Leiden the chair goes through it with them, hears what the camera missed, and asks what they’d like to put to the group. Then they decide whether it’s shown. During the study every recording was previewed this way.

It takes time, and on a busy unit it’s the first thing you’d want to skip. In the interviews it was one of the things staff valued. Without it, somebody sees their own recording for the first time in front of a full room.

Others do less. In one of the hospitals in Philadelphia staff can open the recordings and watch by themselves. Melbourne has used them for one-to-one coaching.`,
    open: 'What Melbourne’s study of one-to-one coaching found.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10'],
    sheets: ['first-look'],
  },
  'the-room': {
    title: 'Who is in the room?',
    text: `Everybody who provides hands-on care, doctors and nurses together. That took some work in Leiden. In 2018 a session drew about fourteen doctors and one nurse. After nurses were invited explicitly and it moved to their handover, it was about seven doctors and eight nurses. Staff said this was a large part of the value: they work at the same bedside and seldom hear each other’s reasoning.

One of them chairs. There are three rules: be specific, describe without judging, and discuss what was done and not who did it.

The rules matter most when somebody is worried. In [the film](/questions/a-session) a senior nurse asks how it can be that Ruben “just didn’t stop”, with the saturation already at 60 percent. The chair asks her to rephrase. “Is there a particular reason to wait longer in this situation?” Same concern, and now he can answer it.

In the questionnaires 97 percent said they felt safe enough to speak. What kept people from speaking, if anything, was mostly a lack of experience. Joining online made it harder too. Staff also warned that people get careless once it’s routine.

Leiden does half an hour every other week. In one of the hospitals in Philadelphia the fellows run one for the whole unit six times a year. Melbourne mostly keeps junior doctors and nurses apart, and has everybody sign for the same starting point: everyone in the room and on the video is smart, well trained, trying their best and wants to improve.`,
    open: 'Whether mixed sessions work better than separate ones. Melbourne mostly holds them apart, and nobody has compared.',
    from: ['Paper 4', 'Paper 2', 'Paper 3', 'film', 'units'],
    sheets: ['chair', 'afterwards'],
  },
  'the-staffs-say': {
    title: 'Is your team all right with it?',
    text: `In Leiden most were, certainly once they’d seen a session. Of the 28 who were interviewed some had been nervous about being recorded and some hadn’t, and all of them forgot the camera once they were working. What they did worry about was that it would become about doing everything perfectly. Consultants hesitated to record trainees. The trainees saw it as another chance to learn.

Leiden asks three times when people can be recognised: before recording, afterwards, and before it’s shown. For hands-only recordings staff are informed and can object. Vienna asks for verbal consent. Melbourne asks before recording, and again before review; its consultants have given standing consent. One of the hospitals in Philadelphia informs its staff, and only asks when a recording is used for teaching elsewhere.

Nobody in the Leiden study refused to have a recording shown. The researchers say they can’t rule out that some felt obliged. And 45 of the 125 staff were never recorded. The reasons mentioned in the interviews were lack of time, forgetting, and not knowing the equipment, but the 45 themselves weren’t asked.

If one of your staff has been asked and isn’t sure, [this is written for them](/questions/being-recorded).`,
    open: 'Whether people feel free to say no, and how this goes in a unit that isn’t used to being recorded. Leiden had been recording for years.',
    from: ['Paper 2', 'Paper 4', 'Paper 1', 'Toolbox 3.1', 'Toolbox 5.3', 'units'],
  },
  'the-familys-say': {
    title: 'Is the family all right with it?',
    text: `It depends on the hospital. Leiden doesn’t ask when a recording is made to improve care, unless family can be seen in it; then it asks before the review. Vienna gives parents a form to opt out. Philadelphia includes it in the consent on admission, also with an opt-out. Melbourne has had a waiver for teaching and quality since 2019, and asks when it wants to use a recording for a conference or a publication.

It gets stricter when people can be recognised, and when a recording leaves quality improvement for research or teaching elsewhere. Your privacy officer will know what applies to you. In an acute situation there’s no time to ask, so it has to be settled beforehand.`,
    open: 'How this works when the patient is an adult who can speak for themselves.',
    from: ['units', 'Toolbox 3.1', 'FAQ'],
  },
  'kept-for': {
    title: 'How long do you keep it?',
    text: `Leiden deletes recordings in which people can be recognised once they’ve been used. Hands-only recordings go into the medical record. The two hospitals in Philadelphia delete after 28 and 45 days, unless parents consent to longer. Melbourne has to keep everything for seven years by state rule. Vienna keeps them de-identified on one computer that only the study team can open.

So there are two things to settle first: whether people can be recognised, and whether it’s part of the medical record. Staff will ask about both.

In any case: the hospital’s own systems, named people with access, and no USB sticks.`,
    open: 'How long Vienna keeps its recordings.',
    from: ['units', 'Toolbox 3.2', 'Toolbox 9'],
  },
  'the-family-sees-it': {
    title: 'Can the family see it too?',
    text: `In Leiden and Vienna, yes. Leiden goes through the first minutes after birth with the parents. The hands-only recording is part of the medical record, so they can ask for a copy. Melbourne doesn’t show recordings to parents, and neither does one of the hospitals in Philadelphia.

It doesn’t seem to invite complaints. Parents in Leiden who had watched a recording said they appreciated it, and that it made them less likely to hold staff responsible for an error.

It works the other way as well. Parents told the team in Leiden what they had needed in those minutes, and on later recordings staff paid more attention to them.`,
    open: 'What parents said, in their own words, and what the other hospital in Philadelphia does.',
    from: ['Toolbox 3.1', 'Paper 3', 'Paper 2', 'units'],
  },
  'what-changed': {
    title: 'What changed because of it?',
    text: `Leiden noted 120 points in nine months. Seven in ten were colleagues doing the same thing in different ways, and those went round as tips.

The rest led to training, a change in a protocol or equipment, or a question for an expert. Twenty-five came back on a later recording and needed another round.`,
    open: 'Whether the changes made a difference to the babies.',
    from: ['Paper 3', 'Paper 6', 'units'],
  },
  'like-ours': {
    title: 'How the four compare',
    text: `[Melbourne](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia) does it with one action camera. In four and a half years it recorded 108 resuscitations and formally reviewed 37, mostly with junior doctors. The best of it became a 45-minute film for resuscitation training.

[Leiden](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-leiden-the-netherlands) has doctors and nurses reviewing daily work together, recognisable and with sound, and asks for consent three times. It takes the most preparation. It’s also the best documented: most of the studies on this site are theirs.

[Philadelphia](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa) is two hospitals with cameras built into the resuscitation rooms, consent as part of admission, and deletion after a fixed number of days. More of it is arranged by the hospital, and less by the team.

[Vienna](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria) records the widest range, from respiratory support to lumbar punctures and surgery, partly with eye-tracking glasses. By its own account, privacy approval and consent were the hard part.

All four are academic centres; we don’t know how it goes in a smaller hospital. Each page has a contact if you want to ask them something.`,
    open: 'How a small hospital does this.',
    from: ['units', 'Paper 4'],
  },
  'how-to-begin': {
    title: 'How do we begin?',
    text: `With a few people from different professions, and record yourselves first. Take one routine procedure and the ward’s phone, and watch it with whoever was there. Start with what went well.

Tell the rest of the team what it’s for, who sees it and [when it’s deleted](/questions/kept-for). Expect to explain it more than once. Management, legal and IT have to agree before the first recording, and there’s [a proposal you can adapt](/sheets/proposal). Ask IT how it gets from the phone to a protected folder, and delete it from the phone after that.

Leiden called it Neoflix because it wanted a name that sounded positive.`,
    open: 'A unit where it didn’t catch on, and why. And what to do if you are the only one who wants it.',
    from: ['Toolbox 2.1', 'Quick-start', 'Paper 2'],
    sheets: ['proposal'],
  },
  'two-units': {
    title: 'Can two units watch together?',
    text: `Leiden and Vienna did, five times, online, for half an hour to an hour. For each session they took one procedure, compared their guidelines beforehand, and watched one recording from each side.

The recordings showed things the guidelines hadn’t, such as how much attention there was for a baby’s comfort. They noted nineteen differences. Seven led to a change or a new insight. Vienna uses CO₂ detectors more often at intubation now, and Leiden took over its face masks. Twelve stayed as they were: Leiden still sutures the tube, Vienna still tapes it.

The recordings were anonymised and never left the hospital; each side shared its screen. It took a lot of organising, and both had been doing this for years.`,
    open: 'Whether the changes lasted, and whether it works for units with less experience. We know of one pair that has tried it.',
    from: ['Paper 6'],
  },
  elsewhere: {
    title: 'Outside neonatology',
    text: `All four units are NICUs, so that’s where our experience ends. Recording and review has been studied in trauma, obstetrics, paediatrics and resuscitation teams, and goes back to the 1960s.

[Consent from staff](/questions/the-staffs-say), [watching it first with the people in it](/questions/the-first-look) and [how you discuss a colleague’s work](/questions/the-room) should carry over. Patient consent will be different, since yours can often speak for themselves.

If you try it, we’d like to hear how it went.`,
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
