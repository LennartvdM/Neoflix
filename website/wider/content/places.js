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
    text: `What you’ll probably be asked for is a small trial, with one procedure, a few volunteers and a phone or camera that belongs to the ward, and half an hour at a time when both doctors and nurses are able to come.

At the pace of Leiden, preparing the sessions takes about four to six hours a month, and somebody has to follow up on what comes out of them. Over nine months they noted 120 points there. Most were differences between colleagues that could be passed on as tips, and ten led to a change in a protocol or a piece of equipment. The [evidence for guideline adherence](/questions/does-it-work) is reasonable, while the effect on patients is still an open question.

The most important thing you can do beforehand is to agree that recordings will never be used to assess staff. Without that we wouldn’t start, and we’d also be careful in a team where there’s an open conflict. The legal and privacy side needs some time too: consent, access, how long recordings are kept, and what happens after an incident.

We also suspect that it’s difficult to keep going if people have to do it on top of everything else, although nobody has really looked into that.`,
    open: 'What makes a unit stop, since everything we know comes from four that kept going.',
    from: ['Paper 3', 'Paper 4', 'Toolbox 2.3', 'Toolbox 3.2'],
    sheets: ['proposal'],
  },
  'a-session': {
    title: 'What does a session look like?',
    text: `Half an hour, at a time when both doctors and nurses can come. The chair shows a recording, or parts of one, and people talk about what they see, with those who were there filling in the rest.

The film from Leiden gives a fair impression, although it was made to explain Neoflix and has a voice-over for that reason. In it, Ruben goes back over a MIST from an evening shift, where the catheter kept slipping back and the baby desaturated while he was trying. It’s in Dutch with English subtitles and takes about seven minutes, with the session itself starting around 1:54.`,
    moments: [
      { at: 57, still: 'p023', text: 'Ruben goes through it with a colleague first, who asks what he remembers.' },
      { at: 114, still: 'p047', text: 'The chair opens with the rules: be specific, describe the situation, and don’t judge.' },
      { at: 202, still: 'p078', text: 'A senior nurse asks how it can be that he “just didn’t stop”. The room goes quiet, and the chair asks her to rephrase.' },
      { at: 270, still: 'p109', text: 'A colleague asks about the bend he put in the catheter, and whether others do that too.' },
      { at: 340, still: 'p135', text: 'The chair sums up, and asks everybody to fill in a few questions before they leave.' },
    ],
    open: 'What a session looks like in the other three units.',
    from: ['film'],
    sheets: ['chair'],
  },
  'we-debrief': {
    title: 'We already debrief',
    text: `A recording mostly adds something where people remember it differently, or didn’t see it because they were busy with something else. The notes often don’t settle that. When they were compared with recordings of the same resuscitations, they turned out to be inaccurate quite often.

With the recording on the screen you can look up when ventilation was started, or who was talking to whom while you were watching the monitor. There’s some evidence that this helps. In one trauma team, guideline adherence improved more after video review than after verbal feedback alone, and teams that debriefed newborn resuscitations with video worked together better in later ones.

It has gaps of its own, of course. You can’t tell from a recording how full the unit was, or what had been agreed in the corridor just before, which is why you’d still want [the people who were there](/questions/the-first-look) in the discussion.`,
    open: 'How much it adds in a unit where debriefing already goes very well.',
    from: ['Paper 1'],
  },
  'does-it-work': {
    title: 'Does it work?',
    text: `For guideline adherence there’s reasonable evidence. When resuscitations in Leiden from before and after the start of weekly review were compared, adherence had gone from 63 to 77 percent, and correct documentation from 39 to 65. Those were still the older sessions, with hands-only recordings and mostly doctors in the room, so it’s hard to say how much of it carries over to the mixed sessions they hold now. Teams elsewhere found similar effects, particularly where review was combined with training, and in an endoscopy unit where people had become better at doing the time-out before a procedure, that was still the case after two years.

Whether patients are better off is an open question. There is one study in which newborns reached effective spontaneous breathing sooner, but skills training was introduced at the same time, which makes it difficult to separate the two. The group in Leiden is planning to look into this.

The people who attend are mostly positive about it. In Leiden nearly all of the questionnaires were, although about four in ten were never filled in.`,
    open: 'Patient outcomes, and how long the changes last in neonatal care.',
    from: ['Paper 1', 'Paper 4', 'Toolbox 1.4'],
  },
  'what-it-costs': {
    title: 'What does it take?',
    text: `Mostly time, and most of that falls to the chair, who needs two to three hours to prepare a session and go through the recording with the people in it. In Leiden five doctors and nurses have been trained for this, so that it rotates. For everybody else it’s half an hour every other week, and they try not to run over, because people have to fit it around their shift.

The follow-up is easy to underestimate. During the study a small group met every two weeks to go through what had come up, with a researcher who kept things moving, and it’s difficult to say how well that would run without one.

For equipment you can start with a phone that belongs to the ward. Eye-tracking glasses cost ten to twenty thousand, and in Philadelphia they found them time-consuming to set up and to analyse, so those can wait.`,
    open: 'What it costs in money, whether the chair’s hours are paid time, and who covers the beds during a session.',
    from: ['Paper 4', 'Toolbox 6', 'units'],
  },
  'a-mistake': {
    title: 'What if a mistake is on it?',
    text: `An incident still has to be reported in the usual way, whether or not there is a recording. Leiden has been reviewing recordings since 2014 without any medicolegal problems, and as far as we know no other NICU has reported any either.

That doesn’t settle the legal side entirely. Recordings for quality improvement are often protected by law, but it isn’t clear whether they could be used as evidence in court, and this will differ by country. It’s a good question for your legal department before the first recording, together with whether you’d be allowed to delete one after an incident.

In practice error is a smaller part of it than you might expect. Of the 120 points that Leiden noted in nine months, 84 were about colleagues doing the same thing in different ways.`,
    open: 'Whether a recording can be used in court, and what any of the four did with a recording after a serious incident.',
    from: ['den Boer 2018', 'Toolbox 3.2', 'Paper 4', 'FAQ', 'Toolbox 1.1'],
  },
  'being-recorded': {
    title: 'Being recorded yourself',
    text: `In Leiden you’re asked before anything is recorded, and you can say no at any point after that. You watch the recording with the chair of the session first, who is a doctor or nurse from the unit, and then decide whether it can be shown. If you’d rather not, it isn’t used, even when the others in it have no objection.

Several of the staff there had been nervous beforehand, but in the interviews all of them said that they forgot about the camera once they were working. During the session they were mainly there to explain what the camera hadn’t caught. What they took away from it was often something practical, such as a habit they hadn’t been aware of, or a colleague asking about a technique they used.

Nurses in particular said that it helped to have attended a few sessions before being recorded themselves. If there aren’t any where you work yet, [the film](/questions/a-session) gives an idea.

It’s a little different for recordings that only show hands. In Leiden those are made at nearly every stabilisation at birth and become part of the medical record. Staff know about them and can object, but they aren’t asked each time. Since every hospital arranges this in its own way, you may want to ask [who has access to a recording and when it’s deleted](/questions/kept-for), and whether it has been agreed that they won’t be used for assessment.`,
    open: 'Whether everybody who agreed also felt free to refuse, which the researchers in Leiden wonder about themselves.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10', 'units'],
  },
  'what-is-recorded': {
    title: 'What do you record?',
    text: `In Leiden it’s stabilisation at birth, intubation and surfactant administration, and sterile line insertions, which all happen often enough to see how different people go about them. For a first recording, something routine is probably easiest.

What you get to see depends a lot on where the camera is. From above you can follow how the team works together, whereas a head-mounted camera mostly shows what one person’s hands are doing. Philadelphia combines a view from above with the room and the monitor. Melbourne manages with a single wide-lens action camera that takes in the bed and the monitor, although it does overheat now and then. Leiden settled on one or two angles, since there’s rarely time to set up more.

Sound is worth the trouble, even though it makes people easier to recognise. A lot of what you’d want to discuss is in how people talk to each other, and in Leiden the sound in the first sessions wasn’t good enough for that until they added microphones.

Recordings are often missing simply because nobody remembered to start one. Leiden mentions it at the morning handover, and it helps if the equipment only has to be switched on.`,
    open: 'An easy way to combine the picture with the monitor’s data without special software.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Toolbox 8.2', 'units'],
  },
  'the-first-look': {
    title: 'Who sees it first?',
    text: `In Leiden, the people who are in it. They go through the recording with the chair before anybody else sees it, which gives them the chance to explain what the camera missed and to think about what they’d like to ask the group. After that they decide whether it can be shown.

It does take time, and on a busy unit it would be tempting to skip. The staff who were interviewed valued it, though, and you can see why if the alternative is watching yourself for the first time in front of a full room.

Elsewhere it’s arranged more loosely. In one of the hospitals in Philadelphia staff can open the recordings and look at them on their own, and Melbourne has also used them for one-to-one coaching.`,
    open: 'What Melbourne’s study of one-to-one coaching found.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10'],
    sheets: ['first-look'],
  },
  'the-room': {
    title: 'Who is in the room?',
    text: `In Leiden, everybody who provides hands-on care, so doctors and nurses together. It wasn’t always like that. Around 2018 there would be some fourteen doctors and a single nurse, and it only became more even after nurses had been invited explicitly, and the session was held in the afternoon at a time when both could come. People there say that this is a large part of what makes it worthwhile, because although they work at the same bedside, they seldom get to hear each other’s reasoning.

One of them chairs, and opens with a few ground rules: be specific, describe rather than judge, and talk about what was done instead of who did it. That may sound rather formal until somebody is worried. In [the film](/questions/a-session) a senior nurse asks how it can be that Ruben “just didn’t stop”, with the saturation already at 60 percent. The chair asks if she could put it differently, and she ends up asking whether there was a particular reason to wait longer in this situation, which is the same concern in a form that he can answer.

Nearly everybody who filled in the questionnaire felt safe enough to speak. When people held back it was mostly because they felt inexperienced, and joining online didn’t make it any easier. Some of the staff in Leiden also mentioned that you can become a bit careless about this once you’re used to the sessions.

Other units have found their own form. In one of the hospitals in Philadelphia the fellows lead a session for the whole unit six times a year, and Melbourne mostly has separate sessions for junior doctors and for nurses. Everybody there signs for the same starting point: everyone in the room and on the video is smart, well trained, trying their best and wants to improve.`,
    open: 'Whether mixed sessions work better than separate ones, which nobody has compared as far as we know.',
    from: ['Paper 4', 'Paper 2', 'Paper 3', 'film', 'units'],
    sheets: ['chair', 'afterwards'],
  },
  'the-staffs-say': {
    title: 'Is your team all right with it?',
    text: `In Leiden most people were, especially once they had seen a session or two. Some had been nervous about the camera, but all 28 who were interviewed said that they forgot about it while they were working. They did have some concern that it might become about doing everything perfectly. Consultants were also somewhat hesitant to record trainees, although the trainees themselves tended to see it as another chance to learn.

Consent is arranged differently in each unit. Leiden asks three times when people can be recognised: before recording, afterwards, and again before it’s shown. For hands-only recordings staff are informed and can object. In Vienna it’s verbal consent, and in Melbourne they ask before recording and again before review, with a standing consent for the consultants. One of the hospitals in Philadelphia informs its staff, and asks for consent only if a recording is going to be used for teaching elsewhere.

During the study in Leiden nobody refused to have their recording shown, though the researchers point out that some may have felt obliged. It’s also worth knowing that 45 of the 125 staff were never recorded. In the interviews people mentioned lack of time, forgetting about it and unfamiliar equipment as reasons, but it isn’t clear whether that holds for those 45.

There is [a separate page](/questions/being-recorded) for colleagues who have been asked themselves.`,
    open: 'Whether people feel free to say no, and how this goes in a unit that isn’t used to being recorded.',
    from: ['Paper 2', 'Paper 4', 'Paper 1', 'Toolbox 3.1', 'Toolbox 5.3', 'units'],
  },
  'the-familys-say': {
    title: 'Is the family all right with it?',
    text: `This depends very much on the hospital and the country. Leiden doesn’t ask for consent when a recording is made to improve care, unless family can be seen in it, in which case they’re asked before it’s reviewed. In Vienna parents receive a form with which they can opt out, although their consent was asked beforehand for the recordings that were watched together with Leiden. Philadelphia includes it in the consent on admission, also with an opt-out, and Melbourne has had a waiver for teaching and quality since 2019, although it does ask when a recording is going to be shown at a conference or used in a publication.

The rules usually become stricter once people can be recognised, or when a recording is going to be used for research or for teaching elsewhere. Your privacy officer will know what applies. It helps to have this arranged beforehand, because in an acute situation there’s hardly ever time to ask.`,
    open: 'How this works when the patient is an adult who can speak for themselves.',
    from: ['units', 'Toolbox 3.1', 'FAQ'],
  },
  'kept-for': {
    title: 'How long do you keep it?',
    text: `That differs a lot, up to seven years. Leiden deletes recordings in which people can be recognised once they have been used, while the hands-only ones stay in the medical record. In Philadelphia one hospital deletes them after 28 days and the other after 45, unless parents have agreed to longer. Melbourne has to keep everything for seven years because of state regulations. In Vienna they’re stored without names on a computer that only the study team can open, though we don’t know for how long.

Much of this follows from whether people can be recognised, and whether the recording is considered part of the medical record, so it’s useful to have decided on that before you begin. Staff will probably want to know as well. Wherever you keep them, it’s best to use the hospital’s own systems and avoid USB sticks.`,
    open: 'How long Vienna keeps its recordings.',
    from: ['units', 'Toolbox 3.2', 'Toolbox 9'],
  },
  'the-family-sees-it': {
    title: 'Can the family see it too?',
    text: `In Leiden and Vienna they can. In Leiden the first minutes after birth are reviewed with the parents, and because the hands-only recording is part of the medical record they can ask for a copy of it as well. Melbourne doesn’t share recordings with parents, and neither does one of the hospitals in Philadelphia.

If you’re concerned that it might lead to complaints, the experience in Leiden has been rather the opposite. Parents who had watched a recording said that they appreciated it, and that it made them less likely to hold staff responsible if something had gone wrong.

The team has learned from it too. After parents had told them what they had needed during those minutes, later recordings showed more attention for them.`,
    open: 'What parents said, in their own words, and what the other hospital in Philadelphia does.',
    from: ['den Boer 2021', 'Toolbox 3.1', 'Paper 3', 'Paper 2', 'units'],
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
    text: `[Melbourne](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia) works with a single action camera. Over four and a half years they recorded 108 resuscitations and formally reviewed 37 of them, mostly with junior doctors, and used the highlights for a 45-minute film that is now part of their resuscitation training.

In [Leiden](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-leiden-the-netherlands), doctors and nurses review their daily work together, with recordings in which people can be seen and heard. Because of that a lot of attention goes into consent and preparation. Most of the studies on this site come from there, so it’s also the easiest one to read up on.

[Philadelphia](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa) is really two hospitals. Both have cameras in their resuscitation rooms, include it in the consent on admission, and delete recordings after a fixed number of days, so more of it has been arranged by the hospital itself.

[Vienna](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria) records the widest range of procedures, from respiratory support to lumbar punctures and surgery, partly with eye-tracking glasses. They mention that privacy approval and consent were the difficult part.

All four are academic centres, so we can’t say much about how this would work in a smaller hospital. If you’d like to ask one of them, there’s a contact on each page.`,
    open: 'How a small hospital does this.',
    from: ['units', 'Paper 4'],
  },
  'how-to-begin': {
    title: 'How do we start?',
    text: `It’s easiest with a few people from different professions who don’t mind being recorded first. Take a routine procedure and a phone that belongs to the ward, and watch it afterwards with the people who were there, preferably starting with what went well.

Before that, the rest of the team will want to know what it’s for, who gets to see it and [how long it’s kept](/questions/kept-for), and you’ll probably have to explain it more than once. Management, legal and IT need to be involved early on. There’s [a proposal](/sheets/proposal) that you can adapt, and it’s useful to ask IT how a recording gets from the phone to a protected folder, so that it doesn’t stay on the phone.

You don’t have to call it Neoflix, by the way. Leiden picked that name because it sounded positive.`,
    open: 'Why it doesn’t catch on in some places, and what to do if you’re the only one who wants it.',
    from: ['Toolbox 2.1', 'Quick-start', 'Paper 2'],
    // The toolbox's quick-start, its fourteen steps in its own four parts, in our words; each leads to where it is told in full.
    more: [
      { kind: 'steps', name: 'Before anything is recorded', steps: [
        { title: 'Decide what you want from it', text: 'Getting better at one procedure, for instance, or seeing where a process stalls.' },
        { title: 'Explain it to the team and to management', text: 'To everybody who will be involved, and in more than one meeting. Management has to agree, and [this is what they tend to ask](/questions/to-decide).' },
        { title: 'Write down how you handle privacy', text: 'Consent of [staff](/questions/the-staffs-say) and [families](/questions/the-familys-say), where a recording is stored, who may see it and [how long it’s kept](/questions/kept-for).' },
      ] },
      { kind: 'steps', name: 'A first recording', continues: true, steps: [
        { title: 'Find a few people who want to go first', text: 'Colleagues who don’t mind being recorded and who can explain it to the others.' },
        { title: 'Choose something routine', text: 'A familiar procedure with little at stake, so that the first recording isn’t the difficult one. [What the four units record](/questions/what-is-recorded).' },
        { title: 'Keep the equipment simple', text: 'A phone will do, and ask for technical help where you need it.' },
        { title: 'Watch it with the people who are in it', text: 'What went well comes first, and then what could be better. There are [questions for that first look](/sheets/first-look).' },
      ] },
      { kind: 'steps', name: 'A first session', continues: true, steps: [
        { title: 'Agree on how feedback is given', text: 'Be specific, describe without judging, and talk about what was done instead of who did it. [Who is in the room](/questions/the-room) has more on why.' },
        { title: 'Say that it’s for learning', text: 'At the start, every time.' },
        { title: 'Thank the people who let themselves be recorded' },
        { title: 'Help people say what they saw', text: 'There’s [a list for the chair](/sheets/chair), from the week before to the last five minutes.' },
        { title: 'End with what you take from it' },
      ] },
      { kind: 'steps', name: 'Afterwards', continues: true, steps: [
        { title: 'Ask the team how it was', text: 'What they learned, and whether it felt safe. [A few questions](/sheets/afterwards) they can fill in before they leave.' },
        { title: 'Then decide how to go on', text: 'With the trial and what the team said about it you can write your own way of working, and widen it from there: longer recordings, and procedures that are less simple.' },
      ] },
    ],
    sheets: ['proposal'],
  },
  'two-units': {
    title: 'Can two units watch together?',
    text: `Leiden and Vienna have done it five times, in online sessions of half an hour to an hour. Each time they picked one procedure, compared their guidelines beforehand, and then watched a recording from either side.

What they saw went beyond what was in the guidelines, for instance in how much attention there was for a baby’s comfort. They noted nineteen relevant differences, of which seven led to a change or a new insight. Vienna now uses CO₂ detectors more often at intubation, for example, and Leiden changed the way it cuts the cord when placing an umbilical line, so that the clamp stays out of the sterile field. In the other cases both kept doing what they did, such as suturing or taping the tube.

The recordings were anonymised and only shared on screen, so they never left the hospital. It did take a fair amount of organising, and both units already had years of experience with their own sessions, so it’s probably something for later.`,
    open: 'Whether the changes lasted, and whether it works for units with less experience.',
    from: ['Paper 6'],
  },
  elsewhere: {
    title: 'Outside neonatology',
    text: `We can only speak from experience about neonatal units, since that’s what all four of them are. Recording and review has been studied in other places as well, including trauma, obstetrics, paediatrics and resuscitation teams, and some of that work goes back to the 1960s.

Much of what you’ll find here is about working with colleagues, such as [asking for their consent](/questions/the-staffs-say), [watching it with them first](/questions/the-first-look) and [discussing each other’s work](/questions/the-room), and we’d expect that to be much the same elsewhere. Consent from patients is likely to be different, because yours can often speak for themselves.

If you try it in your own field, we’d be interested to hear how it went.`,
    open: 'A first account from outside neonatal care.',
    from: ['Paper 1', 'Toolbox 1.3'],
  },
};

/** Where they can be read, as far as travelling/places.js (SOURCES) doesn't say so already. */
export const LINKS = {
  units: '/toolbox/level-1-fundamentals/4.-learning-from-success-stories', FAQ: '/toolbox/welcome/quick-start/faqs', 'Quick-start': '/toolbox/welcome/quick-start',
  'Paper 5': '/publications/driving-research',
  'den Boer 2018': 'https://doi.org/10.1136/archdischild-2017-314191', 'den Boer 2021': 'https://doi.org/10.1136/archdischild-2020-320059',
  film: 'https://player.vimeo.com/video/1031329353?h=055dbf5101&dnt=1',
  'Toolbox 1.1': '/toolbox/level-1-fundamentals/1.-preproduction/1.1-beyond-the-procedure',
  'Toolbox 1.3': '/toolbox/level-1-fundamentals/1.-preproduction/1.3-history-of-videorecording-in-healthcare',
  'Toolbox 1.4': '/toolbox/level-1-fundamentals/1.-preproduction/1.4-unburdening-the-process',
  'Toolbox 2.1': '/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.1-pioneer-team',
  'Toolbox 5.3': '/toolbox/level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations',
  'Toolbox 3.3': '/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.3-small',
  'Toolbox 7.2': '/toolbox/level-2-in-action/7.-creating-footage/7.2-clear-audio',
  'Toolbox 8.1': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.1-positioning',
  'Toolbox 8.3': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.3-during-recording',
  'Toolbox 8.2': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.2-settings',
  'Toolbox 11.3': '/toolbox/level-2-in-action/11.-lets-neoflix/11.3-tasks-of-the-chair',
  'Toolbox 9': '/toolbox/level-2-in-action/9.-after-the-intervention',
};

/** What each of `from` is called: what it is, since a number says nothing to a visitor (and the toolbox has none any more, on the Studio's branch). */
export const NAMES = {
  'Paper 1': 'Review of the literature (2022)', 'Paper 2': 'What staff make of it, interviews (2024)', 'Paper 3': 'Record, reflect and refine (2024)',
  'Paper 4': 'The guideline (2024)', 'Paper 5': 'The vocal cords (2024)', 'Paper 6': 'Leiden and Vienna together (2026)',
  'den Boer 2018': 'Ethical dilemmas, den Boer (2018)', 'den Boer 2021': 'Reviewing with parents, den Boer (2021)',
  units: 'The units’ own pages', film: 'The session film', FAQ: 'Toolbox: frequently asked questions', 'Quick-start': 'Toolbox: quick start',
  'Toolbox 1.1': 'Toolbox: beyond the procedure', 'Toolbox 1.3': 'Toolbox: the history of recording', 'Toolbox 1.4': 'Toolbox: the studies', 'Toolbox 2.1': 'Toolbox: a pioneer team', 'Toolbox 2.3': 'Toolbox: resources and a sample protocol',
  'Toolbox 3.1': 'Toolbox: making it safe', 'Toolbox 3.2': 'Toolbox: keeping it simple', 'Toolbox 3.3': 'Toolbox: starting small', 'Toolbox 5.3': 'Toolbox: privacy', 'Toolbox 6': 'Toolbox: recording equipment', 'Toolbox 7.2': 'Toolbox: clear audio', 'Toolbox 8.1': 'Toolbox: where the camera goes', 'Toolbox 8.2': 'Toolbox: camera settings', 'Toolbox 8.3': 'Toolbox: during the recording', 'Toolbox 9': 'Toolbox: after the recording',
  'Toolbox 10': 'Toolbox: watching it first', 'Toolbox 11.3': 'Toolbox: tasks of the chair',
};
