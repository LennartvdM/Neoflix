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
    places: ['to-decide', 'like-ours', 'how-to-begin', 'to-keep-going', 'other-uses', 'two-units', 'elsewhere'],
  },
];

export const PLACES = {
  'to-decide': {
    title: 'For a head of department',
    text: `What you’ll probably be asked for is a small trial: one procedure, a few volunteers, a phone or camera that belongs to the ward, and half an hour when both doctors and nurses are able to come.

At the pace of Leiden, preparing the sessions takes about four to six hours a month, and somebody has to follow up on what comes out of them. It’s probably hard to keep going if people do it on top of everything else. In trauma centres in the United States, [staff and support were more of a problem](/questions/to-keep-going) than legal worries.

What it brings is mostly practical. In Leiden they noted 120 points in nine months. Most were differences between colleagues that could be passed on as tips, and ten led to a change in a protocol or a piece of equipment. The [evidence for guideline adherence](/questions/does-it-work) is reasonable, while the effect on patients is still an open question.

The most important thing you can do beforehand is to agree that recordings will never be used to assess staff. Without that we wouldn’t start, and we’d also be careful in a team where there’s an open conflict. The legal and privacy side needs some time too.`,
    open: 'What makes a neonatal unit stop, since the four on these pages all kept going.',
    from: ['Paper 3', 'Paper 4', 'Ellis 1999', 'Toolbox 2.3', 'Toolbox 3.2'],
    sheets: ['proposal'],
  },
  'a-session': {
    title: 'What does a session look like?',
    text: `In Leiden it’s half an hour, at a time when both doctors and nurses can come. The chair shows a recording, or parts of one, and people talk about what they see, with those who were there filling in the rest.

The film from Leiden gives a fair impression, although it was made to explain Neoflix and has a voice-over for that reason. In it, Ruben goes back over a MIST, in which surfactant is given through a thin catheter while the baby breathes for itself. It was during an evening shift, and the catheter kept slipping back and the baby desaturated in the meantime. It’s in Dutch with English subtitles and takes about seven minutes, with the session itself starting around 1:54.`,
    moments: [
      { at: 57, still: 'p023', text: 'Ruben goes through it with a colleague first, who asks what Ruben remembers.' },
      { at: 114, still: 'p047', text: 'The chair opens with the rules: be specific, describe the situation, and don’t judge.' },
      { at: 202, still: 'p078', text: 'A senior nurse asks Ruben, “How can it be that you just didn’t stop?”. The room goes quiet, and the chair asks for another way to put it.' },
      { at: 270, still: 'p109', text: 'A colleague asks about the bend in the catheter, and whether others do that too.' },
      { at: 340, still: 'p135', text: 'The chair sums up, and asks everybody to fill in a few questions before they leave.' },
    ],
    open: 'What a session looks like in Vienna and Philadelphia.',
    from: ['film'],
    sheets: ['chair'],
  },
  'we-debrief': {
    title: 'We already debrief',
    text: `A recording mostly adds something where people remember it differently, or didn’t see it because they were busy with something else. The notes often don’t settle that. When they were compared with recordings of the same resuscitations, they turned out to be inaccurate quite often.

With the recording on the screen you can look up when ventilation was started, or who was talking to whom while you were watching the monitor. There’s some evidence that this helps. In one trauma centre, guideline adherence improved more after video review than after verbal feedback alone, and in a small study of newborn resuscitations [the teamwork improved somewhat](/questions/does-it-work).

A recording leaves things out as well. You can’t tell from a recording how full the unit was, or what had been agreed in the corridor just before, which is why you’d still want [the people who were there](/questions/the-first-look) in the discussion.`,
    open: 'How much it adds in a unit where debriefing already goes very well.',
    from: ['Paper 1'],
  },
  'does-it-work': {
    title: 'Does it work?',
    text: `For guideline adherence there’s reasonable evidence, while the effect on patients is still an open question.

After weekly review had begun in Leiden, adherence at resuscitations was 77 percent, compared with 63 before, and what was written down afterwards was more often correct. Those were still the older sessions, with hands-only recordings and mostly doctors in the room, so it’s hard to say how much of it carries over to the mixed sessions they hold now. Most teams elsewhere saw improvement as well, particularly where review was combined with training. Not all did, though, and because something else was often introduced at the same time, it’s difficult to say what made the difference.

That also goes for the two studies of resuscitation that looked at how patients did. Newborns in Norway were breathing well by themselves sooner, though no fewer of them went to intensive care. In adults with a cardiac arrest, circulation returned more often, although survival didn’t clearly improve. The group in Leiden is planning to look into this.

The people who attend are mostly positive about it. In Leiden nearly all of the questionnaires were, although about four in ten were never filled in.`,
    open: 'Patient outcomes, and how long the changes last in neonatal care.',
    from: ['Paper 1', 'Root 2019', 'Skåre 2018', 'Rolston 2020', 'Paper 4', 'Toolbox 1.4'],
  },
  'what-it-costs': {
    title: 'What does it take?',
    text: `Mostly time, and most of that falls to the chair, who needs two to three hours to prepare a session and go through the recording with the people in it. In Leiden five doctors and nurses have been trained for this, so that it rotates. For everybody else it’s half an hour every other week, and they try not to run over, because people have to fit it around their shift.

The follow-up is easy to underestimate. During the study a small group met every two weeks to go through what had come up, with a researcher who had observed the sessions, and it’s difficult to say how well that would run without one.

For equipment you can start with a phone that belongs to the ward. The more expensive things can wait.`,
    open: 'What it costs in money, whether the chair’s hours are paid time, and who covers the beds during a session.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'units'],
  },
  'a-mistake': {
    title: 'What if a mistake is on it?',
    text: `An incident still has to be reported in the usual way, whether or not there is a recording. Leiden has been reviewing recordings since 2014 without any medicolegal problems, and as far as we know no other neonatal intensive care unit has reported any either.

That doesn’t settle the legal side entirely. In some countries recordings for quality improvement have some protection by law, but that differs, and it isn’t clear whether they could be used as evidence in court. Until your legal department has said otherwise, you’d better assume that a recording can be asked for. It’s something to ask before the first recording.

In practice error is a smaller part of it than you might expect. Of the 120 points that Leiden noted in nine months, 84 were about colleagues doing the same thing in different ways.`,
    open: 'Whether a recording can be used in court where you work, and how it went when there really was a serious incident on one.',
    from: ['den Boer 2018', 'Toolbox 3.2', 'Paper 4', 'FAQ', 'Toolbox 1.1'],
  },
  'being-recorded': {
    title: 'Being recorded yourself',
    text: `In Leiden, a recording in which you can be recognised isn’t made or shown without you agreeing to it. You can still say no when you’ve seen it, and then it isn’t used, even when the others in it have no objection.

Several of the staff there had been nervous beforehand, but in the interviews all of them said that they forgot about the camera once they were working. During the session they were mainly there to explain what the camera hadn’t caught. What they took away from it was often something practical, such as a habit they hadn’t been aware of, or a colleague asking about a technique they used.

Nurses in particular said that it helped to have attended a few sessions before being recorded themselves. If there aren’t any where you work yet, [the film](/questions/a-session) gives an idea.

It’s different for recordings that only show hands. In Leiden those are made at nearly every stabilisation at birth and become part of the medical record. Staff know about them and can object, but they aren’t asked each time.

Wherever you work, it’s reasonable to want it on paper that recordings aren’t used to assess you. There’s [an agreement](/sheets/agreement) you could ask for.`,
    open: 'Whether everybody who agreed also felt free to refuse, which the researchers in Leiden wonder about themselves.',
    from: ['Paper 2', 'Paper 4', 'Toolbox 10', 'units'],
  },
  'what-is-recorded': {
    title: 'What do you record?',
    text: `In Leiden it’s stabilisation at birth, intubation and surfactant administration, and sterile line insertions, which all happen often enough to see how different people go about them. For a first recording, something routine is probably easiest, with a phone that belongs to the ward, on a stand and with its notifications off.

What you get to see depends a lot on where the camera is. From above you can follow how the team works together, whereas a head-mounted camera mostly shows what one person’s hands are doing. More angles show more, but they also have to be set up, and there’s rarely time for that.

Sound is worth the trouble, even though it makes people easier to recognise. A lot of what you’d want to discuss is in how people talk to each other.

Recordings are often missing because nobody remembered to start one, there was no time, or people weren’t used to the equipment. Leiden mentions it at the morning handover, and it helps if the equipment only has to be switched on.`,
    open: 'An easy way to combine the picture with the monitor’s data without special software.',
    from: ['Paper 4', 'Paper 2', 'Toolbox 6', 'Toolbox 8.2', 'units'],
  },
  'the-first-look': {
    title: 'Who sees it first?',
    text: `In Leiden, the people who are in it. They go through the recording with the chair before anybody else sees it, which gives them the chance to explain what the camera missed and to think about what they’d like to ask the group. After that they decide whether it can be shown.

It does take time: preparing a session costs the chair two to three hours, with this included, and on a busy unit it would be tempting to skip. The staff who were interviewed valued it, though, and you can see why if the alternative is watching yourself for the first time in front of a full room.

Elsewhere it’s arranged more loosely. In one of the hospitals in Philadelphia staff can open the recordings and look at them on their own, and in Melbourne somebody who led a resuscitation can go through it [with a senior doctor](/questions/other-uses) first.`,
    open: 'How much time it takes the people in the recording.',
    from: ['Paper 2', 'Paper 4', 'Weimar 2025', 'Toolbox 10'],
    sheets: ['first-look'],
  },
  'the-room': {
    title: 'Who is in the room?',
    text: `In Leiden, everybody who provides hands-on care, so doctors and nurses together. It wasn’t always like that. Around 2018 there would be some fourteen doctors and a single nurse, and it only became more even after nurses had been invited explicitly, and the session was held in the afternoon at a time when both could come. People there say that this is a large part of what makes it worthwhile, because although they work at the same bedside, they seldom get to hear each other’s reasoning.

One of them chairs, and opens with a few ground rules: be specific, describe rather than judge, and talk about what was done instead of who did it. The rules matter most when somebody is worried, as in the exchange from the film below. It’s about a procedure by Ruben, one of their colleagues. The senior nurse is asked to put it differently, and ends up with the same concern in a form that Ruben can answer.

Nearly everybody who filled in the questionnaire felt safe enough to speak. When people held back it was mostly because they felt inexperienced, and joining online didn’t make it any easier. It needs [attention for as long as you go on](/questions/to-keep-going).`,
    open: 'Whether mixed sessions work better than separate ones, which nobody has compared as far as we know.',
    from: ['Paper 4', 'Paper 2', 'Paper 3', 'film', 'units'],
    sheets: ['chair', 'afterwards'],
  },
  'the-staffs-say': {
    title: 'Is your team all right with it?',
    text: `In Leiden most people were, especially once they had seen a session or two. Some had been nervous about the camera, or concerned that everything had to be perfect, and consultants were somewhat hesitant to record trainees.

How staff are asked differs, from three times in Leiden to being informed in one of the hospitals in Philadelphia. When only hands are recorded, staff in Leiden are informed as well, and can object.

Nobody in Leiden refused to have their recording shown, though the researchers point out that some may have felt obliged. It’s also worth knowing that 45 of the 125 staff weren’t recorded in those nine months. In the interviews people mentioned lack of time, forgetting about it and unfamiliar equipment, but it isn’t clear whether that holds for those 45.

There is [a separate page](/questions/being-recorded) for colleagues who have been asked themselves, and [an agreement](/sheets/agreement) to put on paper what recordings won’t be used for.`,
    open: 'Whether people feel free to say no, and how this goes in a neonatal unit that has never been recorded.',
    from: ['Paper 2', 'Paper 4', 'Paper 1', 'Toolbox 3.1', 'Toolbox 5.3', 'units'],
    sheets: ['agreement'],
  },
  'the-familys-say': {
    title: 'Is the family all right with it?',
    text: `This depends very much on the hospital and the country. As a rule none of the four asks parents separately for each recording that is made to improve care. How it’s arranged instead differs: a form for opting out, consent on admission, a waiver, or asking only when family can be seen in it.

The rules usually become stricter once people can be recognised, or when a recording is going to be used for research or for teaching elsewhere. Your privacy officer will know what applies. It helps to have this arranged beforehand, because in an acute situation there’s hardly ever time to ask. There are [a few sentences](/sheets/parents) you could use at the bedside.`,
    open: 'How this works when the patient is an adult who can speak for themselves.',
    from: ['units', 'Toolbox 3.1', 'FAQ'],
    sheets: ['parents'],
  },
  'kept-for': {
    title: 'How long do you keep it?',
    text: `That differs a lot between the units, from until it has been used in a session to seven years. Much of it follows from whether people can be recognised, and whether the recording is considered part of the medical record, so it’s useful to have decided on that before you begin. Staff will probably want to know as well.

Wherever you keep them, it’s best to use the hospital’s own systems and avoid USB sticks.`,
    open: 'How long Vienna keeps its recordings.',
    from: ['units', 'Toolbox 3.2', 'Toolbox 9'],
  },
  'the-family-sees-it': {
    title: 'Can the family see it too?',
    text: `In Leiden and Vienna they can. Melbourne and one of the hospitals in Philadelphia don’t show recordings to parents.

If you’re concerned that it might lead to complaints, parents in Leiden who had watched a recording said that they appreciated it, and that it made them less likely to hold staff responsible if something had gone wrong. It’s no way to prevent a complaint, though, and somebody who has one should hear where to go with it.

The team has learned from it too. After parents had told them what they had needed during those minutes, later recordings showed more attention for them.`,
    open: 'What parents outside Leiden think of it, and what the other hospital in Philadelphia does.',
    from: ['den Boer 2021', 'Toolbox 3.1', 'Paper 3', 'Paper 2', 'units'],
  },
  'what-changed': {
    title: 'What changed because of it?',
    text: `Mostly small things, and a few that took months. Leiden wrote down what came up in the sessions, and after nine months that was 120 points. Seven in ten were colleagues doing the same thing in different ways, and those went round as tips. The rest led to training, a change in a protocol or equipment, or a question for an expert.

Not everything held the first time. Twenty-five points came back on a later recording and needed another round, as with the gloves further down this page. [Watching together with Vienna](/questions/two-units) led to a few more changes, in both units.`,
    open: 'Whether the changes made a difference to the babies.',
    from: ['Paper 3', 'Paper 6', 'units'],
  },
  'like-ours': {
    title: 'How the four compare',
    text: `They have each arranged it differently, although all four are academic centres, so we can’t say much about how this would work in a smaller hospital.

[Melbourne](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia) works with a single action camera. Over four and a half years they recorded 108 resuscitations and formally reviewed 37 of them, mostly with junior doctors, and used the highlights for a 45-minute film that is now part of their resuscitation training.

In [Leiden](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-leiden-the-netherlands), doctors and nurses review their daily work together, with recordings in which people can be seen and heard. Because of that a lot of attention goes into consent and preparation. Most of the studies on this site come from there, so it’s also the easiest one to read up on.

[Philadelphia](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa) is really two hospitals. Both have cameras in their resuscitation rooms, include it in the consent on admission, and delete recordings after a fixed number of days, so more of it has been arranged by the hospital itself.

[Vienna](/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria) records the widest range of procedures, from respiratory support to lumbar punctures and surgery, partly with eye-tracking glasses.

If you’d like to ask one of them, there’s a contact on each of their pages.`,
    open: 'How a small hospital holds sessions for its own staff.',
    from: ['units', 'Paper 4'],
  },
  'how-to-begin': {
    title: 'How do we start?',
    text: `It’s easiest with a few people from different professions who don’t mind being recorded first. Take a routine procedure and a phone that belongs to the ward, and watch it afterwards with the people who were there, preferably starting with what went well.

Before that, the rest of the team will want to know what it’s for, who gets to see it and [how long it’s kept](/questions/kept-for), and you’ll probably have to explain it more than once. Management, legal and IT need to be involved early on. There’s [a proposal](/sheets/proposal) that you can adapt, and it’s useful to ask IT how a recording gets from the phone to a protected folder, so that it doesn’t stay on the phone.

Below we go through it one step at a time. You don’t have to call it Neoflix, by the way. Leiden picked that name because it sounded positive.`,
    open: 'What to do if you’re the only one who wants it.',
    from: ['Toolbox 2.1', 'Quick-start', 'Paper 2'],
    sheets: ['overview', 'proposal'],
  },
  'to-keep-going': {
    title: 'How do you keep it going?',
    text: `Not much is known about why it lasts in one unit and not in another. Trauma centres that had stopped mentioned too little support from the staff and too few people to run it, but centres that carried on were short of people as well. So we can only offer what the four do, and mostly what Leiden does.

There it doesn’t depend on one person. Several doctors and nurses can chair, a small group keeps an eye on how the sessions are going, and everybody hears what came of them.

It has also grown gradually, from three procedures to nine in about two years. The advice from there is to let colleagues set the pace, because once it feels imposed they’re less likely to come up with ideas of their own.

What needs attention again after a while is whether people still feel safe. According to one of the consultants in Leiden that even matters more once everybody is used to it, and there are always new colleagues who weren’t there at the beginning.`,
    open: 'What makes a neonatal unit stop, and how it goes in Leiden without a researcher who organises it.',
    from: ['FAQ', 'Paper 2', 'Paper 4', 'Ellis 1999', 'Toolbox 17'],
  },
  'other-uses': {
    title: 'What else can you use it for?',
    text: `For teaching mostly, and now and then a recording is the beginning of a study.

Melbourne has gone furthest with teaching. Highlights of their recordings are part of the hospital’s own resuscitation training, and most of their sessions are for junior doctors. In Leiden, examples of clear communication went into the newborn life support course.

A recording that was made to improve care can’t simply be used for something else, though. When it leaves your own unit, or is going to be used for research, [families](/questions/the-familys-say) and staff usually have to be asked again, although the units differ in this. So it helps to think about this before you delete everything.`,
    open: 'Whether babies are better off when staff have been taught with recordings.',
    from: ['units', 'Paper 3', 'Paper 5', 'Toolbox 14', 'Toolbox 15'],
  },
  'two-units': {
    title: 'Can two units watch together?',
    text: `Leiden and Vienna have done it five times, in online sessions of half an hour to an hour. Each time they picked one procedure, compared their guidelines beforehand, and then watched a recording from either side.

What they saw went beyond what was in the guidelines, for instance in how much attention there was for a baby’s comfort. They noted nineteen relevant differences, of which seven led to a change or a new insight. In the other cases both kept doing what they did.

The recordings were anonymised and only shared on screen, so they never left the hospital. It did take a fair amount of organising, and both units already had years of experience with their own sessions, so it’s probably something for later.`,
    open: 'Whether the changes lasted, and whether it works for units with less experience.',
    from: ['Paper 6'],
  },
  elsewhere: {
    title: 'Outside neonatology',
    text: `We can only speak from experience about neonatal units, since that’s what all four of them are. Recording and review has been studied in other places as well, including trauma, obstetrics, paediatrics and resuscitation teams, and some of that work goes back to the 1960s.

Much of what you’ll find here is about working with colleagues, such as [asking for their consent](/questions/the-staffs-say), [watching it with them first](/questions/the-first-look) and [discussing each other’s work](/questions/the-room), and we’d expect that to be much the same elsewhere. There’s [a trauma team that was asked about it](/questions/the-staffs-say) before and after they began. Consent from patients is likely to be different, because yours can often speak for themselves.

If you try it in your own field, we’d be interested to hear how it went.`,
    open: 'How it goes in a unit outside neonatal care that has begun with these pages.',
    from: ['Paper 1', 'Toolbox 1.3'],
  },
};

/** Where they can be read, as far as travelling/places.js (SOURCES) doesn't say so already. */
export const LINKS = {
  units: '/toolbox/level-1-fundamentals/4.-learning-from-success-stories', FAQ: '/toolbox/welcome/quick-start/faqs', 'Quick-start': '/toolbox/welcome/quick-start',
  'Paper 5': '/publications/driving-research',
  'Root 2019': 'https://doi.org/10.3389/fped.2019.00294',
  'den Boer 2018': 'https://doi.org/10.1136/archdischild-2017-314191', 'den Boer 2021': 'https://doi.org/10.1136/archdischild-2020-320059',
  'Weimar 2025': 'https://doi.org/10.1038/s41390-024-03602-9', 'Ni 2025': 'https://asmr.org.au/wp-content/uploads/2025/07/ASMR_VIC-ASM_31072025.pdf',
  'Robbrecht 2025': 'https://doi.org/10.1186/s12909-024-06515-7', 'Rolston 2020': 'https://doi.org/10.1161/JAHA.119.014420', 'Murray 2025': 'https://doi.org/10.1136/tsaco-2024-001621', 'Hill 2025': 'https://doi.org/10.1038/s41372-025-02240-1',
  'Holm-Hansen 2022': 'https://doi.org/10.1136/bmjopen-2021-060642', 'Dainty 2021': 'https://doi.org/10.1002/aet2.10714',
  'Skåre 2018': 'https://doi.org/10.1016/j.resuscitation.2018.07.013', 'Nadler 2011': 'https://doi.org/10.1136/bmjqs.2010.043547', 'Scherer 2003': 'https://doi.org/10.1016/S0002-9610(03)00062-X', 'Raphael 2019': 'https://doi.org/10.1016/j.gie.2019.04.237', 'Brooks 2021': 'https://doi.org/10.1111/ijcp.14525',
  'Hill 2026': 'https://doi.org/10.1038/s41372-026-02733-7', 'Ellis 1999': 'https://doi.org/10.1016/s0736-4679(99)00048-7', 'Succar 2024': 'https://doi.org/10.1097/ta.0000000000004408',
  'Hor 2014': 'https://doi.org/10.1136/bmjqs-2014-002835', 'Wyer 2024': 'https://doi.org/10.1089/hs.2023.0165', 'Wyer 2021': 'https://doi.org/10.1136/bmjopen-2021-052985',
  film: 'https://player.vimeo.com/video/1031329353?h=055dbf5101&dnt=1',
  'Toolbox 1.1': '/toolbox/level-1-fundamentals/1.-preproduction/1.1-beyond-the-procedure',
  'Toolbox 1.3': '/toolbox/level-1-fundamentals/1.-preproduction/1.3-history-of-videorecording-in-healthcare',
  'Toolbox 1.4': '/toolbox/level-1-fundamentals/1.-preproduction/1.4-unburdening-the-process',
  'Toolbox 2.1': '/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.1-pioneer-team',
  'Toolbox 5.1': '/toolbox/level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent',
  'Toolbox 5.3': '/toolbox/level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations',
  'Toolbox 3.3': '/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.3-small',
  'Toolbox 7.2': '/toolbox/level-2-in-action/7.-creating-footage/7.2-clear-audio',
  'Toolbox 8.1': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.1-positioning',
  'Toolbox 8.3': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.3-during-recording',
  'Toolbox 8.2': '/toolbox/level-2-in-action/8.-recording-during-the-intervention/8.2-settings',
  'Toolbox 11.3': '/toolbox/level-2-in-action/11.-lets-neoflix/11.3-tasks-of-the-chair',
  'Toolbox 13': '/toolbox/level-2-in-action/13.1-the-neoflix-approach',
  'Toolbox 13.1': '/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.1-protocol-or-equipment-adjustment',
  'Toolbox 13.2': '/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.2-input-for-research',
  'Toolbox 13.4': '/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.4-development-of-training-programs-or-educational-material',
  'Toolbox 14': '/toolbox/level-2-in-action/14.-education-and-training',
  'Toolbox 15': '/toolbox/level-2-in-action/15.-recordings-for-research',
  'Toolbox 16': '/toolbox/level-2-in-action/16.-tool-for-implementing-new-practices',
  'Toolbox 17': '/toolbox/level-3-growth/17.-continuous-improvement',
  'Toolbox 1.2': '/toolbox/level-1-fundamentals/1.-preproduction/1.2-use-cases',
  'Toolbox 2.2': '/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.2-gaining-team-buy-in',
  'Toolbox 18': '/toolbox/level-3-growth/18.-expanding-your-video-program',
  'Toolbox 9': '/toolbox/level-2-in-action/9.-after-the-intervention',
};

/** What each of `from` is called: what it is, since a number says nothing to a visitor (and the toolbox has none any more, on the Studio's branch). */
export const NAMES = {
  'Paper 1': 'Review of the literature (2022)', 'Paper 2': 'What staff make of it, interviews (2024)', 'Paper 3': 'Record, reflect and refine (2024)',
  'Paper 4': 'The guideline (2024)', 'Paper 5': 'The vocal cords (2024)', 'Paper 6': 'Leiden and Vienna together (2026)',
  'Root 2019': 'Guideline and documentation, Root (2019)',
  'den Boer 2018': 'Ethical dilemmas, den Boer (2018)', 'den Boer 2021': 'Reviewing with parents, den Boer (2021)',
  'Weimar 2025': 'What staff in Melbourne make of it, Weimar (2025)', 'Ni 2025': 'One-to-one coaching in Melbourne, Ni (2025, conference abstract)',
  'Robbrecht 2025': 'Review of video for doctors in training, Robbrecht (2025)', 'Rolston 2020': 'Cardiac arrest in the emergency department, Rolston (2020)', 'Murray 2025': 'A trauma team before and after, Murray (2025)', 'Hill 2025': 'Intubation attempts on video, Hill (2025)',
  'Holm-Hansen 2022': 'Recording in a district hospital, Holm-Hansen (2022)', 'Dainty 2021': 'What staff thought beforehand, Dainty (2021)',
  'Skåre 2018': 'Newborns in Norway, Skåre (2018)', 'Nadler 2011': 'Teamwork at resuscitations, Nadler (2011)', 'Scherer 2003': 'Trauma teams, Scherer (2003)', 'Raphael 2019': 'The time-out in endoscopy, Raphael (2019)', 'Brooks 2021': 'Cardiac arrest, Brooks (2021)',
  'Hill 2026': 'Survey of units in the United States, Hill (2026)', 'Ellis 1999': 'Survey of trauma centres, Ellis (1999)', 'Succar 2024': 'Trauma video review and the law, Succar (2024)',
  'Hor 2014': 'An open ward in Sydney, Hor (2014)', 'Wyer 2024': 'A protocol acted out, Wyer (2024)', 'Wyer 2021': 'Protective clothing, Wyer (2021)',
  units: 'The units’ own pages', film: 'The session film', FAQ: 'Toolbox: frequently asked questions', 'Quick-start': 'Toolbox: quick start',
  'Toolbox 1.1': 'Toolbox: beyond the procedure', 'Toolbox 1.3': 'Toolbox: the history of recording', 'Toolbox 1.4': 'Toolbox: the studies', 'Toolbox 2.1': 'Toolbox: a pioneer team', 'Toolbox 2.3': 'Toolbox: resources and a sample protocol',
  'Toolbox 3.1': 'Toolbox: making it safe', 'Toolbox 3.2': 'Toolbox: keeping it simple', 'Toolbox 3.3': 'Toolbox: starting small', 'Toolbox 5.1': 'Toolbox: asking for consent', 'Toolbox 5.3': 'Toolbox: privacy', 'Toolbox 6': 'Toolbox: recording equipment', 'Toolbox 7.2': 'Toolbox: clear audio', 'Toolbox 8.1': 'Toolbox: where the camera goes', 'Toolbox 8.2': 'Toolbox: camera settings', 'Toolbox 8.3': 'Toolbox: during the recording', 'Toolbox 9': 'Toolbox: after the recording',
  'Toolbox 13': 'Toolbox: what to do with a point', 'Toolbox 13.1': 'Toolbox: the example of the gloves', 'Toolbox 13.3': 'Toolbox: learning from variety', 'Toolbox 13.2': 'Toolbox: a question for research', 'Toolbox 13.4': 'Toolbox: training that came out of it',
  'Toolbox 14': 'Toolbox: education and training', 'Toolbox 15': 'Toolbox: recordings for research', 'Toolbox 16': 'Toolbox: introducing something new', 'Toolbox 17': 'Toolbox: going on improving', 'Toolbox 1.2': 'Toolbox: examples of use', 'Toolbox 2.2': 'Toolbox: bringing the team along',
  'Toolbox 18': 'Toolbox: together with another unit', 'Toolbox 10': 'Toolbox: watching it first', 'Toolbox 11.3': 'Toolbox: tasks of the chair',
};
