/**
 * places.js — the world the travelling interface moves through: a grid
 * of places, one per question per unit.
 *
 * Node-safe (plain data, no Vite-only imports), so a build script can
 * read it too.
 *
 * WHOSE WORDS THESE ARE
 * - `h` (the answer in a few words) and `b` (one to three sentences) were
 *   paraphrased by Claude, as the unit itself would say it ("we"; the question says "you"),
 *   from its own page in
 *   docs-content/level-1-fundamentals/4.-learning-from-success-stories/
 *   (`page` in UNITS). An answer that comes from elsewhere says so in
 *   `from`: names in SOURCES, with "own" for the unit's page when that
 *   holds a part of it. They are NOT the researcher's wording, and the
 *   panel says so for each, with the way to the source. Keep that label, or
 *   replace them with the pages' own sentences, before this is shown as
 *   anything but a design study.
 * - `film.line` is the session film's own subtitle, verbatim
 *   (system/content/session-film.js). `film.frame` names a still in
 *   public/videos/session/<frame>.webp.
 *
 * - `parts` (optional) is `b` again, cut where the answer itself has
 *   parts: things that stand side by side. `all` is what holds for every
 *   part. The place you are on shows them as one surface that comes
 *   apart along its seams when you stay (see README, "Seams"). Same
 *   sentences as `b`, no new facts; keep the two in step.
 *
 * A `null` cell is a unit whose page does not say. It is still a place: it can
 * be travelled to, and says so without blame (`answerOf`).
 *
 * `film`  = a moment with a line from the subtitles. `face` is where in
 *           the still the one who says it is (0-1), `wide` how wide the
 *           still is laid, so that the face is in the part of the card
 *           that shows. The quote must never stand by somebody else.
 * `under` = where one can read more about the question (not what an answer rests on: that is `from`), as [source, what it is]. What it is, is what one reads and clicks; the number only says where it stands.
 *           Since 2026-12-29 only on the map (a browser without WebGL). In the film it is `parts`: two parts of our own pages, as [page, the part's name there, how it is
 *           said in the film]; they open under the film. smoke-check.mjs fails when a part is not there under that name.
 * `question` stands over every answer to it, so an answer (`h`) may be as short as somebody says it: "No, not here."
 *           (Until 2026-12-26 there was a line of ours over it, `lead`: "There's one more audience.")
 * `edge`  = what nobody has said. Not shown since 2026-12-23 (the owner: "like a riddle or
 *           an accusation"); kept for whoever looks for what is still to be found out.
 * `pages` = ids in TOOLBOX_TREE where the published toolbox holds
 *           pieces of the answer (the "As published" view).
 *
 * The full list the eight questions were picked from (twenty-four, with
 * the toolbox pages each draws on) is in travelling/README.md.
 */

/**
 * THE STORY: why anyone would want this at all, as the first stretch of
 * the path. Four stations on the map, one sentence each, walked like
 * every other station (the owner, 2026-12: a separate intro is a
 * cop-out; "it must begin with walking a path at once, so the visitor
 * gets used to that"). The last one leads into the first question.
 *
 * It is said to the one who is good at the work. The owner: the visitor
 * is not someone who already wants to share; arguing from there is
 * arguing past the sale. He has to see that what he does stays out of
 * sight of the people who learn from him, that it is in his black box,
 * and that he gains from opening it.
 *
 * And (2026-12-22): the one who is good at it keeps it to themselves,
 * not because they are selfish but because they lack the means to share
 * it. It all happens inside their head. They will often wish for
 * telepathy; that doesn't exist (yet), "but the next best thing is rather
 * simple. Show what you see and explain what you do." (Said as giving,
 * not as reading: "if only they could read your mind" had, the owner,
 * 2026-12-23, "a creepy interpretation".)
 *
 * IT IS A CONVERSATION (the owner, 2026-12-30: "Dark text makes claims, lighter blue texts asks clarifying questions that the dark text then
 * clarifies in the next slide"; and then "The second voice shouldn't just ask questions, it should have its own conclusions"). `h` is the dark voice: a
 * colleague who has done it, calm, to "you". `turn` is the blue one: somebody busy and a little hesitant who thinks along. It draws its own conclusion from what
 * was just said, has a doubt, or asks when there really is something to ask; never in the first person (the owner: "I don't think the second voice should
 * be first person"): no "I", no "we". The next `h` goes into that, so neither can be changed without a look at its neighbour. `alone` is the dark line where
 * nobody has just said anything: in the contents, and over the film beside a text (`aloneOf`).
 * The eight questions go on in the same two colours: blue asks, dark answers. The phone has it in beats (phone.js).
 *
 * These are Claude's words after the owner's outline, NOT the
 * researcher's.
 * `on` is the button: what you do next, in your own story (never a bare "On": beside a pause button that is a switch).
 * `mark` is the word that stands huge and faint behind it. The film
 * beside it (film/DIRECTION.md) shows who stands there and what the box
 * turns out to hold; `parts` names it: every practical
 * intervention, also how you are with a patient (the units' own
 * emphasis, as the owner reports it). `proof` names the place whose
 * film moment is shown as the evidence; its line is the film's own
 * subtitle (`film`: the moment itself, when no answer has it).
 *
 * The camera is not found, it is offered (2026-12-22): "the character that
 * can't see the operation at the start is the one who offers it. Now
 * there's an actual character development arc for the extra at the start."
 * So the pale one behind that back (`moment`) has the idea (`offer`), and
 * sets the phone upright at the end (`yours`).
 *
 * From the desk on it follows the owner's outline of 2026-12-22: first you
 * watch it yourself, then one colleague says whether it can be followed,
 * then a time has to be found ("he doesn't have a group of fans waiting
 * with bated breath"), then the table, where everyone asks and "finally
 * aligns"; and then what came of it is packed up for other groups, the
 * community and documentation, and then come those who already do it
 * (`units`: four of them, each in its own way, and that leads into the eight). The eight go from doing it to what it
 * takes: what you record, who sees it first, who is there; then the others who are in it, as one chapter (`CHAPTER`:
 * your team, the family, looking after it, and last the parents who get to see it); then what came of it. (The owner, 2026-12-23:
 * "Privacy before recording techniques is a bit awkward in the narrative order. Privacy
 * is a formality and multi-view recording is a practicality.") In
 * between, what the LUMC and the researcher want said: surgery is only the
 * example, it is about every kind of care (`wider`). And whoever began by
 * keeping it all in their head ends up teaching others how to get it out
 * (`teach`; the owner: "a meta joke/lesson … that's when the whole thing
 * starts again"). How a session is run is not told here: "that isn't
 * fun" (the questions have it).
 *
 * The last one (`closes`) is not on the way in but at the other end:
 * one step past the last question. It answers the first sentence (what
 * is in your head) with something to do. What it says to do is the
 * toolbox's own Quick-start (a familiar routine procedure, a phone,
 * watching it with those involved, privacy and support arranged
 * first), and `leads` is the page it goes on to.
 */
/** Under the name, at the first place: what this is, for whoever comes in without knowing. */
export const WHAT = ['Looking back at recordings of your own work.', 'From the neonatal unit in Leiden.'];

export const STORY = [
  { id: "moment", tag: "In your head", mark: "You", h: "The best of what you know happens in your head.", turn: "So nobody else ever sees it." },
  {
    id: "beside",
    tag: "Beside you",
    mark: "They",
    h: "You can explain it. But in words it gets blurry.",
    turn: "Then it has to be shown.",
    alone: "In words it gets blurry.",
    on: "Find a way",
  },
  {
    id: "offer",
    tag: "An idea",
    mark: "Here",
    h: "One of them has an idea.",
    turn: "A camera, then.",
    on: "Put it on",
  },
  {
    id: "rounds",
    tag: "A camera on",
    mark: "See",
    h: "It sees what you see.",
    turn: "But not the thinking behind it.",
    on: "Take a door",
  },
  {
    id: "film",
    tag: "On film",
    mark: "Film",
    h: "You say that part out loud.",
    turn: "It takes some nerve to show that.",
    alone: "Say out loud what you’re thinking.",
    parts: ["Your hands.", "Your words.", "Your way with a patient."],
    on: "Take it to your desk",
  },
  {
    id: "desk",
    tag: "Your desk",
    mark: "First",
    h: "You see it first.",
    turn: "What is there to look for?",
    on: "Take notes",
  },
  {
    id: "notes",
    tag: "Your notes",
    mark: "Why",
    h: "Write down what went well, and what didn’t.",
    turn: "Not all of that is for everyone.",
    on: "Show a colleague",
  },
  {
    id: "peer",
    tag: "One colleague",
    mark: "Two",
    h: "That’s up to you. Start with one colleague.",
    turn: "If they can’t follow it, others can’t either.",
    alone: "Start with one colleague.",
    proof: { q: 1, u: 0 },
    on: "Plan a session",
  },
  {
    id: "plan",
    tag: "On the calendar",
    mark: "When",
    h: "Once they follow it, show the whole team.",
    turn: "They’re never all free at once.",
    alone: "Show it to the whole team.",
    on: "Take it to the table",
  },
  {
    id: "together",
    tag: "Round the table",
    mark: "We",
    h: "It may take a while. Then you watch it together.",
    turn: "They see things you’ve stopped noticing.",
    alone: "Then you watch it together.",
    film: { frame: "bend", face: [0.35, 0.33], wide: 560, at: "4:32", who: "Colleague", line: "I noticed you used a curve, and it worked really well. Do you do that often?" },
    on: "Pack it up",
  },
  {
    id: "packet",
    tag: "Passed on",
    mark: "On",
    h: "Pack up what you learned, so others can use it too.",
    turn: "Does it work outside surgery?",
    parts: ["Other groups.", "The community.", "Documentation."],
    on: "Look further",
  },
  {
    id: "wider",
    tag: "Not only surgery",
    mark: "All",
    h: "Yes. Film anything you want to pass on.",
    turn: "That’s a lot for one person.",
    alone: "It works outside surgery too.",
    parts: ["At the bedside.", "Learning to walk again.", "Everyday care."],
    on: "Pass it on",
  },
  {
    id: "teach",
    tag: "Your turn to teach",
    mark: "Again",
    h: "At first. Then you show others how.",
    turn: "Easier said than done.",
    alone: "Then you show others how.",
    on: "Meet four units",
  },
  {
    id: "units",
    tag: "Four units",
    mark: "Four",
    h: "Four units do it already, each in its own way.",
    turn: "Then they’ll know what to watch out for.",
    parts: ["Leiden", "Vienna", "Philadelphia", "Melbourne"],
    on: "Ask them",
  },
  {
    id: "fork",
    forks: true, // (from here to any of the eight questions, and back to it when they have all been asked)
    tag: "Eight questions",
    mark: "Ask",
    h: "Ask them. Here are eight questions.",
    turn: "Which one first?",
  },
  {
    id: "yours",
    closes: true,
    tag: "Your unit",
    mark: "Now",
    h: "Start small. Then it’s in more heads than yours.",
    turn: "And the very first step?",
    parts: ["Agree on it first.", "A routine procedure.", "A phone will do."],
    leads: { to: "/questions/how-to-begin", label: "How to start, step by step" },
  },
];

export const UNITS = [
  { id: "L", slug: "leiden", name: "Leiden", where: "the Netherlands", page: "/sheets/leiden" },
  { id: "V", slug: "vienna", name: "Vienna", where: "Austria", page: "/sheets/vienna" },
  { id: "P", slug: "philadelphia", name: "Philadelphia", where: "USA", page: "/sheets/philadelphia" },
  { id: "M", slug: "melbourne", name: "Melbourne", where: "Australia", page: "/sheets/melbourne" },
];

export const QUESTIONS = [
  {
    slug: "what-is-recorded",
    short: "What is recorded",
    question: "What do you record?",
    cells: [
      {
        h: "We add the monitor.",
        b: "Hands, monitor, room and sound in one picture: what we did, and what it did for the baby. Or hands only: then nobody can be recognised. All of it stays on our own server.",
        parts: ["Hands, monitor, room and sound in one picture: what we did, and what it did for the baby.", "Or hands only: then nobody can be recognised. All of it stays on our own server."],
        from: ["own", "Paper 1"],
        // The owner's own thought, not Leiden's: it comes afterwards, and says so. (2026-12-24: "an afterthought in case people say 'wait a minute you're asking me to become a film director'".)
        aside: { ask: "Wait, do I have to become a film director?", says: "No. Trimming and blurring is simple. AI can help put it together, as long as it runs on a computer of your own.", to: "/questions/the-first-look", part: "Cutting and blurring", name: "Cutting and blurring" },
        film: { frame: "working", face: [0.46, 0.5], wide: 440, at: "0:05", who: "Ruben", line: "Yes, it’s working." },
      },
      {
        h: "Ours is a long list.",
        b: "We film delivery-room care, breathing support, lines, punctures and surgery. With fixed cameras and glasses, faces and sound.",
      },
      {
        h: "The bed, from above.",
        b: "We have a bird’s-eye view of the resuscitation bed, a wide angle and the monitor, with sound. At our University hospital we also use mobile and eye-tracking devices on the unit.",
      },
      {
        h: "One camera, on magnets.",
        b: "We fix a single action camera to the resuscitaire. Its wide lens also takes in the monitor. It does overheat.",
      },
    ],
    under: [["Paper 1", "Narrative review"], ["Toolbox 6", "Recording equipment"]],
    parts: [["what-is-recorded", "The equipment", "What it takes"], ["what-is-recorded", "What gets missed", "What gets missed"]],
    edge: "Outside a neonatal unit. No one has described theirs.",
    pages: ["w-quick", "c3.3", "c5.2", "c6", "u-P", "u-V", "u-M", "u-L"],
  },
  {
    slug: "the-first-look",
    short: "The first look",
    question: "Who sees it first?",
    cells: [
      {
        h: "The people in it.",
        from: ["Toolbox 10"],
        b: "They watch it with the session’s chair before anyone else does, and decide whether it goes to a session.", // (the chair, not a coordinator: papers 2 to 4; paper 4, figure 2)
        film: { frame: "first", face: [0.63, 0.36], wide: 540, at: "0:57", who: "Colleague", line: "I’m curious. What do you remember about the procedure?" },
      },
      // (Until 2026-12-30: "Their answer isn’t here yet", while the page under it does say what is known. Ours, not theirs: hence no "we".)
      { h: "They don’t say who sees it first.", b: "Staff see the recordings during a review. Whether the people in them get to see them before that isn’t described.", open: true },
      {
        h: "Whoever wants to.",
        b: "At our University hospital, staff can watch the recordings by themselves, or come to a session.",
      },
      {
        h: "One to one.",
        b: "By early 2024 we’d held ten private coaching sessions. That year we were studying what they bring.",
      },
    ],
    under: [["Toolbox 10.1", "Seven questions to ask"], ["Paper 4", "The guideline"]],
    parts: [["the-first-look", "Which recording to show", "Which one to show"], ["the-first-look", "From the recording to the session", "From recording to session"]],
    edge: "Whether people do anything differently after coaching.",
    pages: ["c10", "c10.1", "u-P", "u-M"],
  },
  {
    slug: "the-room",
    short: "The room",
    question: "Who is in the room?",
    cells: [
      {
        h: "Doctors and nurses, together.",
        from: ["own", "Paper 4"],
        b: "We take thirty minutes every other week, on an afternoon when nurses and doctors can both come. There are about seventeen of us, the recorded staff among them.",
        film: { frame: "rules", face: [0.17, 0.36], wide: 660, at: "1:54", who: "Facilitator", line: "Keep them specific and to the point. Try to describe the situation clearly, and avoid making judgments." },
      },
      {
        h: "Everyone who gives care.",
        b: "We review with staff of all disciplines.",
      },
      {
        h: "Our fellows run it.",
        b: "Six times a year, at our University hospital, they lead a review for the whole unit.",
      },
      {
        h: "Doctors and nurses, apart.",
        b: "We hold sessions for junior doctors and for nurses separately. A few are mixed.",
        parts: ["Sessions for junior doctors.", "Sessions for nurses."],
        all: "We hold them separately. A few are mixed.",
      },
    ],
    under: [["Paper 4", "The guideline"], ["Toolbox 11.1", "Running a session"]],
    parts: [["the-room", "When somebody is worried", "When somebody is worried"], ["a-session", "Half an hour, from beginning to end", "A session, minute by minute"]],
    edge: "Together or apart. No one has compared.",
    pages: ["c2.3", "c11.1", "w-faq", "u-P", "u-V", "u-M", "u-L"],
  },
  {
    slug: "the-staffs-say",
    short: "Your team",
    question: "Is your team all right with it?",
    cells: [
      {
        h: "Three opportunities to opt out.",
        brief: "Three times to opt out.",
        b: "Before recording, after it, and before a session, when we can be recognised in it. Hands only is standard care; there we can say no too. A yes can be taken back later.",
        parts: ["Before recording.", "After it.", "Before a session."],
        all: "When we can be recognised in it. Hands only is standard care; there we can say no too. A yes can be taken back later.",
        from: ["own", "Toolbox 3.1"],
      },
      {
        h: "We ask, they say so.",
        b: "The staff involved give us their consent out loud.",
      },
      {
        h: "We let them know.",
        b: "At our University hospital, staff don’t have to agree to being recorded, or to the review. To teach with the video outside the unit, we do ask.",
      },
      {
        h: "First a word, then a firm yes.",
        b: "We get a verbal yes before filming and a firmer one before review. Our sign-in sheet doubles as agreement to the session’s rules.",
        parts: ["A verbal yes before filming.", "A firmer one before review."],
        all: "Our sign-in sheet doubles as agreement to the session’s rules.",
      },
    ],
    under: [["Paper 2", "What staff make of it"], ["Paper 4", "The guideline"]],
    parts: [["the-staffs-say", "What people were hesitant about", "What makes people hesitate"], ["the-staffs-say", "If somebody says no", "If somebody says no"]],
    edge: "Whether three opportunities to opt out are what fills the room.",
    pages: ["c2.3", "c3.1", "c5", "c5.1", "c5.3", "w-faq", "u-P", "u-V", "u-M", "u-L"],
  },
  {
    slug: "the-familys-say",
    short: "The family",
    question: "Is the family all right with it?",
    cells: [
      {
        h: "If we can see them, we ask.",
        b: "We record to improve care, so we don’t ask for consent beforehand. Can we see family in it? Then we ask them before anyone reviews it.",
      },
      {
        h: "They can say no.",
        b: "We don’t ask parents, but we do give them a questionnaire. With that they can opt out.",
      },
      {
        h: "They agree when they come in.",
        b: "It’s part of the consent on admission, and they can opt out. To use a video after 28 or 45 days, we ask them again.",
      },
      {
        h: "To teach, we don’t have to ask.",
        b: "We’ve had a waiver for teaching and quality since 2019. To show one at a conference, we do ask. For research we go back to the ethics committee.",
      },
    ],
    under: [["Toolbox 3.1", "Making it safe"], ["FAQ", "No time to ask?"]],
    parts: [["the-familys-say", "What a family will want to know", "What a family will ask"], ["the-familys-say", "What the units ask", "How the units ask"]],
    edge: "Where the patient is an adult, and awake.",
    pages: ["c3.1", "w-faq", "u-P", "u-V", "u-M", "u-L"],
  },
  {
    slug: "kept-for",
    short: "Keeping it",
    question: "How long do you keep it?",
    cells: [
      {
        h: "Until we’ve used it.",
        b: "We delete recordings with faces after use. Hands-only recordings stay in the medical record.",
        parts: ["We delete recordings with faces after use.", "Hands-only recordings stay in the medical record."],
      },
      {
        h: "On one locked computer.",
        b: "Names off, behind a password, and only our study team gets in. It isn’t part of the medical record. How long we keep it, our page doesn’t say.",
      },
      {
        h: "A month, or a little longer.",
        b: "One of our hospitals deletes it after 28 days and the other after 45, unless parents consent to longer.",
        parts: ["One of our hospitals deletes it after 28 days.", "The other after 45."],
        all: "Unless parents consent to longer.",
      },
      {
        h: "Seven years. The state says so.",
        b: "All that time we keep it under a project number.",
      },
    ],
    under: [["Toolbox 3.2", "Keeping it simple"], ["den Boer 2018", "Ethical dilemmas"]],
    parts: [["kept-for", "How long, where, and for whom", "How long, where, for whom"], ["kept-for", "To arrange with IT", "To arrange with IT"]],
    edge: "Whether a recording can be used in court.",
    pages: ["c3.2", "c9.1", "c9.3", "w-faq", "u-P", "u-M", "u-L"],
  },
  {
    slug: "the-family-sees-it",
    short: "The family sees it",
    question: "Can the family see it too?",
    cells: [
      {
        h: "Yes. They can even have a copy.",
        b: "Parents can watch the hands-only recording of their child’s first minutes and ask for a copy. What they tell us goes into our sessions.",
      },
      {
        h: "Yes, we watch it with them.",
        b: "We also use the recordings to go through with parents.",
      },
      {
        h: "No, not here.",
        b: "At our University hospital, we don’t show videos to parents. What our Children’s Hospital does, our page doesn’t say.",
      },
      {
        h: "No, not here.",
        b: "We don’t share recordings with parents.",
      },
    ],
    under: [["den Boer 2021", "Parents who watched"], ["Toolbox 13.3", "Parents’ view"]],
    parts: [["the-family-sees-it", "How it was for parents in Leiden", "How it was for parents"], ["the-family-sees-it", "To agree on before you offer it", "Before you offer it"]],
    edge: "What Vienna’s parents said.",
    pages: ["c3.1", "c13.3", "w-faq", "u-P", "u-V", "u-M", "u-L"],
  },
  {
    slug: "what-changed",
    short: "What changed",
    question: "What changed because of it?",
    cells: [
      {
        h: "We do three things differently.",
        brief: "We changed three things.",
        from: ["Paper 3"],
        b: "We moved the sterile gloves away from the sink. We gave intubation commands one meaning. We take a time-out before procedures. Later sessions showed us whether it held.",
        parts: ["We moved the gloves away from the sink.", "We gave commands one meaning.", "We take a time-out before procedures."],
        all: "Later sessions showed us whether it held.",
        film: { frame: "takeaway", face: [0.39, 0.22], wide: 660, at: "5:25", who: "Ruben", line: "For me the key takeaway is the catheter bend. I’ll definitely do that next time." },
      },
      {
        h: "We took three things home.",
        from: ["Paper 6"],
        b: "After five joint sessions: more CO₂ detectors at intubation, ultrasound training for line tips, an updated draping checklist.",
        parts: ["More CO₂ detectors at intubation.", "Ultrasound training for line tips.", "An updated draping checklist."],
        all: "After five joint sessions.",
      },
      {
        h: "It gets us talking.",
        b: "Doctors and nurses come to our review sessions in great numbers. And they get the conversation going between professions.",
      },
      {
        h: "Our recordings now teach a course.",
        brief: "Now they teach a course.",
        b: "We made a 45-minute film of highlights for the advanced newborn resuscitation training. In 16 training days, an estimated 380 people saw it.",
      },
    ],
    under: [["Paper 3", "Record, reflect, refine"], ["Paper 6", "Two units"]],
    parts: [["what-changed", "The gloves by the sink", "The gloves by the sink"], ["what-changed", "When once wasn’t enough", "When once wasn’t enough"]],
    edge: "Which way of doing it lasts.",
    pages: ["c12", "c13", "c13.3", "c18"],
  },
];

/**
 * One chapter of the eight: you are not the only one in it. Its places are a few steps
 * from each other (`near` in the scenes) and close together on the route. The owner, 2026-12-23: "It's one
 * chapter, scroll-ticks between each point are fine … but they should feel all nearby."
 */
export const CHAPTER = ["the-staffs-say", "the-familys-say", "kept-for", "the-family-sees-it"];

/** What is said at a place, also where a unit's page does not say. */
export function answerOf(q, u) {
  const { cells } = QUESTIONS[q];
  if (cells[u]) return cells[u];
  const told = UNITS.filter((_, i) => cells[i]).map((unit) => unit.name);
  return { h: "Their answer isn’t here yet.", b: `${told.slice(0, -1).join(", ")} and ${told.at(-1)} have told theirs.`, open: true };
}

// The published toolbox's own tree, as far as these questions touch it.
/**
 * Where each source named in `under` or `from` can be read: a page of this site
 * (`to`), or the publisher's when it is not one of ours (`doi`; both den
 * Boer papers are cited by the toolbox, at 3.2 and 3.1). The papers are
 * numbered in the order of /publications. smoke-check.mjs fails the
 * build when a page is not there.
 */
export const SOURCES = {
  "Paper 1": { to: "/publications/narrative-review", title: "Video recording emergency care and video-reflection to improve patient care" },
  "Paper 2": { to: "/publications/providers-perspective", title: "Using the providers’ perspective on video review of neonatal procedures to create a roadmap" },
  "Paper 3": { to: "/publications/record-reflect-refine", title: "Record, reflect and refine" },
  "Paper 4": { to: "/publications/practical-guidance", title: "Implementing and redefining video review of real-time neonatal procedures using action research" },
  "Paper 6": { to: "/publications/international-collaboration", title: "International Multicenter Video Review on Neonatal Procedures" },
  "Toolbox 2.3": { to: "/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks", title: "Resources" },
  "Toolbox 3.1": { to: "/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.1-safe", title: "Safe" },
  "Toolbox 3.2": { to: "/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.2-simple", title: "Simple" },
  "Toolbox 6": { to: "/toolbox/level-2-in-action/6.-recording-equipment", title: "Recording equipment" },
  "Toolbox 10": { to: "/toolbox/level-2-in-action/10.-previewing", title: "Previewing" },
  "Toolbox 10.1": { to: "/toolbox/level-2-in-action/10.-previewing/10.1-questions-to-ask-during-previewing", title: "Questions to ask during previewing" },
  "Toolbox 11.1": { to: "/toolbox/level-2-in-action/11.-lets-neoflix/11.1-getting-the-most-out-of-your-neoflix-session", title: "Getting the most out of your Neoflix session" },
  "Toolbox 13.3": { to: "/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.3-learning-from-variety-or-best-practices", title: "Learning from variety or best practices" },
  FAQ: { to: "/toolbox/welcome/quick-start/faqs", title: "Frequently asked questions" },
  "den Boer 2018": { doi: "10.1136/archdischild-2017-314191", title: "Ethical dilemmas of recording and reviewing neonatal resuscitation" },
  "den Boer 2021": { doi: "10.1136/archdischild-2020-320059", title: "Reviewing recordings of neonatal resuscitation with parents" },
};

export const TOOLBOX_TREE = [
  {"level": "Welcome"},
  {"id": "w-quick", "label": "Quick-start", "sub": false, "to": "/toolbox/welcome/quick-start"},
  {"id": "w-faq", "label": "FAQ’s", "sub": true, "to": "/toolbox/welcome/quick-start/faqs"},
  {"level": "Level 1: Fundamentals"},
  {"id": "c1", "label": "1. Preproduction", "sub": false, "to": "/toolbox/level-1-fundamentals/1.-preproduction"},
  {"id": "c2", "label": "2. Planning your initiative", "sub": false, "to": "/toolbox/level-1-fundamentals/2.-planning-your-initiative"},
  {"id": "c2.3", "label": "2.3 Resources", "sub": true, "to": "/toolbox/level-1-fundamentals/2.-planning-your-initiative/2.3-tips-and-tricks"},
  {"id": "c3", "label": "3. Safe, Simple & Small", "sub": false, "to": "/toolbox/level-1-fundamentals/3.-safe-simple-and-small"},
  {"id": "c3.1", "label": "3.1 Safe", "sub": true, "to": "/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.1-safe"},
  {"id": "c3.2", "label": "3.2 Simple", "sub": true, "to": "/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.2-simple"},
  {"id": "c3.3", "label": "3.3 Small", "sub": true, "to": "/toolbox/level-1-fundamentals/3.-safe-simple-and-small/3.3-small"},
  {"id": "c4", "label": "4. Learning from success stories", "sub": false, "to": "/toolbox/level-1-fundamentals/4.-learning-from-success-stories"},
  {"id": "u-P", "label": "NICU in Philadelphia", "sub": true, "to": "/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-philadelphia-pennsylvania-usa"},
  {"id": "u-V", "label": "NICU in Vienna", "sub": true, "to": "/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria"},
  {"id": "u-M", "label": "NICU in Melbourne", "sub": true, "to": "/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-melbourne-australia"},
  {"id": "u-L", "label": "NICU in Leiden", "sub": true, "to": "/toolbox/level-1-fundamentals/4.-learning-from-success-stories/nicu-in-leiden-the-netherlands"},
  {"level": "Level 2: In action"},
  {"id": "c5", "label": "5. Preparation and Consent", "sub": false, "to": "/toolbox/level-2-in-action/5.-preparation-and-consent"},
  {"id": "c5.1", "label": "5.1 Obtain Consent", "sub": true, "to": "/toolbox/level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent"},
  {"id": "c5.2", "label": "5.2 Case selection", "sub": true, "to": "/toolbox/level-2-in-action/5.-preparation-and-consent/5.2-case-selection"},
  {"id": "c5.3", "label": "5.3 Privacy Considerations", "sub": true, "to": "/toolbox/level-2-in-action/5.-preparation-and-consent/5.3-privacy-considerations"},
  {"id": "c6", "label": "6. Recording equipment", "sub": false, "to": "/toolbox/level-2-in-action/6.-recording-equipment"},
  {"id": "c7", "label": "7. Creating footage", "sub": false, "to": "/toolbox/level-2-in-action/7.-creating-footage"},
  {"id": "c8", "label": "8. Recording during the Intervention", "sub": false, "to": "/toolbox/level-2-in-action/8.-recording-during-the-intervention"},
  {"id": "c9", "label": "9. After the Intervention", "sub": false, "to": "/toolbox/level-2-in-action/9.-after-the-intervention"},
  {"id": "c9.1", "label": "9.1 File Transfer and Backup", "sub": true, "to": "/toolbox/level-2-in-action/9.-after-the-intervention/9.1-file-transfer-and-backup"},
  {"id": "c9.3", "label": "9.3 Metadata and Archiving", "sub": true, "to": "/toolbox/level-2-in-action/9.-after-the-intervention/9.3-metadata-and-archiving"},
  {"id": "c10", "label": "10. Previewing", "sub": false, "to": "/toolbox/level-2-in-action/10.-previewing"},
  {"id": "c10.1", "label": "10.1 Questions to ask during previewing", "sub": true, "to": "/toolbox/level-2-in-action/10.-previewing/10.1-questions-to-ask-during-previewing"},
  {"id": "c11", "label": "11. Let’s Neoflix", "sub": false, "to": "/toolbox/level-2-in-action/11.-lets-neoflix"},
  {"id": "c11.1", "label": "11.1 Getting the most out of your session", "sub": true, "to": "/toolbox/level-2-in-action/11.-lets-neoflix/11.1-getting-the-most-out-of-your-neoflix-session"},
  {"id": "c12", "label": "12. Improving Care", "sub": false, "to": "/toolbox/level-2-in-action/12.-improving-care-through-the-neoflix-approach"},
  {"id": "c13", "label": "13. The Neoflix approach", "sub": false, "to": "/toolbox/level-2-in-action/13.1-the-neoflix-approach"},
  {"id": "c13.3", "label": "Learning from variety", "sub": true, "to": "/toolbox/level-2-in-action/13.1-the-neoflix-approach/13.3-learning-from-variety-or-best-practices"},
  {"level": "Level 3: Growth"},
  {"id": "c17", "label": "17. Continuous Improvement", "sub": false, "to": "/toolbox/level-3-growth/17.-continuous-improvement"},
  {"id": "c18", "label": "18. Expanding Your Video Program", "sub": false, "to": "/toolbox/level-3-growth/18.-expanding-your-video-program"},
];
/** A place of the story in one line, where the one before it isn't heard. */
export const aloneOf = (s) => STORY[s].alone ?? STORY[s].h;
