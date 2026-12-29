/**
 * own-sheets.js — sheets that take over what somebody went to the old toolbox for, and that it didn't quite have (OWN-PARTS.md). Same shape and voice as sheets.js, which takes them in.
 */
export const OWN_SHEETS = {
  team: {
    title: 'What you can tell the team',
    use: 'A message to send round before you begin, and a few sentences for the handover. Change what isn’t so with you, and wait with what hasn’t been settled yet.',
    parts: [
      { name: 'To send round', lines: [
        '“We’d like to try something: now and then record a procedure, and look back at it together afterwards. It’s to learn from how we work, and it won’t be used to assess anybody.”',
        '“It’s voluntary. We ask before we record, and if one of the people in the room would rather not, we don’t.”',
        '“If you’re on a recording, you see it first. Then you decide whether the others can see it, and you can still change your mind after that.”',
        '“Recordings are kept in [the place], [who] can open them, and they’re deleted after [the time you’ve agreed].”',
        '“We begin with [the procedure], in [the month]. A session takes half an hour, and it’s for doctors and nurses both.”',
        '“If you have doubts, or would rather not take part, you can tell [a name]. You don’t have to say why.”',
      ] },
      { name: 'At the handover', lines: [
        '“There’s a camera ready in [the room]. It only goes on if everybody who’s there agrees.”',
        '“If you’ve recorded something, tell [a name], so that it comes off the camera today.”',
      ] },
      { name: 'What they may ask', fill: [
        ['What if something goes wrong?', 'it’s reported in the usual way, with or without a recording; ask your legal department who else could demand one'],
        ['Does my manager get to see it?', 'agree on this before you send anything'],
        ['What do parents know about it?', 'how they’re told or asked, and whether they can see a recording'],
        ['Can I see what it’s like first?', 'in Leiden it helped to have sat in on a few sessions; if you have none yet, show the film'],
      ] },
    ],
    note: 'The words are ours. That the team should know beforehand what it’s for, how consent is asked and where recordings are kept is in Leiden’s guideline, and so are the reminders at the handover. Once isn’t enough, because there’s always somebody who wasn’t there.',
    from: ['level-1-fundamentals/2.-planning-your-initiative/2.2-gaining-team-buy-in'],
  },
  points: {
    title: 'What came out of a session',
    use: 'To begin in the last five minutes, and to finish a few days later with a small group. The second part is for one point: copy it for each of the others.',
    parts: [
      { name: 'The session', fill: [
        ['When, and about which procedure', 'you’ll need this to find it back'],
        ['Who writes this down', 'somebody else than the chair, if you can'],
      ] },
      { name: 'One point', fill: [
        ['What we saw', 'as you’d describe it to somebody who wasn’t there, without names'],
        ['What kind of point it is', 'a tip, something to practise, a protocol or equipment, or a question'],
        ['Who takes it further', 'one name, and by when'],
        ['How everybody hears about it', 'also those who weren’t at the session'],
        ['When we look again', 'on a recording of the same procedure'],
        ['Had it changed by then?', 'if not, it goes round once more'],
      ] },
      { name: 'Where each kind goes, in Leiden', lines: [
        'A tip goes to everybody, by email, in the newsletter or on a poster.',
        'Something to practise goes into a training, or something is made for it, such as a short film.',
        'A protocol or equipment is discussed in a larger staff meeting first, because only part of the team was at the session.',
        'A question goes to an expert, another unit or a researcher, and the answer comes back to everybody.',
      ] },
    ],
    note: 'The four kinds are from Leiden, and so is looking again: 25 of their 120 points came back and needed another round. The form is ours. If you have several points, begin with the one that somebody would like to take on.',
    from: ['level-2-in-action/13.1-the-neoflix-approach/README'],
  },
};

/** The sheets one adapts or fills in: these are there as a Word file too, /sheets/<id>.docx (scripts/build-sheets-word.mjs). */
export const WORD = ['proposal', 'agreement', 'team', 'parents', 'chair', 'first-look', 'afterwards', 'points'];
